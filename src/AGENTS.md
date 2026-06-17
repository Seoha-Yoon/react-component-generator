# AGENTS.md — src/

React 19 + TypeScript 프론트엔드. Vite dev server가 `/api/*`를 `localhost:3002`로 프록시한다.

## Tech Constraints

- 외부 상태 관리 라이브러리 금지 — React 빌트인만 사용 (`useState`, `useCallback`, `useContext`)
- CSS-in-JS 라이브러리 금지 — 일반 CSS(`index.css`, `App.css`)만 사용
- `react-live`의 `noInline` 모드 필수 — 멀티 스테이트먼트 컴포넌트 코드 실행에 필요

## Implementation Patterns

### react-live 통합

`LiveProvider`에 `noInline={true}`로 코드를 전달한다. 이 모드의 제약:
- 코드 마지막에 반드시 `render(<ComponentName />)` 호출
- `React`는 전역으로 주입됨 — import 불필요
- 모든 훅은 `React.useState`, `React.useEffect` 형태로 접근
- TypeScript 구문은 샌드박스 파싱 에러 유발

### 상태 분리 원칙

- `useComponentGenerator` — 생성된 컴포넌트 목록, 로딩, 에러 상태 소유
- `App.tsx` — 프로바이더 선택, API 키 상태 소유
- 이 두 상태를 합치지 않는다

### 새 컴포넌트 추가

`src/components/`에 생성. Props 인터페이스는 파일 내부에 인라인 정의 (`src/types`에서 import 금지). named export로 내보낸다.

## Local Golden Rules

- `LivePreview`에서 `noInline` 제거 금지 — 멀티 스테이트먼트 코드가 깨진다
- API 키를 로그, 에러 메시지, DOM에 절대 노출하지 않는다
- `ComponentCard`의 리마운트 키 상태는 해당 컴포넌트 내부에 유지 — 상위로 끌어올리지 않는다
