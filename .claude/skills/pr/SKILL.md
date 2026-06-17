---
name: pr
description: |
  GitHub PR을 생성하는 스킬. 브랜치 상태 확인, 변경 요약, PR 제목/본문 작성, push까지 처리한다.
  사용자가 "PR 만들어줘", "PR 생성", "풀 리퀘스트", "pr create", "PR 올려줘", "PR 열어줘" 등을 언급하면 반드시 이 스킬을 사용한다.
  커밋 후 작업을 마무리하려는 맥락이나 코드 리뷰를 요청하려는 상황에서도 이 스킬을 적극 제안한다.
  언어 인자를 받을 수 있다: `/pr ko` (한국어, 기본값) 또는 `/pr en` (영어).
context: fork
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash
---

# PR 스킬

현재 브랜치의 변경사항을 분석하고, PR 제목·본문을 작성한 뒤 사용자 승인을 받아 GitHub PR을 생성한다.
PR 본문 템플릿은 `reference/` 폴더에서 관리한다.

## 템플릿 파일

```
reference/template-ko.md  ← 한국어 템플릿
reference/template-en.md  ← 영어 템플릿
```

## 절차

### 0단계: 언어 결정

사용자 인자 또는 호출 맥락에서 언어를 결정한다.

- `/pr en` 또는 영어로 요청 → `reference/template-en.md` 로드, 제목도 영어로 작성
- `/pr ko` 또는 인자 없음 → `reference/template-ko.md` 로드, 제목도 한국어로 작성 (기본값)

결정된 언어에 맞는 템플릿 파일을 Read로 읽어 이후 단계에서 사용한다.

### 1단계: 현재 상태 확인

```bash
git status
git branch --show-current
git log --oneline -5
git diff
git diff --staged
```

확인할 것:
- 현재 브랜치 이름과 베이스 브랜치(main/master) 차이
- 커밋되지 않은 변경이 있으면 먼저 `commit` 스킬을 제안하고 멈춘다
- 원격에 현재 브랜치가 있는지 확인 (`git branch -r`)

### 2단계: 변경 범위 분석

```bash
git diff main...HEAD --stat
git diff main...HEAD
git log main..HEAD --oneline
```

Read / Glob / Grep 으로 변경된 파일의 맥락을 추가로 파악한다.
변경의 **"왜"와 "무엇이 달라졌는지"**를 도출한다.

이미 PR이 열려 있으면 새로 만들지 않고 기존 URL을 보여주고 멈춘다.

```bash
gh pr view --json url,title,state 2>/dev/null
```

### 3단계: PR 제목·본문 작성

**제목 형식**

| 언어 | 형식 |
|------|------|
| 한국어 | `type: 한국어 요약` |
| 영어 | `type: English summary` |

타입 기준 (공통):

| 타입 | 사용 시점 |
|------|-----------|
| `feat` | 새 기능, 새 컴포넌트, 새 API 추가 |
| `fix` | 버그 수정, 잘못된 동작 교정 |
| `refactor` | 동작 유지, 코드 구조 개선 |
| `style` | UI 스타일, CSS, 타이포그래피 변경 |
| `chore` | 빌드 설정, 의존성, 비기능적 변경 |
| `docs` | README, 주석, 문서 파일 변경 |

**본문**은 0단계에서 읽은 템플릿 구조를 그대로 사용하고, 분석 내용으로 채운다.

### 4단계: 사용자에게 제안 제시

다음 형식으로 보여준 뒤 승인을 기다린다.

```
PR 계획:

언어: 한국어 (template-ko.md)
제목: feat: 반응형 뷰포트 버튼 추가
브랜치: feature/responsive-viewport → main

본문:
## 요약
- LivePreview에 모바일/태블릿/데스크탑 전환 버튼 추가
- 375px / 768px / 100% 너비로 전환

## 테스트 계획
- [ ] 각 버튼 클릭 시 preview-render 너비 변경 확인
- [ ] 데스크탑(기본값) 활성 상태 확인

진행할까요? (제목/본문 수정이 필요하면 말씀해주세요)
```

사용자가 수정을 요청하면 반영하고 다시 제시한다.

### 5단계: push → PR 생성

승인 후 실행:

```bash
# 원격에 브랜치가 없으면 push
git push -u origin <현재-브랜치>

# PR 생성
gh pr create \
  --title "type: 요약" \
  --body "$(cat <<'EOF'
<작성한 본문>
EOF
)"
```

완료 후 PR URL을 출력한다.

## 주의사항

- 커밋되지 않은 변경이 있으면 **`commit` 스킬을 먼저 제안**하고 PR 생성을 멈춘다
- `--force-push`는 사용자가 명시적으로 요청하지 않는 한 사용하지 않는다
- `.env`, `*.key`, `*secret*` 같은 민감한 파일이 diff에 포함되면 반드시 경고한다
- main/master 브랜치에서 직접 PR을 만들려 하면 별도 브랜치 생성을 제안한다
- 템플릿을 수정하려면 `reference/template-ko.md` 또는 `reference/template-en.md`를 직접 편집한다
