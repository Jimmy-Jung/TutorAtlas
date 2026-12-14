#!/bin/zsh -l
# JunyoungJung · 2026-12-14
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:$PATH"
if ! command -v codex >/dev/null; then
  for binary in "$HOME"/.nvm/versions/node/*/bin/codex(Nom); do
    export PATH="${binary:h}:$PATH"; break
  done
fi
url=http://127.0.0.1:8765
ready() { curl -fsS --max-time 2 "$url/" 2>/dev/null | grep -q 'Tutor Atlas'; }
if ready; then open "$url/"; exit; fi
if ! command -v uv >/dev/null; then
  echo "uv가 필요합니다. README.md의 실행 방법을 확인하세요." >&2
  exit 1
fi
echo "Tutor Atlas  $url   ·   종료하려면 Control+C"
( for attempt in {1..40}; do sleep 0.3; if ready; then open "$url/"; break; fi; done ) &
exec uv run server.py
