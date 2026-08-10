# 🤖 Discord Skill Collector Bot 導入・セットアップ手順ガイド

Discordサーバー上でBotと会話しながらスキルを自動収集・検索・`SKILL.md` エクスポートを行うための完全手順です。

---

## 🛠️ Step 1: 依存ライブラリのインストール

Discord Botの起動には `discord.py` パッケージが必要です。

```bash
cd /Users/tsubasa/.gemini/antigravity/scratch/skill-collector-bot
pip install discord.py
```

---

## 🔑 Step 2: Discord Developer Portal での Bot 作成

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセスしてログイン。
2. 右上の **「New Application」** をクリックし、名前（例: `Skill Collector Bot`）を入力して作成。
3. 左メニューの **「Bot」** を選択し、**「Reset Token」** または **「Copy」** でBotトークンを取得します（後ほど使用）。
4. **【重要】Privileged Gateway Intents 設定**:
   - Bot 設定ページ内の **「Privileged Gateway Intents」** セクションまでスクロール。
   - **`MESSAGE CONTENT INTENT`** のトグルスイッチを **ON** にします。（Botがメッセージの内容を読み取るために必要です）
5. 変更を保存（Save Changes）。

---

## 🔗 Step 3: Botを自分のDiscordサーバーへ招待

1. 左メニューの **「OAuth2」** ➔ **「URL Generator」** を選択。
2. **SCOPES**:
   - `bot` にチェックを入れる。
3. **BOT PERMISSIONS**:
   - `Send Messages` (メッセージの送信)
   - `Read Message History` (メッセージ履歴の閲覧)
   - `Embed Links` (埋め込みリンク)
   - `Attach Files` (ファイルの添付)
4. 画面最下部に表示される **Generated URL** をコピーし、ブラウザで開いて自サーバーにBotを追加・承認してください。

---

## 🚀 Step 4: Botの起動

取得した Bot トークンを環境変数にセットして起動します。

```bash
cd /Users/tsubasa/.gemini/antigravity/scratch/skill-collector-bot

# Bot Tokenをセット
export DISCORD_BOT_TOKEN="あなたのBOTトークンをここに貼り付け"

# Botを起動
python3 discord_bot.py
```

起動が成功すると、ターミナルに以下が表示されます：
`⚡ Discord Skill Collector Bot 起動完了: Skill Collector Bot#1234`

---

## 💬 Step 5: Discord 上でのコマンド操作

Discordのテキストチャンネルで以下のコマンドを実行できます：

| コマンド | 説明 |
| :--- | :--- |
| `!skill` | コマンドのヘルプメッセージ表示 |
| `!skill add <テキストまたはコード>` | プロンプトやコードを自動解析してスキルとして登録 |
| `!skill search <キーワード>` | 登録済みスキルをキーワードで検索 |
| `!skill list` | 直近の登録済みスキル一覧を表示 |
| `!skill export <スキル名>` | 指定スキルの `SKILL.md` 構文を生成してチャットに出力 |

> [!TIP]
> Discordで追加したスキルは、Webダッシュボード (`http://localhost:8765`) および CLI (`./collector.py list`) と共通のデータベース (`skills_db.json`) にリアルタイム反映・共有されます！
