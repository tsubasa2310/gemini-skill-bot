#!/usr/bin/env python3
"""
⚔️ ジェミニクエスト スキル収集Discord Bot（不要メッセージ排除・仕様書完全準拠版）
・「📸 投稿画像からスキルを全自動収集...」「✨ Gemini AI が...」等の不要な投稿は全て削除
・仕様書で定義されたレスポンスメッセージ（新スキル発見アナウンス、通常リプライ、称号ファンファーレ、コンプリートお祝い、デイリーランキング）のみを出力
Target Channel ID: 1536238803684171839 (#スキル収集_ジェミニクエスト)
"""

import os
import sys
import json
import re
import base64
import urllib.request
import asyncio
from datetime import datetime, timezone, timedelta
from difflib import SequenceMatcher

try:
    import discord
    from discord.ext import commands, tasks
    HAS_DISCORD_PY = True
except ImportError as e:
    # デバッグ用：本来の失敗理由をログに出してから同じ挙動にする
    print(f"⚠️ discord.py の import に失敗しました: {e!r}")
    import traceback
    traceback.print_exc()
    HAS_DISCORD_PY = False

TARGET_CHANNEL_ID = 1536238803684171839
GEMINI_MODEL = "gemini-3.6-flash"
DB_FILE = os.path.join(os.path.dirname(__file__), "gemini_quest_db.json")
JST = timezone(timedelta(hours=9))

ROLES_CONFIG = [
    {"count": 1, "name": "ひのきのぼう", "color": discord.Color.from_rgb(149, 165, 166)},
    {"count": 5, "name": "どうのつるぎ", "color": discord.Color.from_rgb(230, 126, 34)},
    {"count": 10, "name": "はがねのつるぎ", "color": discord.Color.from_rgb(127, 140, 141)},
    {"count": 15, "name": "ドラゴンキラー", "color": discord.Color.from_rgb(231, 76, 60)},
    {"count": 20, "name": "メタルキングの剣", "color": discord.Color.from_rgb(236, 240, 241)},
    {"count": 24, "name": "ロトのつるぎ", "color": discord.Color.from_rgb(241, 196, 15)}
]

def load_db():
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    return {
        "users_data": {},
        "master_skills": [],
        "completed_count": 0
    }

def save_db(db):
    with open(DB_FILE, 'w', encoding='utf-8') as f:
        json.dump(db, f, ensure_ascii=False, indent=2)

def extract_skill_name_with_gemini(image_bytes, mime_type="image/png"):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}

    prompt = """
あなたはドラクエ風ゲーム「ジェミニクエスト」の画面解析AIです。
提供された画像から「あなたのスキル『〇〇』」というテキストメッセージを探し、
『』で囲まれたスキル名「〇〇」（例: れいかん, ゆうかん, ふかいかなしみ 等）をそのまま抽出してください。

出力は以下の純粋なJSONフォーマットのみで出力してください:
```json
{
  "skill_name": "抽出したスキル名"
}
```
メッセージが見つからない場合は `"skill_name": null` としてください。
"""

    encoded_img = base64.b64encode(image_bytes).decode('utf-8')
    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inline_data": {"mime_type": mime_type, "data": encoded_img}}
            ]
        }]
    }

    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers)
        with urllib.request.urlopen(req, timeout=30) as resp:
            res_data = json.loads(resp.read().decode('utf-8'))
            candidates = res_data.get('candidates', [])
            if candidates:
                text = candidates[0]['content']['parts'][0]['text']
                match = re.search(r'```json\s*([\s\S]*?)\s*```', text)
                json_str = match.group(1) if match else text.strip()
                parsed = json.loads(json_str)
                return parsed.get("skill_name")
    except Exception as e:
        print(f"⚠️ Gemini OCR Exception: {e}")
    return None

def find_similar_master_skill(extracted_name, master_skills):
    for skill in master_skills:
        ratio = SequenceMatcher(None, extracted_name, skill["skill_name"]).ratio()
        if ratio > 0.85:
            return skill["skill_name"]
    return extracted_name

def calculate_user_rank(user_id, users_data):
    sorted_users = sorted(
        users_data.items(),
        key=lambda item: (-item[1]["total_count"], item[1]["last_acquired_at"])
    )
    for rank, (u_id, u_data) in enumerate(sorted_users, 1):
        if u_id == str(user_id):
            return rank
    return len(users_data)

async def update_user_roles(guild, member, total_count):
    target_role_info = None
    for r in ROLES_CONFIG:
        if total_count >= r["count"]:
            target_role_info = r

    if not target_role_info:
        return None, False

    existing_roles = {r.name: r for r in guild.roles}
    target_role = existing_roles.get(target_role_info["name"])
    if not target_role:
        try:
            target_role = await guild.create_role(
                name=target_role_info["name"],
                color=target_role_info["color"],
                reason="ジェミニクエスト 称号自動生成"
            )
        except Exception as e:
            print(f"Role creation error: {e}")
            return None, False

    all_role_names = [r["name"] for r in ROLES_CONFIG]
    roles_to_remove = [r for r in member.roles if r.name in all_role_names and r.name != target_role_info["name"]]
    
    is_new_role = target_role not in member.roles
    if roles_to_remove:
        try:
            await member.remove_roles(*roles_to_remove)
        except Exception as e:
            print(f"Role remove error: {e}")

    if is_new_role:
        try:
            await member.add_roles(target_role)
        except Exception as e:
            print(f"Role add error: {e}")

    return target_role_info["name"], is_new_role


intents = discord.Intents.default()
intents.message_content = True
intents.members = True
bot = commands.Bot(command_prefix="!", intents=intents)


@bot.event
async def on_ready():
    print(f"⚔️ ジェミニクエスト Bot 起動完了: {bot.user.name}")
    daily_ranking_task.start()


@tasks.loop(seconds=60)
async def daily_ranking_task():
    now = datetime.now(JST)
    if now.hour == 21 and now.minute == 0:
        db = load_db()
        users_data = db.get("users_data", {})
        if not users_data:
            return

        sorted_users = sorted(
            users_data.items(),
            key=lambda item: (-item[1]["total_count"], item[1]["last_acquired_at"])
        )

        channel = bot.get_channel(TARGET_CHANNEL_ID)
        if channel:
            embed = discord.Embed(
                title="🏆 ジェミニクエスト デイリーランキング（本日のトップ10）",
                description=f"発表日時: {now.strftime('%Y-%m-%d %H:%M:%S')} JST\n勇者たちのスキル収集進捗状況です！",
                color=0xf1c40f
            )

            ranking_text = ""
            medals = ["🥇", "🥈", "🥉", "4位", "5位", "6位", "7位", "8位", "9位", "10位"]
            for idx, (u_id, u_data) in enumerate(sorted_users[:10]):
                medal = medals[idx] if idx < len(medals) else f"{idx+1}位"
                ranking_text += f"{medal} **{u_data['user_name']}** — 収集数: **{u_data['total_count']} / 24** 種\n"

            embed.add_field(name="順位一覧", value=ranking_text, inline=False)
            await channel.send(embed=embed)
            await asyncio.sleep(60)


@bot.event
async def on_message(message):
    if message.author.bot:
        return

    # 指定チャンネルでの画像投稿時のみ動作
    if message.channel.id == TARGET_CHANNEL_ID:
        image_attachments = [
            att for att in message.attachments 
            if att.content_type and att.content_type.startswith('image/') or 
            att.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp'))
        ]

        if not image_attachments:
            return

        att = image_attachments[0]
        async with message.channel.typing():
            image_bytes = None
            try:
                req = urllib.request.Request(att.url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=15) as resp:
                    image_bytes = resp.read()
            except Exception as e:
                print(f"Image download error: {e}")
                await message.reply("スキルの読み取りに失敗しました。もう一度画像を投稿してください")
                return

            mime_type = att.content_type or "image/png"
            extracted_skill_name = extract_skill_name_with_gemini(image_bytes, mime_type)

            if not extracted_skill_name:
                await message.reply("スキルの読み取りに失敗しました。もう一度画像を投稿してください")
                return

            db = load_db()
            master_skills = db["master_skills"]
            users_data = db["users_data"]

            skill_name = find_similar_master_skill(extracted_skill_name, master_skills)

            is_master_skill = any(s["skill_name"] == skill_name for s in master_skills)
            is_new_discovery = False
            just_total_completed = False

            if not is_master_skill:
                if len(master_skills) >= 24:
                    await message.reply("スキルの読み取りに失敗しました。もう一度画像を投稿してください")
                    return
                
                master_skills.append({
                    "skill_id": len(master_skills) + 1,
                    "skill_name": skill_name,
                    "discovered_by_id": str(message.author.id),
                    "discovered_by_name": message.author.name,
                    "discovered_at": datetime.now(JST).isoformat()
                })
                is_new_discovery = True

                if len(master_skills) == 24:
                    just_total_completed = True

            user_id = str(message.author.id)
            if user_id not in users_data:
                users_data[user_id] = {
                    "user_id": user_id,
                    "user_name": message.author.name,
                    "skills_acquired": [],
                    "total_count": 0,
                    "last_acquired_at": datetime.now(JST).isoformat(),
                    "is_completed": False
                }

            user_data = users_data[user_id]
            is_already_had = skill_name in user_data["skills_acquired"]

            if not is_already_had:
                user_data["skills_acquired"].append(skill_name)
                user_data["total_count"] = len(user_data["skills_acquired"])
                user_data["last_acquired_at"] = datetime.now(JST).isoformat()
                user_data["user_name"] = message.author.name

            save_db(db)

            new_role_name, is_level_up = await update_user_roles(message.guild, message.author, user_data["total_count"])
            rank = calculate_user_rank(user_id, users_data)

            # ① 新スキル発見アナウンス（全体向け）
            if is_new_discovery:
                announcement = f"🔍 **大発見！** {message.author.name}が未知のスキル『**{skill_name}**』を世界で初めて発見しました！（現在の全体判明数：**{len(master_skills)} / 24** 種）"
                await message.channel.send(announcement)

            # ② 通常リプライ（シンプル仕様）
            reply_text = (
                f"⚔️ **あなたのスキル『{skill_name}』を獲得！**\n"
                f"・獲得スキル: **{skill_name}**\n"
                f"・現在の合計収集数: **{user_data['total_count']} / 24** 種\n"
                f"・現在の暫定順位: **第 {rank} 位**"
            )
            await message.reply(reply_text)

            # ③ ファンファーレ演出 (称号獲得時)
            if is_level_up and new_role_name:
                level_up_msg = f"🎶 **テレレレッテッテッテー！** {message.author.name}は『**{new_role_name}**』の称号を手に入れた！"
                await message.channel.send(level_up_msg)

            # ④ 24種コンプリート時
            if user_data["total_count"] == 24 and not user_data.get("is_completed", False):
                user_data["is_completed"] = True
                db["completed_count"] += 1
                comp_num = db["completed_count"]
                save_db(db)

                comp_msg = f"@everyone 🎉 **祝！コンプリート！** {message.author.name}が24種類のスキルをすべて集めました！最速 **{comp_num}** 番目の『ロトのつるぎ』獲得者です。おめでとうございます！"
                await message.channel.send(comp_msg)

            # ⑤ 全体図鑑解明時
            if just_total_completed:
                total_comp_msg = "🎊 **ジェミニクエスト 全スキル解明！**\n勇者たちの力により、全24種類のスキルがすべて判明しました！これより、コンプリートを目指す真の戦いが始まります！"
                await message.channel.send(total_comp_msg)

    await bot.process_commands(message)

def main():
    token = os.getenv("DISCORD_BOT_TOKEN")
    if not token:
        print("❌ DISCORD_BOT_TOKEN が未設定です。")
        sys.exit(1)
    bot.run(token)

if __name__ == "__main__":
    main()
