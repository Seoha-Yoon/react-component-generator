# AGENTS.md

## Operational Commands

```bash
bun run dev      # API 서버(3002) + Vite 프론트(5173) 동시 실행
bun run server   # API 서버만 실행
bun run build    # TypeScript 검사 + Vite 프로덕션 빌드
bun run lint     # ESLint
```

Package manager: **bun** — npm/yarn/pnpm 사용 금지.

## Project Context

자연어 프롬프트로 React 컴포넌트를 생성·렌더링하는 풀스택 앱. AI 프로바이더로 Anthropic Claude Haiku와 Google Gemini 2.5 Flash를 지원.

Tech stack: React 19, TypeScript, Vite, Bun, react-live

## Golden Rules

**Immutable:**
- API 키는 서버 응답이나 로그에 절대 노출하지 않는다 — 클라이언트에는 존재 여부(boolean)만 반환
- AI가 생성하는 컴포넌트 코드는 react-live `noInline` 샌드박스 규칙을 준수해야 한다 (import 금지, TypeScript 금지, `render()` 호출 필수)

**Do:**
- 모든 패키지 작업에 `bun` 사용
- `server/index.ts`를 단일 파일로 유지
- 새 AI 프로바이더 추가 시 `ENV_KEYS` 레코드와 호출 함수를 동시에 추가

**Don't:**
- 생성 컴포넌트 코드에 TypeScript 타입 구문 사용
- 생성 컴포넌트 코드에 CSS 파일 import — 인라인 스타일만 허용
- 소스 코드 어디에도 API 키 하드코딩

## Standards

- TypeScript strict mode — `any` 금지, 타입 명시된 함수의 암묵적 반환 금지
- 커밋 포맷: `type: 한국어 설명` (feat/fix/style/refactor/chore)
- 규칙과 코드 간 괴리가 발생하면 이 파일 업데이트를 제안한다

## Context Map

- **[API 서버 (server/)](./server/AGENTS.md)** — Bun HTTP 서버, 프로바이더 연동, 프롬프트 후처리
- **[React 프론트엔드 (src/)](./src/AGENTS.md)** — UI 컴포넌트, 훅, react-live 통합
