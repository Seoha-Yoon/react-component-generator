# AGENTS.md — server/

Bun HTTP 서버. AI 프로바이더 API를 프록시하며 컴포넌트 코드를 생성·후처리한다. 단일 파일: `server/index.ts`.

## Tech Constraints

- Bun 네이티브 API만 사용 (`Bun.serve`, `process.env`) — Express, Hono 등 프레임워크 금지
- 외부 HTTP 호출에 raw `fetch` 사용 — axios, SDK 래퍼 금지
- 파일 분리 금지 — 모든 서버 로직은 `index.ts` 한 파일에 유지

## Implementation Patterns

### 새 프로바이더 추가 순서

1. `Provider` 타입 유니온에 추가
2. `ENV_KEYS` 레코드에 환경변수 키 추가
3. `callNewProvider(prompt, apiKey): Promise<string>` 함수 구현
4. `/api/generate` 엔드포인트 분기에 호출 추가

### AI 응답 후처리 파이프라인

모든 AI 응답은 반드시 두 단계를 거친다:
1. `stripCodeFences` — ` ```jsx/tsx/js/ts ` 마크다운 펜스 제거
2. `ensureRenderCall` — `render(<ComponentName />)` 호출이 없으면 자동 추가

### 에러 처리 패턴

프로바이더 HTTP 상태 코드를 한국어 사용자 메시지로 매핑한다. 429·503은 전용 메시지, 나머지는 원시 에러 메시지를 그대로 전달.

## Local Golden Rules

- `resolveApiKey`: 클라이언트 키가 env 키보다 항상 우선 — 이 순서를 바꾸지 않는다
- `GET /api/config`는 반드시 boolean 플래그만 반환 — 실제 키 값 절대 노출 금지
- CORS 헤더는 에러 응답 포함 모든 응답에 첨부한다
