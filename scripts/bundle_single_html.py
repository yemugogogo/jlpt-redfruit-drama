#!/usr/bin/env python3
"""將多檔案 PWA 專案自動編譯打包成單一自包含 HTML 檔（離線即開即玩）。"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

css = (ROOT / "css/style.css").read_text(encoding="utf-8")
js_files = [
    "data/episodes.js",
    "data/episodes_viral.js",
    "data/episodes_romance_long.js",
    "data/episodes_folklore_long.js",
    "data/episodes_tw_romance_1.js",
    "data/episodes_tw_romance_2.js",
    "data/bank.js",
    "data/personal_notes.js",
    "data/grammar_bank.js",
    "js/fsrs.js",
    "js/storage.js",
    "js/speech.js",
    "js/csv_importer.js",
    "js/kana_mode.js",
    "js/drama_engine.js",
    "js/app.js",
]
js_bundle = "\n\n".join(
    f"/* === {f} === */\n" + (ROOT / f).read_text(encoding="utf-8")
    for f in js_files
)

html = f"""<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>紅果日劇記憶劇場 — JLPT N1–N5 單字 × 文法 × 敬語</title>
  <meta name="description" content="以紅果微短劇、雙軌 FSRS 間隔重複、5 秒閃擊與構文鍊金台打造高留存 JLPT N1–N5 單字、文法與敬語同步記憶遊戲。" />
  <style>
{css}
  </style>
</head>
<body>
  <div class="app-shell" id="app"></div>
  <div id="memo-root"></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>
{js_bundle}
  </script>
</body>
</html>
"""

out_path = DIST / "akami-jlpt-single.html"
out_path.write_text(html, encoding="utf-8")
print(f"Bundled -> {out_path} ({len(html.encode('utf-8')):,} bytes)")
