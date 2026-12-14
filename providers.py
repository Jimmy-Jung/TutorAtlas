"""JunyoungJung · 2026-12-14 — 로컬 CLI 어댑터. 인증은 설치된 CLI가 담당한다."""
import asyncio
import json
import os
from pathlib import Path
import shutil
import signal
import time

WORK = Path(os.environ.get("ATLAS_DIR", Path.home() / ".tutor-atlas")) / "isolated"
# 인증 파일과 CLI 기본 로그인 경로를 그대로 사용한다. API 키와 상위 세션 설정을 전달하지 않는다.
ENV = {k: v for k, v in os.environ.items() if k in {
    "PATH", "HOME", "USER", "LANG", "SHELL", "TMPDIR", "LC_ALL", "CODEX_HOME",
    "CLAUDE_CONFIG_DIR", "XDG_CONFIG_HOME", "LOGNAME", "NODE_EXTRA_CA_CERTS"}}
BIN = {key: shutil.which(key) for key in ("codex", "claude")}
COMMANDS = {
    "codex": ["exec", "--json", "--ignore-user-config", "--ephemeral",
              "--skip-git-repo-check", "--sandbox", "read-only", "-c", 'web_search="disabled"',
              "-c", 'approval_policy="never"', "-c", "project_doc_max_bytes=0",
              *[arg for name in ("shell_tool", "unified_exec", "hooks", "multi_agent", "plugins",
                                 "image_generation", "view_image", "js_repl", "enable_mcp_apps")
                for arg in ("--disable", name)], "-"],
    "claude": ["-p", "--verbose", "--output-format", "stream-json", "--include-partial-messages",
               "--safe-mode", "--tools", "", "--strict-mcp-config", "--permission-mode", "dontAsk",
               "--no-session-persistence", "--disable-slash-commands"],
}


async def stop(proc):
    if proc.returncode is None:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
            await asyncio.wait_for(proc.wait(), 1.5)
        except TimeoutError:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            await proc.wait()
        except ProcessLookupError:
            pass


async def signed_in(provider):
    if not BIN[provider]:
        return False
    WORK.mkdir(mode=0o700, parents=True, exist_ok=True)
    args = ["login", "status"] if provider == "codex" else ["auth", "status", "--json"]
    proc = await asyncio.create_subprocess_exec(BIN[provider], *args, cwd=WORK, env=ENV,
        stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.STDOUT, start_new_session=True)
    try:
        data, _ = await asyncio.wait_for(proc.communicate(), 10)
        if proc.returncode:
            return False
        if provider == "codex":
            return b"logged in using chatgpt" in data.lower()
        auth = json.loads(data)
        return bool(auth.get("loggedIn") and auth.get("authMethod") == "claude.ai")
    except (TimeoutError, ValueError):
        return False
    finally:
        await stop(proc)


def decode(provider, data):
    # 내부 추론, 경로, 세션 ID, 원본 오류와 환경 정보는 브라우저로 보내지 않는다.
    kind = data.get("type")
    if provider == "codex":
        if kind == "turn.started":
            return "status", "응답 생성 중"
        if kind == "item.completed" and data["item"]["type"] == "agent_message":
            return "answer", data["item"]["text"]
        if kind == "turn.completed":
            return "end", data.get("usage") or {}
        if kind == "turn.failed":
            return "error", "Codex 요청 실패 · 로그인과 사용 한도를 확인하세요."
    elif kind == "stream_event":
        e = data.get("event") or {}
        delta = e.get("delta") or {}
        if delta.get("type") == "text_delta":
            return "delta", delta["text"]
    elif kind == "system" and data.get("subtype") == "init":
        return "status", "응답 생성 중"
    elif kind == "result":
        if data.get("is_error") or data.get("subtype") != "success":
            return "error", "Claude 요청 실패 · 로그인과 사용 한도를 확인하세요."
        return "result", (data.get("result", ""), data.get("usage") or {})
    return None, None


async def generate(provider, prompt):
    start = time.monotonic()
    proc = None
    try:
        async with asyncio.timeout(150):
            if not await signed_in(provider):
                yield {"type": "error", "value": "터미널에서 구독 계정의 CLI 로그인을 확인하세요."}
                return
            proc = await asyncio.create_subprocess_exec(BIN[provider], *COMMANDS[provider],
                stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.DEVNULL, cwd=WORK, env=ENV, limit=2**21, start_new_session=True)
            proc.stdin.write(prompt.encode())
            await proc.stdin.drain()
            proc.stdin.close()
            usage = None
            answer = ""
            async for raw in proc.stdout:
                event, value = decode(provider, json.loads(raw))
                if event in ("result", "end"):
                    if event == "result":
                        text, usage = value
                        if text:
                            answer = text
                            yield {"type": "answer", "value": text}
                    else:
                        usage = value
                elif event:
                    if event == "answer":
                        answer = value
                    if event == "delta":
                        answer += value
                    yield {"type": event, "value": value}
                    if event == "error":
                        return
            if await proc.wait() or usage is None or not answer.strip():
                yield {"type": "error", "value": "응답을 받지 못했습니다. CLI 버전과 로그인, 네트워크를 확인하세요."}
                return
            yield {"type": "done", "ms": round((time.monotonic()-start)*1000),
                   "tokens": usage.get("output_tokens")}
    except TimeoutError:
        yield {"type": "error", "value": "150초 제한을 넘겨 로컬 실행을 중단했습니다."}
    except (ValueError, KeyError, OSError, TypeError, AttributeError):
        yield {"type": "error", "value": "CLI 실행 또는 응답 형식 오류입니다."}
    finally:
        if proc:
            await stop(proc)
