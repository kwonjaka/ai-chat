# AI 챗봇 실행 계획

## Phase 1: 프로젝트 초기 설정
- [x] Next.js 프로젝트 생성 (`npx create-next-app@latest ai-chat --typescript --tailwind --app`)
- [x] 의존성 설치 (`@anthropic-ai/sdk`, `mongoose`, `mongodb`)
- [x] `.env.local` 파일 생성 및 환경 변수 설정
- [x] 디렉터리 구조 생성 (`components/`, `lib/`, `models/`, `types/`)

## Phase 2: DB 연결 (MongoDB)
- [ ] MongoDB Atlas 클러스터 생성 (또는 로컬 MongoDB 실행)
- [x] `lib/mongodb.ts` — 싱글턴 연결 유틸리티 작성
- [x] `models/Conversation.ts` — Mongoose 스키마 정의
  - `sessionId`, `title`, `messages[]`, `createdAt`, `updatedAt`

## Phase 3: Claude API 연동
- [x] `lib/anthropic.ts` — Anthropic 클라이언트 초기화
- [x] `app/api/chat/route.ts` — 스트리밍 POST 엔드포인트 구현
  - 요청 바디: `{ sessionId, messages }`
  - Claude API 스트림 → `ReadableStream` 변환
  - 응답 완료 후 MongoDB에 메시지 저장
- [x] 프롬프트 캐싱 헤더 적용

## Phase 4: UI 구현
- [x] `types/chat.ts` — 공통 타입 정의 (`Message`, `Session` 등)
- [x] `components/MessageBubble.tsx` — user/assistant 말풍선
- [x] `components/MessageInput.tsx` — 메시지 입력창 + 전송 버튼
- [x] `components/ChatWindow.tsx` — 메시지 목록 + 자동 스크롤
- [x] `components/Sidebar.tsx` — 세션 목록 + 새 대화 버튼
- [x] `app/page.tsx` — 전체 레이아웃 조합

## Phase 5: 스트리밍 클라이언트 연결
- [x] `fetch` + `ReadableStream` reader로 스트리밍 수신 구현
- [x] 응답 중 타이핑 효과(청크 단위 렌더링) 구현
- [x] 에러 처리 (API 실패, 네트워크 오류)

## Phase 6: 히스토리 기능
- [x] `GET /api/sessions` — 세션 목록 조회 엔드포인트
- [x] `GET /api/sessions/[id]` — 특정 세션 메시지 조회
- [x] `DELETE /api/sessions/[id]` — 세션 삭제
- [x] 페이지 로드 시 최근 세션 자동 복원

## Phase 7: UI 마무리
- [x] 다크 모드 지원 (Tailwind `dark:` 클래스)
- [x] 반응형 레이아웃 (모바일 사이드바 토글)
- [x] 로딩 스피너 / 스켈레톤 UI
- [x] 마크다운 렌더링 (`react-markdown`)

## Phase 8: 테스트 및 배포
- [ ] API 엔드포인트 동작 확인 (로컬)
- [ ] E2E 시나리오 테스트 (대화 → 히스토리 저장 → 복원)
- [ ] 환경 변수 프로덕션 설정
- [ ] Vercel 배포
