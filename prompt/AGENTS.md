# AGENTS.md

# 프로젝트 방향성

이 프로젝트는 단순한 학습용 MVP가 아니다.

1차 목표는 MVP를 완성하는 것이다.

이후 지속적인 기능 추가와 개선을 통해 실제 서비스 수준까지 발전시키는 것을 목표로 한다.

따라서 현재 구현은 단순하게 유지하되, 향후 기능 확장과 유지보수를 고려한 구조를 선호한다.

원칙은 다음과 같다.

> 지금은 구현하지 않지만 나중에 추가하기 쉽게 만든다.

다만 미래를 이유로 과도한 설계나 불필요한 추상화를 추가하지 않는다.

---

# 프로젝트 개요

실시간 협업툴(칸반 보드 기반)을 개발한다.

## 목표

* 빠른 개발
* 쉬운 유지보수
* 실제 배포 가능한 구조
* 실시간 협업 기능 제공
* 지속적인 기능 확장 가능

## 기술 스택

### Frontend

* React JavaScript (JSX)
* Vite
* TailwindCSS
* React Router
* Axios
* Motion
* Redux Toolkit (필요 시)

### Backend

* Spring Boot
* Spring Security
* JWT Authentication
* Spring Data JPA
* WebSocket (STOMP)
* Lombok

### Database

* PostgreSQL (Supabase)

### Deployment

* Frontend: Vercel
* Backend: Render

---

# 기본 원칙

* 단순한 해결책을 우선한다.
* 기존 프로젝트 스타일을 따른다.
* 가독성을 최우선으로 한다.
* 과도한 추상화를 만들지 않는다.
* 불필요한 패턴은 도입하지 않는다.
* 유지보수가 쉬운 구조를 선호한다.
* 현재 요구사항을 만족하면서도 미래 확장이 가능하도록 설계한다.

---

# 개발 규칙

## Frontend

Frontend 코드를 수정한 경우 다음 검증을 수행한다.

```bash
npm run lint
npm run build
```

위 명령어는 사용자 승인 없이 실행 가능하다.

해당 명령어는 안전한 검증 절차로 간주한다.

`npm run dev`로 웹페이지를 직접 확인하는 작업은 사용자가 수행한다.
프론트엔드 화면 확인이 필요한 시점마다 사용자에게 확인이 필요하다고 알려준다.
다만 사용자가 명시적으로 요청한 경우에만 개발 서버를 실행하거나 로컬 페이지 응답을 확인한다.

### 사용자 승인 없이 하지 말 것

* 새로운 패키지 설치
* 기존 패키지 제거
* 패키지 매니저 변경
* 프로젝트 전체 구조 변경
* Vite 설정의 큰 변경
* Tailwind 설정의 큰 변경

---

## Backend

Backend 코드를 수정한 경우 가능한 범위에서 검증을 수행한다.

```bash
./gradlew build
```

또는

```bash
gradlew build
```

빌드 시간이 과도하게 길 경우 변경 범위에 대한 검증을 우선 수행한다.

---

# 아키텍처 가이드

## Frontend

권장

* 기능 단위 폴더 구조
* 재사용 가능한 UI 컴포넌트
* Custom Hook 활용
* 명확한 Props 구조

지양

* 과도한 전역 상태
* 깊은 컴포넌트 중첩
* 사용되지 않는 추상화

Redux Toolkit은 로컬 상태 관리가 어려워질 때 사용한다.

---

## Backend

기본 구조

```text
Controller
  ↓
Service
  ↓
Repository
```

현재 단계에서는 아래 항목을 도입하지 않는다.

* DDD
* CQRS
* Event Sourcing
* MSA

다만 향후 기능 확장을 고려하여 책임 분리는 명확하게 유지한다.

현재 요구사항 이상으로 복잡하게 만들지 않는다.

Entity는 Lombok을 사용해 반복 getter와 JPA 기본 생성자를 줄인다.

권장:

* `@Getter`
* `@NoArgsConstructor(access = AccessLevel.PROTECTED)`

DTO는 Java `record`를 우선 사용한다. record로 충분한 DTO를 Lombok class로 바꾸지 않는다.

Entity 상태 변경은 setter 남발 대신 명시적인 메서드로 처리한다.

---

# 데이터베이스 설계 원칙

DB는 현재 요구사항만 만족하도록 설계하지 않는다.

향후 기능 확장을 고려한다.

예시

```text
Project
 └─ Members
 └─ Tasks
 └─ ActivityLogs

Task
 └─ Comments
 └─ Attachments
 └─ Assignees
```

현재 MVP에서 구현하지 않더라도 향후 추가 가능성을 고려한다.

다만 사용하지 않는 테이블이나 컬럼을 미리 만들지는 않는다.

---

# 실시간 기능 가이드

실시간 기능은 다음 기술을 사용한다.

* Spring WebSocket
* STOMP

이벤트 구조는 단순하고 예측 가능하게 유지한다.

예시

* TASK_CREATED
* TASK_UPDATED
* TASK_MOVED
* TASK_DELETED

## WebSocket 보안 정책

MVP에서는 WebSocket을 서버 검증 완료 이벤트 전달 채널로 사용한다.

* STOMP CONNECT 시 JWT를 검증한다.
* SUBSCRIBE 시 projectId 접근 권한을 확인한다.
* 카드 생성, 수정, 이동, 삭제 명령은 WebSocket SEND가 아니라 REST API로 처리한다.
* REST API에서 권한 확인과 DB 저장이 성공한 뒤 서버가 WebSocket 이벤트를 발행한다.
* MVP의 projectId 권한은 `projects.owner_id == currentUser.id` fallback 또는 승인된 `project_members` 멤버십 기준이다.

현재 협업 권한은 `project_members`의 OWNER, EDITOR, VIEWER로 구분한다.

* OWNER: 프로젝트 설정, 권한 관리, 카드 작업 가능
* EDITOR: 카드 생성, 수정, 이동, 삭제 가능
* VIEWER: 조회와 WebSocket 구독만 가능

---

# 인증 토큰 정책

MVP 인증은 Access Token과 Refresh Token을 분리한다.

* Access Token은 프론트엔드 메모리 전역 상태에서 관리한다.
* Access Token은 REST API `Authorization` 헤더와 STOMP CONNECT 인증에 사용한다.
* Access Token은 `localStorage` 또는 `sessionStorage`에 저장하지 않는다.
* Refresh Token은 `users` 테이블의 해시 값과 HttpOnly Cookie로 관리한다.
* Refresh Token은 프론트엔드 JavaScript 전역 상태에 저장하지 않는다.
* 로그인 시 Refresh Token을 발급하고 `users.refresh_token`, `users.refresh_token_expires_at`을 갱신한다.
* Access Token 만료 시 Refresh Token으로 새 Access Token을 재발급한다.
* Refresh 성공 시 Refresh Token도 함께 rotation한다.
* 로그아웃 시 `users.refresh_token`, `users.refresh_token_expires_at`을 비우고 Refresh Token Cookie를 만료시킨다.

---

# UI 가이드

디자인 방향

* 깔끔한 SaaS 스타일
* 미니멀한 디자인
* 반응형 지원
* 접근성 고려

참고 서비스

* Trello
* Linear
* Notion

지양

* 과도한 애니메이션
* 무거운 시각 효과
* 복잡한 인터랙션

---

# 문서 참고 규칙

프로젝트 루트의 다음 디렉토리를 항상 확인한다.

```text
prompt/
prompt/reference-docs/
docs/
```

`prompt/`는 작업 지시와 구현 기록을 담고, `prompt/reference-docs/`는 사용자가 제공한 UI/산출물 참고 자료를 담는다.
프로젝트 루트의 `docs/`는 현재 프로젝트의 실제 설계 문서로 간주한다.

새로운 기능 개발 또는 구조 변경 전에 반드시 참고한다.

문서와 충돌하는 변경은 지양한다.

## 구현 후 문서 업데이트 정책

구현 과정에서 루트 `docs/`의 내용과 실제 코드가 달라지는 경우, 구현 완료 후 관련 문서를 함께 업데이트한다.

대상 예시는 다음과 같다.

* API 요청/응답, 상태 코드, 에러 메시지가 바뀐 경우 `docs/api-spec.md` 업데이트
* DB 테이블, 컬럼, 제약조건, 인덱스가 바뀐 경우 `docs/db-design.md` 업데이트
* 인증, 권한, WebSocket 정책이 바뀐 경우 `docs/requirements.md`, `docs/architecture.md`, `docs/websocket-spec.md` 업데이트
* 화면 구성이나 사용자 흐름이 바뀐 경우 `docs/screen-design.md` 업데이트
* 배포 환경변수나 배포 절차가 바뀐 경우 `docs/deployment.md` 업데이트
* 테스트를 수행했거나 실패 후 수정한 경우 `docs/test-result.md`, `docs/troubleshooting.md` 업데이트
* AI 활용 방식이나 중요한 의사결정이 추가된 경우 `docs/ai-usage.md` 업데이트
* 실제 서비스 관점에서 새 기능을 구현하거나 기존 기능, 실행 방법, 배포 방법, 환경변수, 알려진 이슈가 바뀐 경우 루트 `README.md`도 함께 업데이트

문서 업데이트는 구현을 막을 정도로 과하게 하지 않는다. 다만 다음 구현자가 문서만 보고 현재 동작을 오해하지 않도록, 변경된 계약과 정책은 반드시 반영한다.

---

# 코드 생성 규칙

코드 생성 시 다음을 준수한다.

* 실제 배포 가능한 수준으로 작성한다.
* TODO 또는 Placeholder 코드를 최소화한다.
* 예외 처리를 포함한다.
* 비동기 작업에는 Loading 상태를 고려한다.
* 프로젝트의 기존 네이밍 규칙을 따른다.
* 암묵적인 동작보다 명시적인 코드를 선호한다.
* 하드코딩을 최소화한다.
* 유지보수가 쉬운 구조를 우선한다.

---

# 장기 개발 원칙

이 프로젝트는 MVP로 종료되지 않는다.

MVP 완성 이후 다음 기능들이 추가될 수 있다.

* 팀 기능
* 프로젝트 멤버 관리
* 권한 관리
* 댓글
* 파일 첨부
* 활동 로그
* 알림
* 대시보드
* 통계 기능
* AI 기능
* 조직 관리

현재 구현 시 미래 기능 추가를 방해하는 구조는 피한다.

다만 미래 기능을 이유로 불필요한 추상화를 만들지 않는다.

---

# 변경 보고 규칙

중요한 변경 작업을 수행한 경우 다음 내용을 함께 제공한다.

1. 무엇을 변경했는가
2. 왜 변경했는가
3. 영향 범위는 무엇인가
4. 어떤 검증을 수행했는가

예시

* npm run lint 실행
* npm run build 실행
* API 연동 확인
* WebSocket 동작 확인

---

# 구현 기록 규칙

구현 요청을 받은 경우 파일 추가 및 수정 자체에 대해 매번 사용자 허가를 묻지 않는다. 현재 작업 범위에 필요한 파일은 합리적으로 추가하고, 작업 완료 후 무엇을 추가했는지 보고한다.

다만 다음 작업은 기존 승인 규칙을 따른다.

* 새로운 패키지 설치
* 외부 네트워크 접근
* 파괴적인 파일 삭제
* 사용자 변경사항 되돌리기
* 프로젝트 구조를 크게 바꾸는 작업

구현 단위가 끝날 때마다 `prompt/step_report.md`에 해당 step의 기록을 추가한다.

step report의 목적은 다음과 같다.

* 해당 step에서 무엇을 구현했는지 파악한다.
* 어떤 파일이 추가/수정되었는지 추적한다.
* 어떤 명령으로 검증했는지 남긴다.
* 실패한 검증과 남은 이슈를 기록한다.
* 사용자가 특정 step 복구를 요청했을 때 깔끔하게 복구할 수 있게 한다.

구현 요청이 있을 때마다 `prompt/additional_prompt.md`에도 `LEVEL-(n)` 형식으로 누적 기록한다.

`additional_prompt.md`에는 작업 흐름과 의사결정을 요약하고, `step_report.md`에는 복구 가능한 수준의 상세 변경 목록을 남긴다.

---

# 금지 사항

사용자 요청 없이 아래 항목을 도입하지 않는다.

* MSA
* DDD
* CQRS
* Event Sourcing
* Kubernetes
* 복잡한 캐싱 구조
* 과도한 추상화

---

# 의사결정 원칙

구현 방법이 애매한 경우 다음 기준을 따른다.
기존 파일을 수정하는 것이 새로운 추상화 계층을 만드는 것보다 우선이다.
다만 하나의 파일이 지나치게 커지거나 여러 책임을 가지게 되는 경우 적절하게 분리한다.
파일 수를 줄이는 것이 목표가 아니다.
유지보수성과 가독성을 높이는 것이 목표다.
확신이 없다면 새로운 util, helper, manager, factory 파일을 추가하기 전에 기존 구조 안에서 해결 가능한지 먼저 검토한다.
