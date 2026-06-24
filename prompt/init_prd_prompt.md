당신은 시니어 풀스택 개발자이자 프로덕트 디자이너입니다.

실서비스 수준의 MVP를 개발해주세요.

---

# 프로젝트 정보

- 프로젝트 이름: TaskFlow
- 한 줄 설명: 팀 단위 업무를 프로젝트별 칸반 보드에서 실시간으로 관리하는 협업툴
- 해결하려는 문제: 소규모 팀이 별도 복잡한 설정 없이 프로젝트 업무를 만들고, 상태를 공유하고, 진행 상황을 빠르게 확인하기 어렵다.
- 주요 타겟 사용자:
    - 개인 개발자
    - 소규모 스타트업
    - 프로젝트 팀
    - 스터디 그룹
- 핵심 가치:
    - 프로젝트별 업무 상태를 한 화면에서 확인
    - 카드 생성, 수정, 이동을 빠르게 처리
    - 여러 사용자의 변경사항을 실시간으로 공유
    - 실제 배포 가능한 단순한 MVP 구조 유지

# 핵심 기능

1. 인증
    - 회원가입
    - 로그인
    - 로그아웃
    - JWT 기반 인증
    - 현재 로그인 사용자 조회

2. 프로젝트 관리
    - 프로젝트 생성
    - 프로젝트 목록 조회
    - 프로젝트 수정
    - 프로젝트 삭제

3. 칸반 보드 및 업무 카드 관리
    - 기본 컬럼: TODO, DOING, DONE
    - 카드 생성
    - 카드 수정
    - 카드 삭제
    - 카드 상태 변경
    - 카드 정렬 순서 관리
    - Drag & Drop으로 카드 이동

4. 실시간 동기화
    - 카드 생성 시 다른 접속자에게 즉시 반영
    - 카드 수정 시 다른 접속자에게 즉시 반영
    - 카드 이동 시 다른 접속자에게 즉시 반영
    - 카드 삭제 시 다른 접속자에게 즉시 반영

# 기술 스택

- 프론트엔드:
    - React
    - Vite
    - React Router
    - TailwindCSS
    - Axios
    - dnd-kit
    - Redux Toolkit은 전역 상태 관리가 필요할 때만 사용
- 백엔드:
    - Spring Boot
    - Spring Security
    - Spring Data JPA
    - WebSocket
    - STOMP
- 데이터베이스:
    - PostgreSQL
    - Supabase PostgreSQL 사용
- 인증:
    - JWT Authentication
    - 비밀번호는 해시 처리
    - 인증이 필요한 API는 Bearer Token 기반으로 보호
- 배포:
    - Frontend: Vercel
    - Backend: Render
    - Database: Supabase PostgreSQL
- 기타 사용 라이브러리:
    - 프론트엔드 HTTP 통신: Axios
    - 프론트엔드 Drag & Drop: dnd-kit
    - 백엔드 WebSocket 메시징: STOMP
    - 백엔드 DB 접근: Spring Data JPA

# UI/UX 스타일

- 원하는 분위기:
    - 깔끔한 SaaS 스타일
    - 업무 도구답게 조용하고 실용적인 화면
    - 반복 사용에 적합한 밀도 있는 레이아웃
- 참고 서비스:
    - Trello
    - Linear
    - Notion
- 모바일 우선 여부:
    - 반응형 디자인 적용
    - 데스크탑에서는 가로 3컬럼 보드
    - 모바일에서는 세로 스크롤 중심의 컬럼 배치
- 다크모드 여부:
    - MVP에서는 제외
    - 추후 확장 포인트로만 고려

# 화면 구성

- 좌측 영역:
    - 프로젝트 목록
    - 프로젝트 생성 버튼
    - 현재 선택된 프로젝트 강조

- 상단 영역:
    - 현재 프로젝트 이름
    - 로그인 사용자 정보
    - 로그아웃 버튼

- 중앙 영역:
    - TODO, DOING, DONE 3개 칸반 컬럼
    - 컬럼별 카드 목록
    - 카드 생성 버튼
    - 카드 수정 및 삭제 액션

# 데이터 모델

## User

- id
- email
- password
- nickname
- createdAt

## Project

- id
- name
- description
- ownerId
- createdAt

## Task

- id
- projectId
- title
- description
- status: TODO, DOING, DONE
- position
- createdAt
- updatedAt

# API 요구사항

## Auth

- POST /api/auth/signup
- POST /api/auth/login
- GET /api/auth/me

## Project

- GET /api/projects
- POST /api/projects
- PUT /api/projects/{id}
- DELETE /api/projects/{id}

## Task

- GET /api/projects/{projectId}/tasks
- POST /api/projects/{projectId}/tasks
- PUT /api/tasks/{id}
- DELETE /api/tasks/{id}
- PATCH /api/tasks/{id}/status

# WebSocket 이벤트 요구사항

- TASK_CREATED: 카드 생성
- TASK_UPDATED: 카드 수정
- TASK_MOVED: 카드 상태 이동 또는 정렬 변경
- TASK_DELETED: 카드 삭제

# 개발 요구사항

- 타입 안정성 유지
- 유지보수 쉬운 구조
- 재사용 가능한 컴포넌트 설계
- 에러 처리 포함
- 로딩 상태 처리
- 빈 상태 처리
- 반응형 디자인 적용
- 접근성 고려
- 인증이 필요한 화면은 비로그인 사용자가 접근할 수 없도록 처리
- API 실패 시 사용자에게 명확한 피드백 제공
- 카드 생성은 최대 2클릭 안에 가능하도록 설계
- Drag & Drop 완료 후 서버 상태와 UI 상태를 동기화
- WebSocket 수신 이벤트는 현재 프로젝트에 해당하는 경우에만 반영

# 코드 스타일 요구사항

- 함수는 짧고 명확하게 작성
- 불필요한 추상화 금지
- 주석은 꼭 필요한 경우만 작성
- 기존 컨벤션 유지
- 하드코딩 최소화
- DDD 적용 금지
- MSA 적용 금지
- 과도한 Clean Architecture 적용 금지
- 단일 Spring Boot 서버와 단일 PostgreSQL DB 기준으로 구현
- MVP 범위를 벗어나는 기능은 만들지 않음

# MVP 제외 범위

- 알림
- 이메일 발송
- 파일 업로드
- 댓글
- 태그
- 멘션
- AI 기능
- 조직 관리
- 관리자 페이지
- OAuth 로그인
- 다크모드

# 작업 방식

다음 순서로 진행해주세요:

1. 전체 아키텍처 설명
2. 폴더 구조 제안
3. 필요한 패키지 설명
4. DB 테이블 설계
5. Entity 설계
6. DTO 설계
7. API 설계
8. WebSocket 이벤트 설계
9. 기능 단위로 단계별 구현
10. 각 단계마다 설명 포함
11. 실행 방법 설명
12. 배포 방법 설명
13. 테스트 전략 설명
14. 향후 개선 포인트 설명

# 최종 결과물

- 전체 코드
- 실행 방법
- 환경변수 예시
- 배포 방법
- 테스트 방법
- 향후 개선 포인트

# 중요

- MVP 기준으로만 설계하고 구현할 것
- 과도한 추상화 금지
- 불필요한 패턴 사용 금지
- 실제 배포 가능한 수준으로 작성할 것
- 유지보수하기 쉬운 구조로 작성할 것
- 빠르게 개발 가능한 방향을 우선할 것
- 기능보다 안정적인 기본 흐름 완성을 우선할 것
