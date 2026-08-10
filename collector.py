#!/usr/bin/env python3
"""
Skill Collector CLI Bot
ターミナルからテキスト、ファイル、プロンプトをスキルとして抽出・保存するCLIツール
"""

import sys
import os
import json
import re
from datetime import datetime

STORAGE_FILE = os.path.join(os.path.dirname(__file__), "skills_db.json")

def load_db():
    if os.path.exists(STORAGE_FILE):
        try:
            with open(STORAGE_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    return []

def save_db(data):
    with open(STORAGE_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def extract_skill(text, category="General"):
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    title = lines[0] if lines else "CLI Extracted Skill"
    if title.startswith("name:"):
        title = title.replace("name:", "").strip()
    title = re.sub(r'^[#*\-=>\s]+', '', title)
    
    # 簡易タグ抽出
    keywords = ["Git", "Python", "React", "Docker", "Prompt", "LLM", "DevOps", "API", "CLI"]
    tags = [kw for kw in keywords if kw.lower() in text.lower()]
    if not tags:
        tags = [category]

    return {
        "id": f"cli-{int(datetime.now().timestamp())}",
        "name": title[:60],
        "category": category,
        "tags": tags,
        "description": text[:200] + "..." if len(text) > 200 else text,
        "level": "Intermediate",
        "author": "CLI Bot",
        "createdAt": datetime.now().strftime("%Y-%m-%d"),
        "codeSnippet": text,
        "instructions": "CLI経由で登録されたスキル"
    }

def main():
    if len(sys.argv) < 2:
        print("⚡ Skill Collector CLI Bot")
        print("Usage:")
        print("  python3 collector.py list                - 登録スキル一覧の表示")
        print("  python3 collector.py add <filepath>      - ファイルからスキル収集")
        print("  python3 collector.py text '<text>'       - テキストから即時収集")
        return

    cmd = sys.argv[1]
    db = load_db()

    if cmd == "list":
        print(f"\n📦 登録スキル数: {len(db)} 件")
        for item in db:
            print(f"・[{item['category']}] {item['name']} (Tags: {', '.join(item['tags'])})")
    
    elif cmd == "add" and len(sys.argv) >= 3:
        filepath = sys.argv[2]
        if not os.path.exists(filepath):
            print(f"❌ ファイルが存在しません: {filepath}")
            return
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        skill = extract_skill(content)
        db.append(skill)
        save_db(db)
        print(f"✨ スキル 「{skill['name']}」 を収集・保存しました！")

    elif cmd == "text" and len(sys.argv) >= 3:
        content = " ".join(sys.argv[2:])
        skill = extract_skill(content)
        db.append(skill)
        save_db(db)
        print(f"✨ スキル 「{skill['name']}」 を収集・保存しました！")

if __name__ == "__main__":
    main()
