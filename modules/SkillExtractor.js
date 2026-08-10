/**
 * Skill Extractor Engine
 * 入力テキスト、コード、URL等からAI風の解析アルゴリズムで「スキル情報」を全自動抽出・構造化するモジュール
 */

export class SkillExtractor {
  static extractFromText(input, customCategory = '') {
    const text = input.trim();
    if (!text) return null;

    // カテゴリの推定
    let category = customCategory || this.guessCategory(text);

    // タイトルの推定
    let name = this.guessTitle(text);

    // タグの自動抽出
    const tags = this.extractTags(text, category);

    // レベルの推定
    const level = this.guessLevel(text);

    // コードブロックの抽出
    const codeSnippet = this.extractCodeSnippet(text);

    // 説明文の生成/抽出
    const description = this.extractDescription(text);

    // インストラクション/使い方の抽出
    const instructions = this.extractInstructions(text);

    return {
      id: 'skill-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name,
      category,
      tags,
      description,
      level,
      author: 'Bot Auto-Collector',
      createdAt: new Date().toISOString().split('T')[0],
      isFavorite: false,
      codeSnippet,
      instructions
    };
  }

  static guessCategory(text) {
    const lower = text.toLowerCase();
    if (lower.includes('skill.md') || lower.includes('prompt') || lower.includes('llm') || lower.includes('gpt') || lower.includes('claude') || lower.includes('ai') || lower.includes('agent')) {
      return 'AI / LLM';
    }
    if (lower.includes('react') || lower.includes('css') || lower.includes('html') || lower.includes('vue') || lower.includes('frontend') || lower.includes('dom')) {
      return 'Frontend';
    }
    if (lower.includes('git') || lower.includes('docker') || lower.includes('k8s') || lower.includes('deploy') || lower.includes('ci/cd') || lower.includes('bash') || lower.includes('linux')) {
      return 'DevOps';
    }
    if (lower.includes('python') || lower.includes('node') || lower.includes('api') || lower.includes('db') || lower.includes('sql') || lower.includes('fastapi') || lower.includes('async')) {
      return 'Backend';
    }
    if (lower.includes('test') || lower.includes('cypress') || lower.includes('jest') || lower.includes('pytest')) {
      return 'Testing / QA';
    }
    return 'General';
  }

  static guessTitle(text) {
    // 1行目にタイトルっぽいものがあれば採用
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      let firstLine = lines[0].replace(/^[#*\-=>\s]+/, '');
      if (firstLine.startsWith('name:')) {
        firstLine = firstLine.replace('name:', '').trim();
      }
      if (firstLine.length > 3 && firstLine.length < 60) {
        return firstLine;
      }
    }
    
    // キーワードに基づくデフォルトタイトル生成
    const category = this.guessCategory(text);
    return `${category} スキルモジュール (${new Date().toLocaleDateString('ja-JP')})`;
  }

  static extractTags(text, category) {
    const defaultTags = [category];
    const keywords = [
      'Git', 'Python', 'React', 'TypeScript', 'JavaScript', 'Docker', 'Async',
      'API', 'Prompt', 'LLM', 'Agent', 'SQL', 'Automation', 'CSS', 'UI', 'Performance',
      'Security', 'Testing', 'CLI', 'Scraping', 'Workflow'
    ];

    const found = [];
    const lower = text.toLowerCase();
    keywords.forEach(kw => {
      if (lower.includes(kw.toLowerCase())) {
        found.push(kw);
      }
    });

    const uniqueTags = Array.from(new Set([...defaultTags, ...found]));
    return uniqueTags.slice(0, 5); // 最大5タグ
  }

  static guessLevel(text) {
    const lower = text.toLowerCase();
    if (lower.includes('expert') || lower.includes('advanced') || lower.includes('optimiz') || lower.includes('architecture')) {
      return 'Advanced';
    }
    if (lower.includes('beginner') || lower.includes('basic') || lower.includes('intro') || lower.includes('入門')) {
      return 'Beginner';
    }
    return 'Intermediate';
  }

  static extractCodeSnippet(text) {
    // ``` のコードブロックを探す
    const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
    if (match && match[1]) {
      return match[1].trim();
    }
    // コードブロックがない場合でコマンドやプロンプトっぽい行があればまとめる
    const codeLines = text.split('\n').filter(l => l.trim().startsWith('$') || l.trim().startsWith('git ') || l.trim().startsWith('npm ') || l.trim().startsWith('python '));
    if (codeLines.length > 0) {
      return codeLines.join('\n');
    }
    return text.length > 200 ? text.substring(0, 200) + '...' : text;
  }

  static extractDescription(text) {
    const cleanText = text.replace(/```[\s\S]*?```/g, '').replace(/^[#*\-=>\s]+/gm, '');
    const sentences = cleanText.split(/[\n\.\!？。]/).map(s => s.trim()).filter(s => s.length > 5);
    if (sentences.length > 0) {
      return sentences.slice(0, 2).join('。') + (sentences.length > 1 ? '。' : '');
    }
    return 'テキスト入力から抽出された自動生成スキルノード。';
  }

  static extractInstructions(text) {
    if (text.includes('手順') || text.includes('使い方') || text.includes('Instructions')) {
      const match = text.match(/(?:手順|使い方|Instructions|Usage)[\s\S]*/i);
      if (match) return match[0].trim();
    }
    return '1. 設定内容とコードスニペットを確認します。\n2. 必要に応じてパラメータを調整して実行します。';
  }
}
