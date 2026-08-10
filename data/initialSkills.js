export const INITIAL_SKILLS = [
  {
    id: 'skill-1',
    name: 'Git Worktree パラレル開発',
    category: 'DevOps',
    tags: ['Git', 'Workflow', 'CLI', 'Efficiency'],
    description: '1つのリポジトリで複数のブランチを同時に作業・検証できるGit Worktreeの自動設定と安全なクリーンアップ手順。',
    level: 'Advanced',
    author: 'Bot Collector',
    createdAt: '2026-08-01',
    isFavorite: true,
    codeSnippet: `
# ブランチ用worktreeの作成
git worktree add ../feature-auth feature/auth

# 一覧確認
git worktree list

# 作業終了後の安全な削除
git worktree remove ../feature-auth
    `.trim(),
    instructions: `
1. 作業ディレクトリが汚れている場合や別ブランチの修正を並行で行いたい場合に活用します。
2. ディレクトリ構造を分かりやすく保つため、プロジェクト親ディレクトリ直下に配置を推奨。
3. 終了後は必ず worktree remove で開放してください。
    `.trim()
  },
  {
    id: 'skill-2',
    name: 'LLM Prompt Optimization (構造化思考フォーマット)',
    category: 'AI / LLM',
    tags: ['Prompt Engineering', 'LLM', 'AI Agent', 'JSON Output'],
    description: 'LLMから正確なJSONフォーマットおよびステップ・バイ・ステップの思考プロセスを引き出すプロンプト設計手法。',
    level: 'Intermediate',
    author: 'AI Researcher',
    createdAt: '2026-08-03',
    isFavorite: true,
    codeSnippet: `
<system_instruction>
あなたは高度な構造化データ抽出エキスパートです。
ユーザーの入力を分析し、必ず以下のJSONスキーマ厳守で回答してください。
```json
{
  "summary": "概要",
  "key_points": ["ポイント1", "ポイント2"],
  "confidence_score": 0.95
}
```
思考プロセスを <thought> タグ内に記述したのち、最終出力を送信してください。
</system_instruction>
    `.trim(),
    instructions: `
- 厳密なスキーマ検証が必要なAIエージェントの呼び出しルーチンに組み込みます。
- Thoughtタグの分離により、推論プロセスの追跡と精度向上が図れます。
    `.trim()
  },
  {
    id: 'skill-3',
    name: 'React Performance Audit (Rerender Elimination)',
    category: 'Frontend',
    tags: ['React', 'Performance', 'JavaScript', 'Optimization'],
    description: 'Reactアプリケーションにおける不要な再レンダリングを検知し、useMemo/useCallback/コンポーネント分離で極小化する分析手順。',
    level: 'Advanced',
    author: 'Frontend Guru',
    createdAt: '2026-08-05',
    isFavorite: false,
    codeSnippet: `
// React DevTools Profiler 併用
import React, { memo } from 'react';

export const ExpensiveList = memo(function ExpensiveList({ items, onItemClick }) {
  console.log('[Audit] Rendered ExpensiveList');
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onItemClick(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  );
});
    `.trim(),
    instructions: `
1. Profilerで「Why did this render?」を確認。
2. 親コンポーネントの状態（State）を極力末端の葉コンポーネントへ閉鎖。
3. memo化と同時に関数参照の固定（useCallback）をセットで適用。
    `.trim()
  },
  {
    id: 'skill-4',
    name: 'Python Fast Async Web Crawler',
    category: 'Backend',
    tags: ['Python', 'Asyncio', 'httpx', 'Web Scraping'],
    description: 'httpx と asyncio を活用し、レートリミットとリトライ制御を備えた超高速非同期データ収集スクリプト。',
    level: 'Intermediate',
    author: 'Data Bot',
    createdAt: '2026-08-07',
    isFavorite: true,
    codeSnippet: `
import asyncio
import httpx

async def fetch(session, url):
    try:
        response = await session.get(url, timeout=5.0)
        return response.status_code, response.text[:100]
    except Exception as e:
        return None, str(e)

async def main(urls):
    async with httpx.AsyncClient(limits=httpx.Limits(max_connections=20)) as client:
        tasks = [fetch(client, url) for url in urls]
        results = await asyncio.gather(*tasks)
        return results
    `.trim(),
    instructions: `
- 大量のURLリストからスキル情報やドキュメントを並列ダウンロードする際に使用。
- エラーハンドリングとコネクションプール数の調整でサーバーへの負荷を考慮。
    `.trim()
  },
  {
    id: 'skill-5',
    name: 'Antigravity Skill Definition (SKILL.md)',
    category: 'AI / LLM',
    tags: ['Antigravity', 'Skill Schema', 'YAML', 'Agentic Workflow'],
    description: 'Antigravity AI Agent 向けに専門スキルを定義するためのフロントマター仕様と標準インストラクション構文。',
    level: 'Expert',
    author: 'Antigravity Core',
    createdAt: '2026-08-09',
    isFavorite: true,
    codeSnippet: `
---
name: my-custom-skill
description: 詳細なスキルの目的と使用タイミングの説明
dependencies:
  - python3
  - jq
---

# My Custom Skill Guide

## 概要
このスキルは◯◯を全自動で分析・実行します。

## 実行手順
1. パラメータのバリデーション
2. スクリプトの呼び出し: \`python3 scripts/run.py\`
    `.trim(),
    instructions: `
- SKILL.md ファイルとして技能ディレクトリに保存。
- エージェントが自動認識してツール呼び出しやワークフローを実行可能にします。
    `.trim()
  }
];
