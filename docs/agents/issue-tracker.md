<!-- JunyoungJung · 2026-12-15 -->

# GitHub Issues

이슈와 명세는 `Jimmy-Jung/TutorAtlas`에서 `gh`로 관리한다.
세션에서 처음 등록하기 전에 `gh repo view --json nameWithOwner`로 대상을 확인한다.
대상이 다르면 등록 전에 사용자에게 확인한다.

## 이슈 관리

- 게시할 때는 `gh issue create --title "제목" --body-file -`로 본문을 전달한다.
- 조회할 때는 `gh issue view <번호> --json number,title,body,labels,comments`를 사용한다.
- 목록은 `gh issue list`의 `--state`, `--label`로 좁힌다.
- 라벨은 `gh issue edit`의 `--add-label`, `--remove-label`로 관리한다.
- 종료 사유를 `gh issue comment`로 남긴 뒤 `gh issue close`로 닫는다.

## 하위 이슈와 선행 이슈

- 새 이슈를 등록할 때 `gh issue create`에 `--parent <부모 번호>`로 소속을, `--blocked-by <선행 번호>`로 선행 조건을 지정한다. 선행 이슈가 여러 개면 `--blocked-by 200,201`처럼 쉼표로 구분한다.
- 기존 이슈를 부모에 연결할 때는 `gh issue edit <부모 번호> --add-sub-issue <자식 번호>`를 사용한다.
- 기존 이슈에 선행 조건을 추가할 때는 `gh issue edit <후속 번호> --add-blocked-by <선행 번호>`를 사용한다.
- 모든 선행 이슈가 닫히면 착수할 수 있다. 열린 선행 이슈 수는 `gh api repos/{owner}/{repo}/issues/<후속 번호> --jq .issue_dependencies_summary.blocked_by`로 확인한다.

### 구버전 호환

- 위 옵션이 없는 환경에서는 `gh api repos/{owner}/{repo}/issues/<번호> --jq .id`로 자식 또는 선행 이슈의 DB ID를 얻는다.
- 하위 이슈는 부모의 `sub_issues`에 자식의 DB ID를 `sub_issue_id`로 POST한다.
- 선행 이슈는 후속 이슈의 `dependencies/blocked_by`에 선행 이슈의 DB ID를 `issue_id`로 POST한다.
- 관계 기능을 쓸 수 없으면 본문 첫머리에 `Part of #번호` 또는 `Blocked by: #번호`를 적는다.

## PR 분류

**PRs as a request surface: no.**

## Wayfinder

`wayfinder:map` 이슈에 메모, 결정, 미해결 사항을 기록한다.
하위 이슈에는 `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, `wayfinder:task` 중 하나를 붙인다.
하위 이슈 기능을 쓸 수 없으면 부모의 작업 목록으로 순서를 관리한다.
열린 하위 이슈 중 담당자와 열린 선행 이슈가 없는 첫 항목을 `gh issue edit <번호> --add-assignee @me`로 맡는다.
완료하면 답변을 댓글로 남기고 닫은 뒤 부모의 결정 기록에 근거 링크를 추가한다.
