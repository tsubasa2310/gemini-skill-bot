#!/usr/bin/env python3
import os
import json
from discord_bot import parse_skill_with_gemini

# テスト用プロンプト・コードの準備
test_text = """
name: React 19 Action Optimistic UI
category: Frontend

# React 19 useOptimistic Hook Pattern
フォーム送信時にサーバーレスポンスを待たずにUIを即時更新する最新デザインパターン。

```jsx
import { useOptimistic } from 'react';

function Thread({ messages, sendMessage }) {
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMessage) => [...state, { text: newMessage, sending: true }]
  );

  return (
    <div>
      {optimisticMessages.map((m, i) => (
        <div key={i}>{m.text} {m.sending && '(送信中...)'}</div>
      ))}
    </div>
  );
}
```
"""

print("🚀 Gemini Flash AI にテスト用テキストを送信して解析をテスト中...")

result = parse_skill_with_gemini(test_text, author_name="Tester")

print("\n✨ 【Gemini AI の解析結果】")
print(json.dumps(result, ensure_ascii=False, indent=2))
