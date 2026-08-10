#!/usr/bin/env python3
import urllib.request
import json

api_key = __import__("os").getenv("GEMINI_API_KEY")
url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"

try:
    with urllib.request.urlopen(url) as response:
        data = json.loads(response.read().decode())
        print("=== 利用可能なモデル一覧 ===")
        for model in data.get('models', []):
            if 'generateContent' in model.get('supportedGenerationMethods', []):
                print(f"・ {model['name']} ({model.get('displayName', '')})")
except Exception as e:
    print(f"モデル一覧取得エラー: {e}")
