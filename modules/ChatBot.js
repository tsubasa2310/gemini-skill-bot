import { SkillExtractor } from './SkillExtractor.js';

export class ChatBot {
  constructor(skillManager) {
    this.skillManager = skillManager;
  }

  processMessage(userText) {
    const text = userText.trim();
    const lower = text.toLowerCase();

    // 1. スキル登録コマンド / パースリクエスト
    if (lower.startsWith('/add') || lower.startsWith('登録') || lower.includes('追加して') || text.includes('```')) {
      const extracted = SkillExtractor.extractFromText(text);
      if (extracted) {
        this.skillManager.addSkill(extracted);
        return {
          sender: 'bot',
          message: `✨ 新しいスキル **「${extracted.name}」** (${extracted.category}) を自動収集してライブラリに保存しました！`,
          actionSkill: extracted
        };
      }
    }

    // 2. 検索・探索
    if (lower.includes('探して') || lower.includes('検索') || lower.includes('教え') || lower.startsWith('/search')) {
      const query = text.replace(/(\/search|探して|検索|教えて|についてのスキル|スキル|を見せて)/g, '').trim();
      const results = this.skillManager.searchSkills(query);

      if (results.length === 0) {
        return {
          sender: 'bot',
          message: `🔍 「${query}」に一致するスキルが見つかりませんでした。\n左上の「スキル手動・自動追加」から登録するか、Web URL/コードスニペットを入力してください！`
        };
      }

      const skillListStr = results.slice(0, 3).map(s => `・**[${s.category}] ${s.name}** (レベル: ${s.level})`).join('\n');
      return {
        sender: 'bot',
        message: `🎯 「${query}」に関連するスキルを ${results.length} 件発見しました！\n\n${skillListStr}\n\n詳細カードはギャラリー画面で確認・コピーできます。`,
        results
      };
    }

    // 3. 統計・集計
    if (lower.includes('統計') || lower.includes('件数') || lower.includes('ステータス') || lower.includes('summary')) {
      const stats = this.skillManager.getStats();
      const categoriesStr = Object.entries(stats.categories).map(([cat, count]) => `・${cat}: ${count}件`).join('\n');
      return {
        sender: 'bot',
        message: `📊 **現在のスキル収集ステータス**\n\n・総登録数: **${stats.total}** 件\n・お気に入り: **${stats.favorites}** 件\n\n**カテゴリ内訳:**\n${categoriesStr}`
      };
    }

    // 4. スキルアイデアの提案・サンプル収集
    if (lower.includes('提案') || lower.includes('おすすめ') || lower.includes('おすすめスキル') || lower.includes('generate')) {
      const suggestions = [
        "Docker Multi-Stage Build による軽量イメージ最適化スキル",
        "Playwright テスト自動化 & スクリーンショット取得Bot",
        "FastAPI JWT 認証プログラミングパターン",
        "Git Interactive Rebase とコミット整理テクニック"
      ];
      const randomIdea = suggestions[Math.floor(Math.random() * suggestions.length)];
      return {
        sender: 'bot',
        message: `💡 **新しい収集おすすめスキル:**\n\n「${randomIdea}」\n\n収集したい場合は「登録: ${randomIdea}」と送信してください！`
      };
    }

    // デフォルト・ヘルプメッセージ
    return {
      sender: 'bot',
      message: `🤖 **Skill Collector Bot** へようこそ！\n以下の操作が可能です：\n- **スキルの収集**: コードやプロンプトを貼り付けると自動抽出して登録します\n- **検索**: 「Reactのスキルを探して」とチャット\n- **統計**: 「統計を教えて」と入力\n- **提案**: 「おすすめスキル提案」と送信`
    };
  }
}
