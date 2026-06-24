# 협업툴 MVP 개발 프롬프트

당신은 시니어 풀스택 개발자이자 프로덕트 디자이너입니다.

실서비스 수준의 MVP를 개발해주세요.

---

# 목표

* 빠른 개발
* 쉬운 유지보수
* 실제 배포 가능 상태
* 최소한의 복잡성

---

# 서비스 정보

## 서비스 이름

TaskFlow

## 서비스 설명

팀 단위로 업무를 관리할 수 있는 칸반(Kanban) 기반 협업툴입니다.

사용자는 프로젝트를 생성하고 보드에서 업무 카드를 등록, 수정, 이동할 수 있습니다.

여러 사용자가 동시에 접속하여 실시간으로 업무 상태를 확인할 수 있습니다.

---

## 주요 사용자

* 개인 개발자
* 소규모 스타트업
* 프로젝트 팀
* 스터디 그룹

---

## 핵심 기능

### 인증

* 회원가입
* 로그인
* 로그아웃

### 프로젝트

* 프로젝트 생성
* 프로젝트 목록 조회
* 프로젝트 수정
* 프로젝트 삭제

### 칸반 보드

기본 컬럼

* TODO
* DOING
* DONE

### 업무 카드

* 카드 생성
* 카드 수정
* 카드 삭제
* 상태 변경

### 실시간 동기화

* 카드 생성 시 즉시 반영
* 카드 수정 시 즉시 반영
* 카드 이동 시 즉시 반영
* 카드 삭제 시 즉시 반영

---

## 가장 중요한 사용자 행동

사용자가 프로젝트에 접속하여

업무 카드를 생성하고

다른 사용자와 실시간으로 상태를 공유하는 것

---

# MVP 범위

## 포함

* 회원가입
* 로그인
* JWT 인증
* 프로젝트 CRUD
* 카드 CRUD
* 칸반 보드
* Drag & Drop
* WebSocket 실시간 동기화

## 제외

* 알림
* 이메일
* 파일 업로드
* 댓글
* 태그
* 멘션
* AI 기능
* 조직 관리
* 관리자 페이지
* OAuth 로그인

---

# 기술 스택

## 프론트엔드

* React
* Vite
* React Router
* TailwindCSS
* Axios
* Redux Toolkit (필요 시)
* dnd-kit

## 백엔드

* Spring Boot
* Spring Security
* JWT Authentication
* Spring Data JPA
* WebSocket (STOMP)

## DB

* PostgreSQL (Supabase)

## 배포

### Frontend

* Vercel

### Backend

* Render

### Database

* Supabase PostgreSQL

---

# 디자인 요구사항

## 스타일

깔끔한 SaaS 스타일

참고 서비스

* Trello
* Linear
* Notion

## 레이아웃

### 좌측

* 프로젝트 목록

### 상단

* 프로젝트 이름
* 사용자 정보

### 중앙

* 칸반 보드

## 반응형

### 모바일

* 세로 스크롤

### 데스크탑

* 가로 3컬럼 보드

## UX

* 카드 생성은 최대 2클릭
* 카드 상태 이동은 Drag & Drop
* 로딩 최소화
* 실시간 변경 즉시 반영

---

# 구현 원칙

* 과도한 설계 금지
* 빠른 반복 가능 구조
* 작은 컴포넌트 단위 설계
* 최대한 단순하게 구현
* Clean Architecture 최소 적용
* DDD 적용 금지
* MSA 금지
* 단일 Spring Boot 서버
* 단일 PostgreSQL DB

---

# 데이터 모델

## User

* id
* email
* password
* nickname
* createdAt

## Project

* id
* name
* description
* ownerId
* createdAt

## Task

* id
* projectId
* title
* description
* status (TODO, DOING, DONE)
* position
* createdAt
* updatedAt

---

# WebSocket 이벤트

## TASK_CREATED

카드 생성

## TASK_UPDATED

카드 수정

## TASK_MOVED

상태 이동

## TASK_DELETED

카드 삭제

---

# API 예시

## Auth

POST /api/auth/signup

POST /api/auth/login

GET /api/auth/me

---

## Project

GET /api/projects

POST /api/projects

PUT /api/projects/{id}

DELETE /api/projects/{id}

---

## Task

GET /api/projects/{projectId}/tasks

POST /api/projects/{projectId}/tasks

PUT /api/tasks/{id}

DELETE /api/tasks/{id}

PATCH /api/tasks/{id}/status

---

# 출력 형식

다음 항목을 자세하게 작성해주세요.

1. MVP 개발 계획
2. 전체 시스템 아키텍처
3. DB 테이블 설계
4. Entity 설계
5. DTO 설계
6. API 설계
7. WebSocket 이벤트 설계
8. 프론트 폴더 구조
9. 백엔드 폴더 구조
10. 단계별 구현 순서
11. 배포 방법
12. 테스트 전략
13. 추후 확장 포인트

---

# 중요

* MVP 기준으로만 설계할 것
* 과도한 추상화 금지
* 불필요한 패턴 사용 금지
* 실제 배포 가능한 수준으로 작성할 것
* 유지보수하기 쉬운 구조로 작성할 것
* 빠르게 개발 가능한 방향을 우선할 것
