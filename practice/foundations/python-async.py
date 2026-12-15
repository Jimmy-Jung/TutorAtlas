# JunyoungJung · 2026-12-15
import asyncio


async def answer() -> str:
    print("모델 호출")
    # 서버 응답을 기다리는 시간을 짧게 흉내 낸다.
    await asyncio.sleep(0.1)
    return "잎은 포도당을 만들어요."


async def main():
    response = answer()
    print("답변 준비 중")
    text = await response
    print(text)


asyncio.run(main())
