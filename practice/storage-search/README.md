<!-- JunyoungJung · 2026-12-15 -->

# V1·V2 선택 실습 · 저장소와 검색 도구 고르기

[실전 프로젝트](../README.md) · [V1 튜터 서버](../v1-server/README.md) · [V2 교재 검색](../v2-retrieval/README.md) · [비교 테스트](comparison.py)

학생이 전송 버튼을 두 번 눌렀습니다. 저장소를 바꿔도 기록은 한 건이어야 합니다. 같은 학생이 “잎에서 만든 포도당은 어떻게 다른 기관으로 이동해?”라고 물었습니다. 검색 도구를 바꾸면 답변을 뒷받침하는 문단도 달라질까요?

## 1. 실패를 예측하고 브라우저에서 확인하기

[브라우저 V1](https://jimmy-jung.github.io/TutorAtlas/#project/1)에서 ‘같은 번호로 동시 전송’과 ‘같은 번호에 다른 질문’을 골라 보세요. 각 경우에 서버가 보내는 두 번째 응답과 대화 수를 예상하고 **예제 결과 확인**을 누릅니다. 두 요청이 모두 저장 전에 조회를 마쳤다면 어느 쪽이 이미 저장된 답변을 읽을 수 있을까요?

[검색 실험](https://jimmy-jung.github.io/TutorAtlas/#evidence/2)에서 RRF 상수 k를 60으로 맞추고 반환 문서 수 K를 2에서 1로 줄여 보세요. ‘뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?’의 두 주장 가운데 근거가 사라진 쪽을 적어 두세요. 검색 방식은 그대로 두고 반환 수만 바꾼 결과입니다.

```text
같은 POST /turns → V1 입력 검사와 가상 튜터 → SQLite 또는 PostgreSQL → GET /turns
                                                 ↳ 앱을 다시 열어도 같은 답인가?

같은 질문과 교재 → V2의 다섯 축 임베딩 ┬─ 직접 코사인 ──┬─ 의미 순위
                                     │               └─ 어휘 순위도 합친 V2
                                     └─ Qdrant 코사인 ── 의미 순위
                       각 결과에서 상위 K건 → 같은 답변 함수 → 주장별 인용 또는 보류
```

## 2. 별도 환경에서 실행하기

기본 실습의 설치와 테스트는 그대로 사용합니다. 여기서는 macOS 또는 Linux의 일반 사용자 계정, Python 3.12, PostgreSQL 16의 서버 도구를 준비하세요. [PostgreSQL 설치 안내](https://www.postgresql.org/download/)에서 운영체제에 맞는 배포판을 골라 `initdb`와 `pg_ctl`이 같은 버전으로 PATH에 있도록 합니다. 시스템 서비스는 미리 시작할 필요가 없습니다. macOS에서 Homebrew로 설치했다면 `export PATH="$(brew --prefix postgresql@16)/bin:$PATH"`로 현재 셸에서 경로를 지정할 수 있습니다.

저장소 최상위 폴더에서 시작합니다. 기존 앱의 데이터나 모델 API 키는 쓰지 않습니다.

```sh
cd practice/storage-search
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
initdb --version
pg_ctl --version
python -m pytest -vs comparison.py
```

[선택 의존성](requirements.txt)은 이 환경에만 설치합니다. 기본 `pytest practice`가 자동 수집하지 않도록 테스트 파일 이름을 `comparison.py`로 두었습니다. 검색만 비교할 때는 PostgreSQL 실행 파일이 없어도 됩니다.

```sh
python -m pytest -vs comparison.py -k 'same_question or transport_rank or no_concept'
```

각 테스트는 FastAPI의 TestClient로 실제 앱에 요청을 보냅니다. PostgreSQL을 사용할 때는 테스트마다 새 임시 폴더에 빈 클러스터를 만들고 그 폴더 안의 Unix 소켓만 엽니다. TCP는 꺼 두고 소켓 이름의 포트 번호는 55434를 씁니다. `PGHOSTADDR` 또는 `PGSERVICE`가 설정된 셸에서는 실행을 거부하므로 해당 명령 앞에 `env -u PGHOSTADDR -u PGSERVICE`를 붙이세요. Qdrant는 Python 프로세스 안에서 메모리 컬렉션을 사용합니다.

임시 폴더 이름이 길면 소켓 파일명까지 합친 경로가 실습의 103바이트 제한을 넘을 수 있습니다. 이때는 쓰기 가능한 짧은 폴더를 지정하세요. 아래 명령은 현재 폴더 아래에 테스트별로 전용 소켓 폴더를 만들고 끝나면 지웁니다. 현재 경로도 길거나 쉼표가 있으면 `"$PWD"`를 더 짧고 쉼표 없는 폴더의 절대 경로로 바꾸세요. 데이터는 기존 임시 폴더에 그대로 두며 TCP 연결은 열지 않습니다. 서버 시작에 실패하면 출력된 서버 로그 마지막 부분에서 원인을 확인하세요.

```sh
TUTORATLAS_PG_SOCKET_ROOT="$PWD" python -m pytest -vs comparison.py
```

## 3. 직접 구현하고 검증하기

[테스트](comparison.py)에서 먼저 입력과 판정을 읽습니다. 아래 두 가지를 차례로 바꾸고 한 번에 한 조건만 비교하세요.

1. **기존 답 재사용**. `test_simultaneous_retries_and_replay_with_a_new_tutor`에서 첫 질문 번호 7을 유지하고, 재시작 후 새 답변의 문구를 직접 바꿔 보세요. 7번에는 원래 답이, 새 번호에는 바꾼 답이 오는지 확인합니다. 새 답의 기대값도 바꿔야 합니다. 번호가 작아져도 기록은 저장 순서로 나와야 합니다.
2. **검색 누락**. `test_same_question_and_sources`에서 `/experiments?limit=1` 요청 직후 `single["candidates"]`와 `turn["citations"]`의 ID를 집합으로 만들고, 두 주장 중 누락된 출처를 차집합으로 계산해 보세요. 같은 계산을 운반 질문에도 적용합니다. 인용이 이미 보류된 응답에서 기대 출처를 가져오면 무엇을 놓칠까요?

[실행 결과와 채택 기준](explanation.md)을 읽고 [PostgreSQL 구현](postgres_turns.py)과 [검색 구현](vector_search.py)을 대조하세요. 질문마다 한 문단만 가져오도록 제한해야 한다면 어떤 주장까지 학생에게 설명할 수 있을까요?

## 4. 종료하기

테스트가 끝나면 Qdrant 클라이언트를 닫고 실습용 PostgreSQL만 중지한 뒤 클러스터 폴더를 지웁니다. SQLite는 pytest 임시 폴더에 남을 수 있습니다. 실행 중에는 Ctrl+C를 한 번 눌러 정리할 시간을 주고, 종료 뒤 `deactivate`로 가상 환경을 나가세요.

강제 종료 후 서버가 남았다면 실행 로그의 **실습 전용 PostgreSQL** 줄에서 이번 클러스터 경로만 확인합니다. 아래 명령에 그 경로를 입력한 다음 상태를 확인하고, 해당 실습 서버가 실행 중일 때만 마지막 명령을 사용하세요.

```sh
read -r cluster
pg_ctl -D "$cluster" status
pg_ctl -D "$cluster" -m fast -w stop
```
