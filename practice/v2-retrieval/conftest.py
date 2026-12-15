# JunyoungJung · 2026-12-15
"""기본 검사와 응용 검사에서 같은 실습 서버를 실행한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
create_app = import_module(os.environ.get("V2_PROGRAM", "v2_retrieval")).create_app


@pytest.fixture
def student(tmp_path):
    with TestClient(create_app(tmp_path / "turns.db")) as client:
        yield client
