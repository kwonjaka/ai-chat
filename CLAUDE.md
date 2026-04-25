# AI 챗봇 프로젝트 명세서

## 프로젝트 개요

개인 어시스턴트 AI 챗봇. Claude API를 활용해 대화 히스토리를 저장하고 스트리밍 응답을 제공한다.

- **목적**: 범용 어시스턴트 (도메인 제한 없음)
- **사용자**: 단일 사용자 (인증 불필요)
- **입력**: 텍스트 전용 (파일/이미지 첨부 없음)
- **배포**: GitHub

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js (App Router) + TypeScript |
| AI | Claude API (Anthropic) — `claude-sonnet-4-6` 기본 모델 |
| DB | MongoDB (Mongoose ODM) |
| 스타일링 | Tailwind CSS |
| 인증 | 없음 (단일 사용자) |

## 디렉터리 구조

```
ai-chat/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts        # Claude API 스트리밍 엔드포인트
│   ├── layout.tsx
│   └── page.tsx                # 챗 UI 메인 페이지
├── components/
│   ├── ChatWindow.tsx          # 대화 목록 표시
│   ├── MessageInput.tsx        # 메시지 입력창
│   └── MessageBubble.tsx       # 메시지 말풍선
├── lib/
│   ├── anthropic.ts            # Anthropic 클라이언트 초기화
│   └── mongodb.ts              # MongoDB 연결
├── models/
│   └── Conversation.ts         # Mongoose 스키마
└── types/
    └── chat.ts                 # 공통 타입 정의
```

## 주요 기능

### 1. 스트리밍 응답
- `POST /api/chat` 엔드포인트에서 Claude API의 스트림을 `ReadableStream`으로 클라이언트에 전달
- 프롬프트 캐싱(`anthropic-beta: prompt-caching-2024-07-31`) 적용으로 비용 절감
- 모델: `claude-sonnet-4-6`

### 2. 대화 히스토리 저장
- 대화 세션 단위로 MongoDB에 저장
- 스키마: `{ sessionId, messages: [{ role, content, createdAt }], updatedAt }`
- 페이지 로드 시 최근 세션 자동 복원

### 3. 세션 관리
- 세션 제목: 첫 메시지 내용으로 자동 생성
- 사용자가 제목을 직접 수정 가능 (인라인 편집)

### 4. UI
- 좌측 사이드바: 세션 목록 (제목 수정 가능)
- 우측 메인: 대화창 + 입력창
- 다크/라이트 모드 토글 버튼 제공 (헤더 우측 상단)

## 환경 변수

```env
ANTHROPIC_API_KEY=
MONGODB_URI=
```

## 개발 규칙

- API 응답 타입은 `types/chat.ts`에서 중앙 관리
- MongoDB 연결은 `lib/mongodb.ts`의 싱글턴 패턴 사용 (Next.js 핫 리로드 대응)
- 스트리밍은 Vercel AI SDK 대신 Web Streams API 직접 사용
- 컴포넌트는 Server/Client 경계를 명확히 구분 (`"use client"` 최소화)

## 실행 방법

```bash
npm install
npm run dev   # http://localhost:3000
```
