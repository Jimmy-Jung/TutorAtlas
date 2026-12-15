# /// script
# requires-python = ">=3.11"
# dependencies = ["fastapi==0.168.0", "uvicorn==0.56.0"]
# ///
"""JunyoungJung · 2026-12-14 — 개인 학습용 루프백 웹 서버."""
import asyncio
import json
import secrets
from typing import Literal
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, StreamingResponse, Response
from pydantic import BaseModel, Field
import providers
from build_book import generate

ORIGIN = "http://127.0.0.1:8765"
ROOT = Path(__file__).parent / "web"
BOOK = generate(ROOT.parent)
TOKEN = secrets.token_hex(32)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
active = set()


@app.middleware("http")
async def local_only(req: Request, next_handler):
    headers = req.headers
    if headers.get("host") != ORIGIN.split("//")[1] or headers.get("origin", ORIGIN) != ORIGIN:
        return Response(status_code=403)
    if req.method != "GET":
        if (req.method != "POST" or headers.get("origin") != ORIGIN or
            headers.get("x-atlas") != TOKEN or headers.get("content-type") != "application/json"):
            return Response(status_code=403)
        length = headers.get("content-length", "")
        if not length.isdecimal() or len(length)>6 or int(length)>65000 or "transfer-encoding" in headers:
            return Response(status_code=413)
    res = await next_handler(req)
    res.headers.update({"Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
        "Referrer-Policy":"no-referrer", "X-Frame-Options":"DENY",
        "Content-Security-Policy":"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; object-src 'none'"})
    return res


@app.get("/api/status")
async def status():
    states = await asyncio.gather(*(providers.signed_in(p) for p in providers.BIN), return_exceptions=True)
    return {"session": TOKEN, "connected": {p:s is True for p,s in zip(providers.BIN,states)}}


class Question(BaseModel):
    provider: Literal["claude","codex"]
    prompt: str = Field(min_length=1,max_length=10000)


@app.post("/api/run")
async def run(question: Question):
    p = question.provider
    if p in active:
        return JSONResponse({"error":"같은 CLI가 이미 실행 중입니다."}, status_code=409)
    if not question.prompt.strip():
        return Response(status_code=422)
    active.add(p)
    async def events():
        stream = providers.generate(p, question.prompt)
        try:
            yield b'{"type":"status","value":"Starting"}\n'
            async for e in stream:
                yield (json.dumps(e,ensure_ascii=False)+"\n").encode()
        finally:
            async def cleanup():
                try:
                    await stream.aclose()
                finally:
                    active.discard(p)
            await asyncio.shield(asyncio.create_task(cleanup()))
    return StreamingResponse(events(), media_type="application/x-ndjson")


@app.get("/")
@app.get("/{name}")
def asset(name: str="index.html"):
    ext = Path(name).suffix
    types = {".html":"text/html",".css":"text/css",".js":"text/javascript",".md":"text/plain",".svg":"image/svg+xml"}
    if name in BOOK:
        return Response(BOOK[name], media_type=types[ext])
    file = ROOT / name
    if ext not in types or file.resolve().parent != ROOT.resolve() or not file.is_file():
        return Response(status_code=404)
    return Response(file.read_bytes(),media_type=types[ext])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app,host="127.0.0.1",port=8765,access_log=False,proxy_headers=False,log_level="warning")
