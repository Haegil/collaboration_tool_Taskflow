# 반드시 지켜야 할 규칙

- TODO 남기지 말 것
- 임시 mock 로직 남기지 말 것
- 의미 없는 주석 금지
- any 타입 남용 금지
- 하드코딩 최소화
- 에러 처리 생략 금지
- 로딩 상태 생략 금지
- 빈 상태 화면 생략 금지
- 함수 하나에 역할 하나만 부여
- 파일 책임 명확하게 유지
- 불필요한 라이브러리 추가 금지

---

# 기록 해석 기준

- 아래 LEVEL 항목은 누적 변경 기록이다.
- 과거 LEVEL의 owner-only, 미구현, 추후 확장 표현은 당시 상태를 기록한 것이며 현재 작업 기준은 최신 LEVEL과 `docs/`, `prompt/AGENTS.md`의 현재 사양을 우선한다.
- 현재 권한 정책은 인증된 모든 사용자의 프로젝트 생성, 생성자 OWNER 자동 부여, OWNER/EDITOR/VIEWER 멤버십 기반 접근 제어다.

---

# LEVEL-1

## 프로젝트 문서화 이후 확정된 사항

- 프로젝트 루트에 `docs/`를 생성하고 포트폴리오/구현 기준 문서를 작성했다.
- 작성 문서: `requirements.md`, `screen-design.md`, `db-design.md`, `api-spec.md`, `architecture.md`, `websocket-spec.md`, `ui-design-guide.md`, `deployment.md`, `ai-usage.md`, `test-result.md`, `troubleshooting.md`.
- 현재 MVP는 인증된 모든 사용자가 자기 프로젝트를 생성할 수 있고, 생성자는 해당 프로젝트의 OWNER가 된다.
- 프로젝트와 카드 접근은 `projects.owner_id == currentUser.id` fallback 또는 승인된 `project_members` 멤버십 기준으로 허용한다.
- 현재 구현은 초대 수락 흐름 없이 OWNER가 이미 가입된 사용자를 이메일로 찾아 EDITOR 또는 VIEWER 권한의 승인 멤버로 추가한다.
- 협업 권한은 OWNER, EDITOR, VIEWER로 나눈다.
- OWNER는 프로젝트 설정, 권한 관리, 카드 작업이 가능하다.
- EDITOR는 카드 생성, 수정, 이동, 삭제가 가능하다.
- VIEWER는 프로젝트/카드 조회와 WebSocket 구독만 가능하다.
- 협업 데이터 모델은 `project_members`로 `projectId`, `userId`, `role`, `status`, `requestedAt`, `joinedAt`을 관리한다.
- 카드 position은 MVP에서 세로 단일 리스트 기준으로 처리한다.
- 카드 하나가 한 줄 전체를 차지하며, 드롭 후 화면 순서대로 `0, 1, 2...` position을 재계산한다.
- 추후 한 줄에 여러 카드 배치, 좌표 기준점 설정, 오프셋 보정, 충돌 기반 drop index 계산으로 고도화한다.
- WebSocket은 MVP에서 서버 검증 완료 이벤트 전달 채널로 사용한다.
- STOMP CONNECT 시 JWT를 검증한다.
- SUBSCRIBE `/topic/projects/{projectId}/tasks` 시 projectId 접근 권한을 확인한다.
- MVP에서는 WebSocket SEND로 카드 변경 명령을 받지 않는다.
- 카드 생성, 수정, 이동, 삭제는 REST API에서 권한 확인과 DB 저장을 완료한 뒤 서버가 WebSocket 이벤트를 발행한다.
- Access Token은 프론트엔드 메모리 전역 상태에서 관리한다.
- Access Token은 REST API Authorization 헤더와 WebSocket STOMP CONNECT 인증에 사용한다.
- Access Token은 localStorage 또는 sessionStorage에 저장하지 않는다.
- Refresh Token은 `users` 테이블의 해시 값과 HttpOnly Cookie로 사용자별 관리한다.
- Refresh Token은 프론트엔드 JavaScript 전역 상태에 저장하지 않는다.
- 로그인 시 `users.refresh_token`, `users.refresh_token_expires_at`을 갱신한다.
- Access Token 만료 시 Refresh Token으로 새 Access Token을 재발급한다.
- Refresh 성공 시 Refresh Token도 함께 rotation한다.
- 로그아웃 시 `users.refresh_token`, `users.refresh_token_expires_at`을 비우고 Refresh Token Cookie를 만료시킨다.

---

# LEVEL-2

## 백엔드 Auth 구현 시작

- MVP 구현을 백엔드부터 시작했다.
- 첫 구현 범위는 Auth 도메인이다.
- Spring Security, Validation, WebSocket, JWT, JSON 의존성을 추가했다.
- 기존 백엔드 패키지명 `com.example.collaboration`을 유지했다.
- 회원가입, 로그인, 토큰 재발급, 로그아웃, 내 정보 조회 API를 구현했다.
- `User` Entity와 `UserRepository`를 추가했다.
- Access Token 발급/검증을 위한 `JwtTokenProvider`를 추가했다.
- Refresh Token 발급, 해시 저장, rotation, revoke를 위한 `RefreshTokenService`를 추가했다.
- Refresh Token은 HttpOnly Cookie로 전달한다.
- Refresh Token 원문은 DB에 저장하지 않고 해시만 저장한다.
- JWT 인증 필터 `JwtAuthenticationFilter`를 추가했다.
- Security 설정 `SecurityConfig`를 추가했다.
- refresh/logout 요청에 대해 Origin/Referer 검증을 수행하는 `OriginValidator`를 추가했다.
- 공통 에러 응답과 예외 핸들러를 추가했다.
- `./gradlew.bat compileJava` 검증에 성공했다.
- `./gradlew.bat bootJar` 검증에 성공했다.
- `./gradlew.bat test`는 Gradle/JUnit 런타임에서 기본 테스트 클래스를 찾지 못해 실패했다.
- 테스트 실패 내용은 `docs/test-result.md`, `docs/troubleshooting.md`, `prompt/step_report.md`에 기록했다.

---

# LEVEL-3

## 백엔드 Project CRUD 구현

- Auth 구현 다음 단계로 Project CRUD를 구현했다.
- MVP 정책에 따라 Project는 owner-only 접근을 기준으로 한다.
- `Project` Entity를 추가했다.
- `ProjectRepository`를 추가했다.
- `ProjectRequest`, `ProjectResponse` DTO를 추가했다.
- `ProjectService`를 추가했다.
- `ProjectController`를 추가했다.
- `GET /api/projects`는 현재 로그인 사용자의 프로젝트만 조회한다.
- `POST /api/projects`는 현재 로그인 사용자를 owner로 프로젝트를 생성한다.
- `PUT /api/projects/{id}`는 현재 사용자가 owner인 프로젝트만 수정한다.
- `DELETE /api/projects/{id}`는 현재 사용자가 owner인 프로젝트만 삭제한다.
- owner 검증은 `findByIdAndOwnerId` 기준으로 처리한다.
- 프로젝트가 없거나 owner가 다르면 `404 NOT_FOUND`로 응답한다.
- 공통 예외에 `NotFoundException` 처리를 추가했다.
- `./gradlew.bat compileJava` 검증에 성공했다.
- `./gradlew.bat bootJar` 검증에 성공했다.

---

# LEVEL-4

## 백엔드 Task 기본 CRUD 구현

- Project CRUD 다음 단계로 Task 기본 CRUD를 구현했다.
- 이번 step에서는 카드 목록 조회, 생성, 수정, 삭제까지만 구현했다.
- 카드 상태 이동과 `orderedTaskIds` 기반 position 재계산은 다음 step으로 분리했다.
- `TaskStatus` enum을 추가했다.
- `Task` Entity를 추가했다.
- `TaskRepository`를 추가했다.
- `TaskCreateRequest`, `TaskUpdateRequest`, `TaskResponse` DTO를 추가했다.
- `TaskService`를 추가했다.
- `TaskController`를 추가했다.
- `GET /api/projects/{projectId}/tasks`는 owner가 소유한 프로젝트의 카드만 조회한다.
- `POST /api/projects/{projectId}/tasks`는 owner가 소유한 프로젝트에만 카드를 생성한다.
- 카드 생성 시 status가 없으면 `TODO`를 기본값으로 사용한다.
- 카드 생성 시 position은 해당 프로젝트/상태의 기존 카드 개수로 지정한다.
- `PUT /api/tasks/{id}`는 현재 사용자가 owner인 프로젝트의 카드만 수정한다.
- `DELETE /api/tasks/{id}`는 현재 사용자가 owner인 프로젝트의 카드만 삭제한다.
- 프로젝트나 카드가 없거나 owner가 다르면 `404 NOT_FOUND`로 응답한다.
- `./gradlew.bat bootJar` 검증에 성공했다.

---

# LEVEL-5

## 백엔드 Task 이동 및 position 재계산 구현

- Task 기본 CRUD 다음 단계로 카드 상태 이동과 position 재계산을 구현했다.
- `TaskMoveRequest` DTO를 추가했다.
- `TaskReorderRequest` DTO를 추가했다.
- `PATCH /api/tasks/{id}/status`를 구현했다.
- `PATCH /api/projects/{projectId}/tasks/reorder`를 구현했다.
- `Task.move(status, position)` 메서드를 추가했다.
- `orderedTaskIds`가 전달되면 해당 순서대로 position을 `0, 1, 2...`로 재계산한다.
- 대상 컬럼 재정렬 시 해당 카드들의 status도 요청 status로 맞춘다.
- 프로젝트 단위 reorder API는 `TODO`, `DOING`, `DONE` 컬럼별 카드 ID 배열을 받아 전체 컬럼 position을 재계산한다.
- 중복된 카드 ID가 들어오면 `400 BAD_REQUEST`를 반환한다.
- owner가 아닌 프로젝트/카드 접근은 기존과 동일하게 `404 NOT_FOUND`로 처리한다.
- `./gradlew.bat bootJar` 검증에 성공했다.

---

# LEVEL-6

## 백엔드 WebSocket/STOMP 이벤트 발행 구현

- Task 이동/position 재계산 다음 단계로 WebSocket 이벤트 발행을 구현했다.
- 이번 step에서는 WebSocket 연결/구독 보안 검증은 제외하고, 서버 이벤트 발행까지만 구현했다.
- `WebSocketConfig`를 추가했다.
- STOMP endpoint는 `/ws`로 설정했다.
- simple broker prefix는 `/topic`으로 설정했다.
- application destination prefix는 `/app`으로 설정했다.
- `TaskEventType` enum을 추가했다.
- `TaskEvent` DTO를 추가했다.
- `TaskEventPublisher`를 추가했다.
- Task 생성 성공 시 `TASK_CREATED` 이벤트를 발행한다.
- Task 수정 성공 시 `TASK_UPDATED` 이벤트를 발행한다.
- Task 이동/reorder 성공 시 `TASK_MOVED` 이벤트를 발행한다.
- Task 삭제 성공 시 `TASK_DELETED` 이벤트를 발행한다.
- 이벤트 destination은 `/topic/projects/{projectId}/tasks`이다.
- `./gradlew.bat compileJava` 검증에 성공했다.
- `./gradlew.bat bootJar` 검증에 성공했다.
- 다음 step에서는 STOMP CONNECT JWT 검증과 SUBSCRIBE projectId owner 권한 검증을 구현해야 한다.

---

# LEVEL-7

## 백엔드 WebSocket 보안 구현

- WebSocket 이벤트 발행 다음 단계로 STOMP CONNECT/SUBSCRIBE 보안을 구현했다.
- `WebSocketAuthChannelInterceptor`를 추가했다.
- STOMP CONNECT에서 `Authorization: Bearer {accessToken}` 헤더를 검증한다.
- Access Token이 없거나 유효하지 않으면 WebSocket 연결을 거부한다.
- JWT 검증에 성공하면 `UserPrincipal`을 WebSocket 세션 Principal로 연결한다.
- STOMP SUBSCRIBE에서 destination을 확인한다.
- `/topic/projects/{projectId}/tasks` 구독 시 projectId를 추출한다.
- MVP 기준으로 `project.owner_id == currentUser.id`일 때만 구독을 허용한다.
- owner가 아닌 프로젝트를 구독하려고 하면 접근을 거부한다.
- `ProjectRepository.existsByIdAndOwnerId`를 추가했다.
- `WebSocketConfig`에 inbound channel interceptor를 등록했다.
- `./gradlew.bat bootJar` 검증에 성공했다.

---

# LEVEL-8

## Lombok 문서화 및 Entity 리팩터링

- Lombok 사용 기준을 문서에 추가했다.
- `docs/architecture.md`에 백엔드 반복 코드 제거 도구로 Lombok을 명시했다.
- `docs/db-design.md`에 Entity 구현 기준을 추가했다.
- `prompt/AGENTS.md`에 Entity는 Lombok, DTO는 record 우선 정책을 추가했다.
- DTO는 이미 Java record로 충분히 간결하므로 Lombok class로 바꾸지 않았다.
- `User` Entity에 `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 적용했다.
- `Project` Entity에 `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 적용했다.
- `Task` Entity에 `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 적용했다.
- 수동 getter와 protected 기본 생성자를 제거했다.
- Entity 상태 변경은 기존 명시적 메서드로 유지했다.
- `./gradlew.bat bootJar` 검증에 성공했다.

---

# LEVEL-9

## 백엔드 통합 점검 및 테스트 이슈 진단

- 프론트엔드 구현 전 백엔드 통합 점검을 진행했다.
- 문서의 API 경로와 실제 Controller mapping을 비교했다.
- Auth, Project, Task API 경로가 `docs/api-spec.md`와 대체로 일치함을 확인했다.
- Entity 필드와 `docs/db-design.md`의 주요 컬럼을 비교했다.
- Security 설정을 점검했다.
- WebSocket handshake endpoint `/ws`가 Security에서 막힐 수 있음을 확인했다.
- `/ws`는 HTTP handshake를 위해 `permitAll`로 열고, 실제 인증은 STOMP CONNECT에서 수행하도록 수정했다.
- `docs/architecture.md`, `docs/websocket-spec.md`에 handshake permitAll 정책을 반영했다.
- 사용되지 않는 `Task.updatePosition` 메서드를 제거했다.
- `prompt/additional_prompt.md`, `prompt/step_report.md`의 이전 기록에서 `updatePosition` 언급을 정리했다.
- `./gradlew.bat compileJava` 검증에 성공했다.
- `./gradlew.bat bootJar` 검증에 성공했다.
- `./gradlew.bat test --info`로 테스트 이슈를 재확인했다.
- 테스트 class 파일은 생성되고 `javap`로 조회되지만 Gradle Test Executor 런타임에서 `ClassNotFoundException`이 계속 발생했다.
- OpenJDK 21은 Gradle Java toolchain과 일치하므로 직접 원인으로 보이지 않는다.
- 테스트 이슈는 Spring Boot 4, Gradle 9, JUnit 6 조합 또는 테스트 런타임 classpath 문제로 보고 이번 step에서는 더 파고들지 않았다.

---

# LEVEL-10

## 프론트엔드 JavaScript Auth 스캐폴딩

- 백엔드 구현 이후 첫 프론트엔드 step으로 React JavaScript + Vite 앱 골격을 추가했다.
- 최초 초안은 TypeScript 기반이었으나, 사용자가 JavaScript 기반 React를 요청하여 TypeScript 설정을 제거하고 JavaScript/JSX 기반으로 전환했다.
- `frontend/package.json`을 추가했다.
- React, Vite, Tailwind CSS v4, React Router, Axios, lucide-react 의존성을 사용한다.
- `frontend/.env.example`에 `VITE_API_BASE_URL`, `VITE_WS_BASE_URL` 예시를 추가했다.
- Access Token은 `frontend/src/lib/tokenStore.js`의 메모리 상태로만 관리한다.
- Refresh Token은 백엔드 HttpOnly Cookie 정책을 전제로 `withCredentials: true` Axios 클라이언트를 구성했다.
- Axios interceptor에서 401 응답 시 `/api/auth/refresh`를 호출해 Access Token을 재발급하고 원 요청을 재시도한다.
- `AuthProvider`를 추가해 앱 초기화 시 refresh 기반 세션 복구를 수행한다.
- 로그인 화면과 회원가입 화면을 구현했다.
- 보호 라우트를 추가해 인증되지 않은 사용자는 `/auth/login`으로 이동시킨다.
- 아직 Project/Task API 연동은 하지 않았고, 다음 step에서 프로젝트 목록/생성/선택 흐름을 붙인다.
- 문서 기준의 조용한 SaaS UI, 6px radius, 라이트 테마 색상을 `frontend/src/styles.css`에 반영했다.
- `npm install` 성공, 취약점 0건을 확인했다.
- 루트 `.gitignore`에 `node_modules`, `.vite`, `dist` 패턴을 추가했다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-11

## 프론트엔드 확인 정책 및 문서 디렉터리 정리

- 사용자가 웹페이지 확인은 직접 수행하기로 했으므로 `prompt/AGENTS.md`에 관련 정책을 추가했다.
- 앞으로 `npm run dev`로 화면을 직접 확인해야 하는 시점에는 사용자에게 확인이 필요하다고 알린다.
- 사용자가 명시적으로 요청한 경우에만 개발 서버를 실행하거나 로컬 페이지 응답을 확인한다.
- 기존 `prompt/docs` 디렉터리 이름이 프로젝트 루트 `docs`와 혼동될 수 있어 `prompt/reference-docs`로 변경했다.
- `prompt/AGENTS.md`의 문서 참고 규칙에 `prompt/reference-docs`의 역할을 명시했다.
- 루트 `docs/requirements.md`, `docs/architecture.md`, `docs/deployment.md`, `docs/ai-usage.md`에 React JavaScript/JSX 기반 프론트엔드 기준을 보강했다.
- `prompt/reference-docs/ui-design-guide.md`의 프론트엔드 기술 기준도 React JavaScript + Vite로 맞췄다.
- 이전 step에서 실행했던 Vite dev server의 5173 포트 점유 프로세스를 종료했다.

---

# LEVEL-12

## 로컬 PostgreSQL 개발 설정 추가

- 로컬 개발환경에서 PostgreSQL로 백엔드를 실행할 수 있도록 `backend/src/main/resources/application-local.properties`를 추가했다.
- 해당 파일에는 로컬 DB URL, 사용자명, 비밀번호, JPA `ddl-auto=update` 설정이 들어간다.
- 민감정보가 포함되는 로컬 전용 파일이므로 루트 `.gitignore`에 `application-local.properties`를 추가했다.
- `git check-ignore`로 `application-local.properties`가 Git 추적에서 제외되는 것을 확인했다.
- PostgreSQL JDBC driver는 이미 `backend/build.gradle`에 `runtimeOnly 'org.postgresql:postgresql'`로 포함되어 있음을 확인했다.

---

# LEVEL-13

## 로컬 PostgreSQL 스키마를 taskflow로 변경

- 사용자가 `public` 스키마가 아니라 `taskflow` 스키마에 테이블을 만들고 싶다고 요청했다.
- ignored 파일인 `backend/src/main/resources/application-local.properties`의 datasource URL에 `currentSchema=taskflow`를 추가했다.
- Hibernate 기본 스키마도 `spring.jpa.properties.hibernate.default_schema=taskflow`로 지정했다.
- DB 이름은 그대로 `taskflow`이고, 테이블이 생성될 schema도 `taskflow`로 분리하는 방식이다.
- 실제 실행 전 pgAdmin에서 `taskflow` schema를 만들고 해당 사용자에게 권한을 부여해야 한다.

---

# LEVEL-14

## 프론트엔드 Project API 연동

- `prompt/AGENTS.md`, 루트 `docs/`, `prompt/reference-docs/`의 UI/산출물 기준을 확인한 뒤 프론트엔드 프로젝트 관리 흐름을 구현했다.
- 새 패키지는 추가하지 않고 기존 React state, Axios, lucide-react만 사용했다.
- `frontend/src/features/dashboard/projectApi.js`를 추가해 Project REST API 호출을 분리했다.
- `DashboardPage`에서 프로젝트 목록 조회, 생성, 수정, 삭제, 선택 상태를 관리한다.
- 프로젝트 생성/수정 폼에는 문서와 백엔드 DTO 기준에 맞춰 name 100자, description 500자 제한을 적용했다.
- 프로젝트 삭제 전 브라우저 confirm으로 확인하고, 삭제 후 선택 프로젝트를 남은 첫 프로젝트로 이동시킨다.
- 프로젝트 목록 loading, empty, error 상태와 retry 버튼을 추가했다.
- 카드 API 연동은 아직 하지 않았고, 선택된 프로젝트 기준으로 보드 헤더와 카드 추가 버튼 활성 상태만 정리했다.
- `npm install`을 실행해 누락된 `node_modules`를 복구했다. 취약점은 0건이었다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-15

## 프론트엔드 Task 목록 조회 및 생성 연동

- Project API 연동 다음 단계로 선택된 프로젝트의 카드 목록 조회와 카드 생성 흐름을 구현했다.
- 새 패키지는 추가하지 않고 기존 React state와 Axios API 모듈 패턴을 유지했다.
- `frontend/src/features/dashboard/taskApi.js`를 추가해 Task REST API 호출을 분리했다.
- 프로젝트 선택이 바뀌면 `GET /api/projects/{projectId}/tasks`로 카드 목록을 조회한다.
- 카드 목록은 `TODO`, `DOING`, `DONE` 컬럼별로 나누고 `position` 기준으로 정렬해 표시한다.
- 각 컬럼의 카드 추가 버튼을 누르면 해당 status로 생성 폼을 연다.
- 카드 생성 요청은 `POST /api/projects/{projectId}/tasks`를 사용하고, title 120자, description 1000자 제한을 적용했다.
- 카드 loading, empty, error 상태와 retry 버튼을 추가했다.
- 카드 수정, 삭제, 이동, WebSocket 실시간 반영은 아직 다음 step 범위로 남겨두었다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-16

## 프론트엔드 Task 수정 및 삭제 연동

- 카드 목록/생성 연동 다음 단계로 카드 수정과 삭제 흐름을 구현했다.
- `frontend/src/features/dashboard/taskApi.js`에 `PUT /api/tasks/{id}`, `DELETE /api/tasks/{id}` 호출을 추가했다.
- 카드마다 수정/삭제 아이콘 버튼을 제공한다.
- 카드 수정은 별도 모달 없이 해당 카드 자리에서 인라인 폼으로 처리한다.
- 수정 폼에는 제목 120자, 설명 1000자 제한을 적용했다.
- 삭제 전 브라우저 confirm으로 확인하고, 삭제 성공 시 화면 상태에서 즉시 제거한다.
- 수정 성공 시 해당 카드만 응답 데이터로 교체한다.
- 카드 이동, Drag & Drop, WebSocket 실시간 반영은 아직 다음 step 범위로 남겨두었다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-17

## 프론트엔드 Task 상태 이동 및 position 재계산 연동

- 카드 수정/삭제 다음 단계로 카드 상태 이동과 같은 컬럼 내 순서 변경 흐름을 구현했다.
- 새 패키지는 추가하지 않고 버튼 기반 이동 UI를 먼저 구현했다.
- `frontend/src/features/dashboard/taskApi.js`에 `PATCH /api/projects/{projectId}/tasks/reorder` 호출을 추가했다.
- 각 카드에 왼쪽/오른쪽/위/아래 이동 아이콘 버튼을 추가했다.
- 왼쪽/오른쪽 버튼은 이전/다음 컬럼의 마지막 위치로 카드를 이동한다.
- 위/아래 버튼은 같은 컬럼 내부에서 카드 위치를 한 칸씩 변경한다.
- 이동 시 프론트에서 `TODO`, `DOING`, `DONE` 컬럼별 카드 ID 배열을 계산해 서버에 전달한다.
- 서버 응답으로 받은 카드 목록을 화면 상태에 반영해 status와 position을 최신화한다.
- dnd-kit 기반 Drag & Drop과 WebSocket 실시간 반영은 아직 다음 step 범위로 남겨두었다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-18

## 프론트엔드 dnd-kit Drag & Drop 연동

- 문서 기준의 Drag & Drop 구현을 위해 dnd-kit 패키지를 설치했다.
- 설치 패키지는 `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`이다.
- 설치 후 취약점 0건을 확인했다.
- 카드 전체가 아니라 카드 헤더의 작은 drag handle로 드래그가 시작되도록 구현했다.
- 수정/삭제/이동 버튼과 드래그 이벤트가 충돌하지 않도록 drag handle에만 listener를 연결했다.
- 컬럼과 카드가 droppable target이 되도록 구성했다.
- 카드 위에 드롭하면 해당 카드 위치로 이동하고, 빈 컬럼 영역에 드롭하면 해당 컬럼 마지막 위치로 이동한다.
- 드롭 결과는 기존 `PATCH /api/projects/{projectId}/tasks/reorder` API에 컬럼별 카드 ID 배열로 전달한다.
- 드래그 중 카드와 드롭 대상 컬럼의 시각 상태를 CSS로 표시했다.
- `docs/screen-design.md`의 Drag & Drop 호출 API를 실제 구현 기준에 맞춰 `PATCH /api/projects/{projectId}/tasks/reorder`로 수정했다.
- WebSocket 실시간 반영은 아직 다음 step 범위로 남겨두었다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-19

## 프론트엔드 WebSocket/STOMP 실시간 이벤트 반영

- 문서 기준의 WebSocket/STOMP 실시간 반영을 구현하기 위해 `@stomp/stompjs` 패키지를 설치했다.
- 설치 후 취약점 0건을 확인했다.
- `frontend/src/features/dashboard/taskSocket.js`를 추가해 STOMP client 생성 로직을 분리했다.
- STOMP CONNECT 시 현재 Access Token을 `Authorization: Bearer {accessToken}` native header로 전달한다.
- 프로젝트 선택 시 `/topic/projects/{projectId}/tasks`를 구독한다.
- 프로젝트 변경 또는 화면 cleanup 시 기존 STOMP client를 deactivate한다.
- `TASK_CREATED`, `TASK_UPDATED`, `TASK_MOVED`는 task id 기준 upsert로 반영한다.
- `TASK_DELETED`는 taskId 기준으로 화면 상태에서 제거한다.
- 현재 선택 프로젝트와 다른 projectId 이벤트는 무시한다.
- 실시간 연결 상태를 보드 상단에 표시한다.
- 이벤트 JSON 처리 실패와 STOMP 오류는 사용자에게 짧은 상태 메시지로 표시한다.
- `npm run lint` 검증에 성공했다.
- `npm run build` 검증에 성공했다.

---

# LEVEL-20

## Render Docker 배포용 Backend Dockerfile 추가

- Render 선택지에 Java runtime이 보이지 않는 상황을 고려해 Docker 배포용 `backend/Dockerfile`을 추가했다.
- Dockerfile은 multi-stage build 구조로 작성했다.
- build stage는 `eclipse-temurin:21-jdk`를 사용한다.
- runtime stage는 `eclipse-temurin:21-jre`를 사용한다.
- Gradle wrapper 실행 권한을 부여하고 `./gradlew --no-daemon bootJar`로 jar를 생성한다.
- 현재 Gradle `test` 이슈가 남아 있으므로 Docker build에서는 `bootJar`만 수행한다.
- Render 설정은 Runtime `Docker`, Root Directory `backend`, Dockerfile Path `./Dockerfile` 기준이다.
- `docs/deployment.md`의 Render 백엔드 배포 절차를 Docker 기준으로 수정했다.
- `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.

---

# LEVEL-21

## 청사진 기반 대시보드 UI 개편

- 사용자가 `prompt/reference-docs/collaboration_tool_blueprint.png`의 기준으로 기능이 없더라도 UI 완성도를 높여달라고 요청했다.
- 기존 MVP 기능 로직은 유지하고 `DashboardPage`의 화면 구조와 스타일을 확장했다.
- 새 패키지는 추가하지 않았다.
- 좌측 아이콘 레일과 workspace 사이드바를 추가했다.
- 상단 검색/명령 입력 영역과 알림/도움말 아이콘, 사용자 아바타를 추가했다.
- 검색, 알림, 도움말, 초대, 필터, 보드 탭의 미구현 항목은 비활성 UI로 표시했다.
- 현재 프로젝트의 카드 데이터를 기준으로 진행률, TODO, DOING, DONE 지표 카드를 계산해 표시했다.
- 보드 영역은 청사진처럼 탭/툴바가 있는 패널 안에 배치했다.
- 우측 보조 패널에는 최근 카드, 협업 상태, 실시간 채널 상태를 표시했다.
- 협업 멤버/초대는 MVP 제외 범위이므로 mock 데이터 없이 현재 owner 1명과 초대 멤버 0명으로 표시하고 추후 확장 문구를 추가했다.
- 모바일에서는 프로젝트 영역, 상단 영역, 지표, 보드, 보조 패널이 세로로 쌓이도록 반응형 스타일을 적용했다.
- `docs/screen-design.md`에 청사진형 레이아웃 기준과 비활성 확장 UI 정책을 반영했다.
- `docs/test-result.md`, `docs/ai-usage.md`에 검증과 AI 활용 기록을 추가했다.
- 최초 `npm run lint`는 PowerShell 실행 정책 때문에 `npm.ps1`이 차단되어 실패했고, `npm.cmd run lint`로 재실행했다.
- JSX closing tag 불일치 1건을 수정했다.
- `npm.cmd run lint` 검증에 성공했다.
- `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-22

## Auth 이메일/비밀번호 유효성 강화

- 사용자가 백엔드와 프론트엔드 모두에서 회원가입, 로그인 입력 유효성 검사를 적용하고 싶다고 요청했다.
- 이메일은 `test@test.com` 같은 이메일 형식을 요구한다.
- 비밀번호는 8자 이상이며 영문 대소문자, 숫자, `!@#$%^&*`만 허용한다.
- 백엔드 `SignupRequest`, `LoginRequest` DTO에 Bean Validation을 추가했다.
- `GlobalExceptionHandler`가 validation 실패 시 첫 번째 검증 메시지를 응답하도록 수정했다.
- 프론트엔드에 `authValidation.js`를 추가해 인증 폼 검증 규칙을 공통화했다.
- `SignupPage`, `LoginPage`에서 제출 전 이메일/비밀번호 검증을 수행한다.
- password input에는 동일한 `pattern`과 `title`을 적용했다.
- `docs/requirements.md`, `docs/api-spec.md`, `docs/ai-usage.md`에 변경 정책을 반영했다.
- `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.
- `npm.cmd run lint` 검증에 성공했다.
- `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-23

## 프론트엔드 다크모드 구현

- 사용자가 UI 다크모드 구현을 요청했다.
- 전역 테마 상태 관리를 위해 `ThemeProvider`와 `ThemeContext`를 추가했다.
- 앱 진입점 `main.jsx`에서 `ThemeProvider`가 `AuthProvider`와 라우터를 감싸도록 구성했다.
- 저장된 테마가 없으면 OS 선호 테마를 초기값으로 사용한다.
- 선택한 테마는 UI preference로 `localStorage`에 저장한다.
- Access Token은 기존 정책대로 localStorage/sessionStorage에 저장하지 않는다.
- 로그인/회원가입 화면 우측 상단에 테마 전환 버튼을 추가했다.
- 대시보드 상단바에 테마 전환 버튼을 추가했다.
- CSS 변수에 라이트/다크 토큰을 추가했다.
- 기존 밝은 배경 하드코딩을 surface/primary/status 토큰 기반으로 치환했다.
- `docs/requirements.md`에서 다크모드를 기능 요구사항으로 추가하고 MVP 제외 범위에서 제거했다.
- `docs/ui-design-guide.md`, `docs/screen-design.md`, `docs/architecture.md`, `docs/test-result.md`, `docs/ai-usage.md`에 다크모드 구현 기준과 검증 기록을 반영했다.

---

# LEVEL-24

## README 작성 및 README 동기화 규칙 추가

- 사용자가 README 작성을 시작하고, 실제 서비스 관점의 새 구현/수정마다 README도 함께 맞춰 수정하는 규칙을 AGENTS에 추가해달라고 요청했다.
- 루트 `README.md`를 새로 작성했다.
- README에는 프로젝트 소개, 현재 사용 가능한 기능, UI만 있는 미구현 기능, 기술 스택, 폴더 구조, 환경변수, Supabase 스키마 SQL, 로컬 실행, 검증 명령, API 요약, 배포 방법, 문서 목록, 알려진 이슈, 로드맵을 포함했다.
- Supabase 테이블이 빈 상태였던 문제를 반복하지 않도록 초기 스키마 SQL을 README에 포함했다.
- Spring Boot 백엔드 구조상 현재 MVP에서는 RLS 없이 스키마를 생성하는 기준을 README에 명시했다.
- `prompt/AGENTS.md`의 문서 업데이트 정책에 실제 서비스 관점에서 기능, 실행 방법, 배포 방법, 환경변수, 알려진 이슈가 바뀌면 루트 `README.md`도 함께 업데이트한다는 규칙을 추가했다.
- `docs/ai-usage.md`에 README 작성 기록을 추가했다.

---

# LEVEL-25

## README 한국어 전환

- 사용자가 README를 한국어로 작성해달라고 요청했다.
- 루트 `README.md`의 기존 영문 내용을 한국어로 전환했다.
- 명령어, 경로, 환경변수, API path, SQL은 원문 형식을 유지했다.
- 섹션 구성은 프로젝트 소개, 주요 기능, 기술 스택, 프로젝트 구조, 환경변수, Supabase 스키마, 로컬 개발, 검증 방법, API 요약, 배포, 문서, 알려진 이슈, 향후 계획으로 유지했다.
- `docs/ai-usage.md`에 README 한국어 전환 기록을 추가했다.

---

# LEVEL-26

## 다음 구현 목록 문서화

- 사용자가 다음으로 구현할 것들을 리스트로 정리해서 `docs/`에 작성해달라고 요청했다.
- `docs/roadmap.md`를 추가했다.
- 현재 MVP 이후 구현 후보를 P0 운영/제출 완성도, P1 MVP 사용성 개선, P2 협업 기능 확장, P3 장기 고도화로 분리했다.
- 각 항목에 작업 목적, 주요 범위, 관련 문서를 함께 정리했다.
- 추천 구현 순서를 별도로 정리했다.
- 구현 시 어떤 문서를 업데이트해야 하는지 기준을 추가했다.
- README의 문서 목록과 향후 계획에 `docs/roadmap.md`를 반영했다.
- `docs/ai-usage.md`에 roadmap 작성 기록을 추가했다.

---

# LEVEL-27

## 수동 테스트 결과 일부 반영

- 사용자가 제안대로 MVP 검증 기록을 진행해보자고 요청했다.
- 사용자가 이미 확인한 Supabase 스키마 초기화, 회원가입 성공, 메인 페이지 진입 성공을 `docs/test-result.md`에 반영했다.
- 수동 테스트 시나리오 표에서 T-01 회원가입과 T-03 로그인/보드 진입을 성공으로 변경했다.
- 배포 환경 수동 확인 기록 섹션을 추가했다.
- 아직 확인하지 않은 프로젝트 CRUD, 카드 CRUD, Drag & Drop, WebSocket 2브라우저 동기화, 로그아웃, Refresh Token 복구, 다크모드 유지, 입력 유효성은 남은 수동 확인 항목으로 분리했다.
- README의 알려진 이슈를 “일부 수동 테스트 확인, 나머지 추가 필요” 기준으로 수정했다.
- `docs/roadmap.md`의 P0 항목도 현재 확인 상태에 맞게 조정했다.
- `docs/ai-usage.md`에 수동 테스트 일부 반영 기록을 추가했다.

---

# LEVEL-28

## UI 노출 기능 1차 구현

- 사용자가 MVP는 완료된 것으로 보고 P0를 건너뛰며 UI상에 있는 기능을 5번 항목까지 구현해달라고 요청했다.
- 상단 검색 입력을 카드 제목/설명 클라이언트 검색으로 연결했다.
- 보드 툴바의 필터 버튼 영역을 TODO/DOING/DONE 상태 필터 칩으로 전환했다.
- 검색어와 상태 필터를 조합해 표시 카드 목록을 계산하고, 필터 결과 개수와 필터 초기화 버튼을 표시했다.
- 검색 또는 필터 적용 중에는 숨겨진 카드의 position 충돌을 막기 위해 Drag & Drop을 비활성화했다.
- 카드 수정 UX를 보드 내부 인라인 편집에서 우측 카드 상세 패널 기반 편집으로 변경했다.
- 카드를 선택하면 우측 패널에서 상태, 제목, 설명, 카드 ID, 수정일을 확인할 수 있게 했다.
- 프로젝트/카드 삭제에서 `window.confirm`을 제거하고 앱 내부 확인 모달을 추가했다.
- 우측 패널에 선택 카드 상세, 보드 탐색 상태, 최근 카드, 협업 상태, 실시간 채널 상태를 표시하도록 개선했다.
- 최근 카드는 현재 검색/필터 결과 기준으로 표시하고 클릭 시 상세 패널에서 확인되게 연결했다.
- `docs/requirements.md`, `docs/screen-design.md`, `docs/ui-design-guide.md`, `docs/roadmap.md`, `README.md`, `docs/ai-usage.md`에 구현 내용을 반영했다.

---

# LEVEL-29

## 카드 이동 UI 정리 및 생성 중복 표시 수정

- 사용자가 카드 위치 변경은 Drag & Drop으로만 하고 화살표 이동 버튼을 제거해달라고 요청했다.
- 사용자가 TODO/DOING/DONE에서 카드 생성 시 화면에 가끔 두 개씩 표시되지만 새로고침하면 하나만 남는 문제를 확인해달라고 요청했다.
- 카드 이동용 왼쪽/오른쪽/위/아래 화살표 아이콘 import와 버튼 렌더링을 제거했다.
- 카드에는 `드래그해서 위치 변경` 힌트만 표시하고 기존 dnd-kit drag handle 기반 이동을 유지했다.
- 카드 이동 버튼 스타일을 제거하고 드래그 힌트 스타일을 추가했다.
- 중복 표시 원인은 StrictMode보다 REST 카드 생성 응답 반영과 WebSocket `TASK_CREATED` 이벤트 반영이 순서에 따라 겹치는 race 가능성이 높다고 판단했다.
- StrictMode는 유지했다.
- 카드 생성 응답 반영을 단순 append에서 taskId 기준 upsert로 변경해 WebSocket 이벤트가 먼저 도착해도 화면에 같은 카드가 중복 표시되지 않게 했다.
- `docs/requirements.md`, `docs/screen-design.md`, `docs/ui-design-guide.md`, `docs/test-result.md`, `docs/ai-usage.md`에 변경 내용을 반영했다.

### 후속 UI 조정

- 사용자가 드래그 중인 카드의 z-index를 더 높이고 싶다고 요청했다.
- `.task-card`에 `position: relative`를 추가하고, 드래그 중인 카드의 `z-index`를 1000으로 높였다.
- 드래그 중 카드가 떠 보이도록 가벼운 box-shadow를 추가했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-30

## 새로고침 로그아웃과 Task 조회 오류 점검

- 사용자가 새로고침할 때마다 로그아웃되고, 콘솔에 `/api/auth/refresh` 401과 `/api/projects/3/tasks` 500이 나온다고 보고했다.
- Refresh Token 복구 실패는 배포 환경에서 HttpOnly Cookie가 `/api/auth/refresh` 요청에 포함되지 않거나 `FRONTEND_ORIGIN` 검증에 실패할 때 발생할 수 있다고 판단했다.
- 프론트엔드 `refreshAccessToken()`을 공유 promise로 묶어 동시에 여러 refresh 요청이 발생하지 않게 했다.
- 기존 Axios interceptor도 `refreshAccessToken()` 공유 로직을 직접 사용하도록 단순화했다.
- Task 조회 500 가능성을 줄이기 위해 `TaskRepository`의 owner 관계 경로를 `Project_Owner_Id` 형태의 명시적 property traversal로 변경했다.
- `TaskService`의 repository 호출부를 변경된 메서드명에 맞게 수정했다.
- Render 배포 환경에서 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, 실제 Vercel 주소와 같은 `FRONTEND_ORIGIN`이 필요하다는 내용을 `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`에 반영했다.
- `docs/test-result.md`, `docs/ai-usage.md`에 검증 및 AI 활용 기록을 추가했다.
- `npm.cmd run lint`, `npm.cmd run build`, `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.

---

# LEVEL-31

## 로그인 간헐적 서버 오류 대응

- 사용자가 테스트를 위해 로그인할 때 “서버 오류가 발생했습니다.”가 자주 표시된다고 보고했다.
- 로그인 500은 사용자 조회, 비밀번호 검증, JWT 생성, Refresh Token 저장 중 처리되지 않은 예외가 발생한 상황이라고 판단했다.
- Render와 Supabase 조합에서는 유휴 상태에서 끊긴 PostgreSQL connection을 Hikari pool이 재사용하면서 간헐적인 DB 예외가 날 수 있다고 판단했다.
- `backend/src/main/resources/application.properties`에 Hikari pool 설정을 추가했다.
- `DB_POOL_MAX_SIZE`, `DB_POOL_MIN_IDLE`, `DB_CONNECTION_TIMEOUT_MS`, `DB_VALIDATION_TIMEOUT_MS`, `DB_IDLE_TIMEOUT_MS`, `DB_MAX_LIFETIME_MS`, `DB_KEEPALIVE_TIME_MS` 환경변수로 운영 설정을 조정할 수 있게 했다.
- `GlobalExceptionHandler`에 `DataAccessException` 핸들러를 추가해 DB 예외를 일반 500이 아니라 503 `DATABASE_UNAVAILABLE` 응답으로 분리했다.
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`에 DB pool 설정과 `JWT_SECRET` 최소 32바이트 기준을 추가했다.
- `docs/test-result.md`, `docs/ai-usage.md`에 검증 및 AI 활용 기록을 추가했다.
- `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-32

## 로컬 프론트와 Render 백엔드 Refresh 401 대응

- 사용자가 로컬 프론트에서 Render 백엔드를 연결한 뒤 새로고침마다 다시 로그인해야 하고 `/api/auth/refresh` 401이 발생한다고 보고했다.
- 원인은 로컬 Vite 프론트엔드 origin `http://localhost:5173`이 Render 백엔드의 단일 `FRONTEND_ORIGIN` 설정과 맞지 않거나, cross-site Cookie 설정이 `Secure=true`, `SameSite=None`이 아니어서 Refresh Token Cookie가 전송되지 않는 상황으로 판단했다.
- 백엔드에 `FrontendOriginProperties`를 추가해 `FRONTEND_ORIGIN`을 쉼표 구분 다중 origin으로 해석하도록 했다.
- REST CORS 설정, refresh/logout Origin 검증, WebSocket allowed origin이 같은 origin 목록을 사용하도록 변경했다.
- 로컬 Vite 프론트와 Render 백엔드 조합에서는 Render 환경변수에 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, `FRONTEND_ORIGIN=http://localhost:5173`을 등록해야 한다.
- 로컬과 Vercel을 함께 허용할 때는 `FRONTEND_ORIGIN=http://localhost:5173,https://your-vercel-app.vercel.app`처럼 쉼표로 나열한다.
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`에 변경 내용을 반영했다.

---

# LEVEL-33

## 카드/프로젝트 작업별 저장 상태 분리

- 사용자가 P0를 건너뛰고 메인페이지에 보이는 기능 구현을 이어가기로 했다.
- 다음 작업으로 P1-04 카드별 저장 상태 분리를 진행했다.
- 기존 `isSavingTask` 하나가 카드 생성, 수정, 삭제, 이동을 모두 막고 있어 작업 단위별 상태로 분리했다.
- 카드 생성은 `creatingTaskStatus`, 카드 수정은 `updatingTaskId`, 카드 삭제는 `deletingTaskId`, 카드 이동은 `movingTaskId`로 관리한다.
- 프로젝트 생성/수정은 `isSubmittingProject`, 프로젝트 삭제는 `deletingProjectId`로 관리한다.
- 카드 버튼과 상세 패널 버튼은 해당 카드의 작업 상태에 맞춰 disabled와 문구를 표시한다.
- 카드 이동 저장 중에는 중복 reorder 요청을 막기 위해 추가 이동을 잠근다.
- `docs/roadmap.md`에서 P1-04를 완료 처리했다.
- `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 검증 및 구현 기록을 추가했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-34

## 빈 상태와 오류 상태 세분화

- P1-05 빈 상태와 오류 상태 세분화 잔여 작업을 진행했다.
- 프로젝트가 하나도 없을 때 사이드바와 보드 영역에서 프로젝트 생성 CTA를 제공하도록 했다.
- 프로젝트가 있지만 선택되지 않은 상태에서는 왼쪽 프로젝트 선택을 안내하는 보드 안내 영역을 추가했다.
- 검색/필터 결과가 없을 때 보드 영역에 필터 초기화 CTA를 제공하도록 했다.
- 컬럼에 카드가 없고 필터가 적용되지 않은 상태에서는 해당 컬럼에서 바로 카드 추가를 시작할 수 있게 했다.
- WebSocket 연결 실패 상태에서는 REST API로 카드 목록을 다시 불러오는 버튼을 제공했다.
- `docs/roadmap.md`에서 P1-05를 완료 처리했다.
- `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 변경 기록을 추가했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-35

## project_members 모델 추가

- P2-01 `project_members` 모델 추가 작업을 진행했다.
- `ProjectMemberRole` enum을 추가하고 OWNER, EDITOR, VIEWER 권한을 정의했다.
- `ProjectMemberStatus` enum을 추가하고 PENDING, APPROVED, REJECTED 상태를 정의했다.
- `ProjectMember` Entity를 추가했다.
- `ProjectMember`는 Project, User에 대한 lazy `ManyToOne` 관계를 가진다.
- `project_id`, `user_id` 조합은 unique 제약으로 중복 멤버십을 막는다.
- `approve`, `reject`, `changeRole` 명시적 상태 변경 메서드를 추가했다.
- `ProjectMemberRepository`를 추가해 프로젝트별 멤버 목록, 프로젝트/사용자 멤버십 조회, 승인 멤버십 존재 여부 조회를 지원한다.
- 현재 REST API와 WebSocket 권한 검증은 기존 owner-only 기준을 유지한다.
- `docs/db-design.md`, `docs/architecture.md`, `docs/roadmap.md`, `README.md`에 `project_members` 모델과 Supabase SQL을 반영했다.
- `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 검증 및 구현 기록을 추가했다.
- `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.

---

# LEVEL-36

## 멤버 권한 정책 구현

- P2-02 멤버 권한 정책 구현을 진행했다.
- `ProjectAccessService`를 추가해 프로젝트 조회, 카드 작업, 프로젝트 관리 권한 검증을 공통화했다.
- 기존 owner-only 프로젝트 호환을 위해 `projects.owner_id == currentUser.id` fallback을 유지했다.
- 프로젝트 생성 시 `ProjectMemberRole.OWNER`, `ProjectMemberStatus.APPROVED` 멤버십을 함께 생성한다.
- 프로젝트 목록 조회는 owner 프로젝트와 승인된 project_members 프로젝트를 함께 반환한다.
- `ProjectResponse`에 `currentUserRole`을 추가했다.
- Project 수정/삭제는 OWNER만 가능하도록 했다.
- Task 조회는 OWNER/EDITOR/VIEWER 모두 가능하도록 했다.
- Task 생성/수정/삭제/이동/reorder는 OWNER/EDITOR만 가능하도록 했다.
- WebSocket SUBSCRIBE는 프로젝트 조회 권한이 있으면 허용하도록 했다.
- 프론트엔드는 `currentUserRole` 기준으로 프로젝트 설정 버튼과 카드 작업 버튼을 비활성화한다.
- `docs/requirements.md`, `docs/api-spec.md`, `docs/websocket-spec.md`, `docs/screen-design.md`, `docs/roadmap.md`에 권한 정책을 반영했다.
- `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 검증 및 구현 기록을 추가했다.
- `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-37

## 프로젝트 멤버 관리 구현

- P2-03 프로젝트 초대/인가 요청 작업을 진행했다.
- 현재 단계에서는 초대 메일 발송과 수락 화면 없이, OWNER가 이미 가입된 사용자를 이메일로 찾아 즉시 APPROVED 멤버로 추가하는 방식으로 구현했다.
- `ProjectMemberInviteRequest`, `ProjectMemberRoleRequest`, `ProjectMemberResponse` DTO를 추가했다.
- `ProjectMemberService`를 추가해 멤버 목록 조회, 멤버 추가, 권한 변경, 멤버 제거를 처리한다.
- `ProjectMemberController`를 추가하고 `/api/projects/{projectId}/members` 하위 API를 제공한다.
- 멤버 추가/권한 변경/제거는 OWNER만 가능하다.
- 초대 가능한 권한은 EDITOR, VIEWER로 제한했다.
- OWNER 멤버십은 이 화면에서 변경하거나 제거할 수 없게 했다.
- 프론트 `projectApi.js`에 멤버 API 호출 함수를 추가했다.
- 대시보드 상단 초대 버튼을 활성화하고, 우측 협업 상태 패널에 멤버 추가 폼, 멤버 목록, 권한 변경, 멤버 제거 UI를 연결했다.
- `docs/api-spec.md`, `docs/screen-design.md`, `docs/roadmap.md`, `README.md`에 구현 내용을 반영했다.
- `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 검증 및 구현 기록을 추가했다.
- `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-38

## 모달/사이드바 UX 정리

- 사용자가 요청한 UI 정리 작업을 진행했다.
- `motion` 패키지를 추가하고 Motion 기반 전환을 대시보드에 적용했다.
- 활성 아이콘 레일 탭을 다시 누르면 프로젝트 사이드바가 짧은 애니메이션으로 축소/확대되도록 했다.
- workspace 스크롤 위치가 내려가면 Project Overview 헤더가 짧은 애니메이션으로 사라지도록 했다.
- 프로젝트 없음 상태의 중앙 프로젝트 생성 카드를 제거해 사이드바 생성 CTA와 중복되지 않게 했다.
- 카드 상세/편집 UI를 우측 패널에서 모달로 옮겼다.
- 멤버 추가/관리 UI를 Project Overview의 멤버 버튼으로 여는 모달로 옮겼다.
- 카드 Drag & Drop 시작 범위를 카드 전체로 넓히고, 수정/삭제 버튼은 이벤트 전파를 막아 각 기능만 실행되게 했다.
- 우측 보조 패널은 보드 탐색, 최근 카드, 실시간 채널 상태만 유지하도록 정리했다.
- `README.md`, `docs/architecture.md`, `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-39

## 보드 집중 UX 정리

- 우측 보조 패널의 보드 탐색, 최근 카드, 실시간 채널 카드를 모두 제거했다.
- 사이드바 상단의 `새 프로젝트` 버튼을 제거하고, 프로젝트 섹션의 `+`와 빈 상태의 `프로젝트 만들기` CTA는 유지했다.
- 프로젝트가 없는 상태에서는 진행률/TODO/DOING/DONE 지표 카드와 칸반 보드를 렌더하지 않고 중앙 안내만 표시하도록 했다.
- 보드 카드 자체의 수정/삭제 아이콘을 제거했다.
- 보드 카드의 `카드 전체를 드래그해서 위치 변경` 안내 문구를 제거했다.
- dnd-kit `DragOverlay`를 추가해 컬럼 간 드래그 중인 카드가 컬럼 뒤에 가려지지 않도록 했다.
- 보드와 workspace scroll 영역의 가로 overflow를 숨겨 드래그 중 임시 좌우 스크롤이 생기지 않도록 했다.
- `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/additional_prompt.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-40

## 생성 모달과 sortable 드래그 프리뷰

- 프로젝트 생성/수정 폼을 사이드바 인라인 폼에서 모달로 이동했다.
- 카드 생성 폼을 컬럼 인라인 폼에서 모달로 이동했다.
- 모든 모달은 X 버튼뿐 아니라 바깥 영역 클릭으로도 닫히도록 했다.
- 입력 모달이 열리면 첫 번째 input에 focus가 가도록 했다.
- 각 컬럼의 카드 추가 버튼을 컬럼 헤더의 카드 개수 배지 오른쪽으로 이동했다.
- 상단 navbar의 로그아웃 버튼을 가장 오른쪽으로 옮겼다.
- Project Overview의 사용자 이름 표시를 제거했다.
- 카드 검색창을 보드 탭의 리포트 버튼 오른쪽으로 이동했다.
- TODO/DOING/DONE 필터 버튼은 케밥 메뉴 오버플로우 안으로 이동했다.
- Project Overview가 스크롤로 숨겨질 때 `height`와 `min-height`를 함께 줄여 빈 공간이 남지 않도록 했다.
- dnd-kit `useSortable`, `SortableContext`, `DragOverlay`를 적용해 드래그 중 원본 카드는 placeholder처럼 남고 overlay 카드만 독립적으로 움직이도록 했다.
- drag over 중 preview task list를 재계산해 드롭 예정 위치에 따라 주변 카드가 위/아래로 밀리도록 했다.
- `README.md`, `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/additional_prompt.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-41

## 프로젝트 헤더와 상태 신호 정리

- Project Overview 라벨을 Project Overview 헤더에서 보드 툴바 왼쪽으로 이동했다.
- 메인 헤더에는 프로젝트 이름을 유지하되 설명은 직접 노출하지 않도록 제거했다.
- 프로젝트 수정 버튼 왼쪽에 돋보기 아이콘의 프로젝트 자세히 보기 버튼을 추가했다.
- 프로젝트 자세히 보기 모달에는 프로젝트 이름, 설명, 현재 권한을 표시한다.
- `전체 카드 n개` 필터 요약 요소를 제거했다.
- `실시간 연결됨` 박스를 제거하고 프로젝트 이름과 권한 배지 사이에 초록/빨강 상태 dot을 표시했다.
- 실시간 상태 dot hover가 0.5초 유지되면 연결 상태 또는 오류 설명 tooltip이 표시되도록 했다.
- 각 컬럼의 카드 추가 버튼을 텍스트 없는 `+` 아이콘 버튼으로 변경했다.
- 관련 죽은 CSS를 정리했다.
- `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/additional_prompt.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-42

## Project Overview 위치와 상세 모달 wrapping 수정

- Project Overview 라벨을 보드 툴바 왼쪽이 아니라 상단 navbar 왼쪽으로 이동했다.
- 보드 툴바의 Project Overview 라벨은 제거했다.
- 프로젝트 자세히 보기 버튼 아이콘을 돋보기에서 정보 아이콘으로 변경했다.
- 프로젝트 상세 모달의 설명이 매우 길어도 오른쪽으로 넘치지 않도록 wrapping 스타일을 보강했다.
- `docs/screen-design.md`, `docs/test-result.md`, `prompt/additional_prompt.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-43

## 최신 사양 기준 문서 충돌 정리

- 사용자가 `docs/`와 `prompt/` 문서 중 충돌되는 내용을 최신 사양으로 고쳐달라고 요청했다.
- 현재 사양 기준은 OWNER/EDITOR/VIEWER 권한 정책, owner fallback 호환, 카드 상세 모달, 멤버 관리 모달, 우측 보조 패널 제거, 보드 집중 레이아웃이다.
- `docs/requirements.md`의 카드 상세 패널/우측 보조 패널 표현을 카드 상세 모달/보드 집중 레이아웃으로 수정했다.
- `docs/api-spec.md`의 owner-only MVP 접근 범위와 추후 협업 권한 표현을 현재 협업 권한 기준으로 수정했다.
- `docs/architecture.md`의 owner-only API 설명과 P2-02 후속 범위 표현을 현재 ProjectAccessService 권한 구조 기준으로 수정했다.
- `docs/db-design.md`의 `project_members` 미적용 설명을 현재 REST/WebSocket 권한 적용 상태와 권한표로 교체했다.
- `docs/ui-design-guide.md`의 카드 상세 우측 보조 패널 기준을 모달 기준으로 수정했다.
- `docs/roadmap.md`의 현재 서비스 가능 핵심, P1-03, P2-01, P2-04 설명을 최신 구현 상태에 맞게 수정했다.
- `docs/test-result.md`, `docs/ai-usage.md`에 이번 문서 정리 기록을 추가했다.
- 이번 작업은 문서 정리만 수행했고 코드 변경은 없다.

---

# LEVEL-44

## README Supabase SQL 최신 사양 점검

- 사용자가 `README.md`의 Supabase SQL이 최신 사양에 맞는지 확인하고 틀리면 고쳐달라고 요청했다.
- `User`, `Project`, `Task`, `ProjectMember` Entity와 Repository 조회 패턴을 README SQL과 대조했다.
- 테이블과 주요 컬럼, FK, role/status check constraint는 현재 코드와 맞는 상태였다.
- `users.email` unique 제약을 이름 있는 `uk_users_email` constraint로 명시해 DB 설계서와 맞췄다.
- 프로젝트 목록 조회 패턴에 맞춰 `projects(owner_id, created_at desc)` 인덱스로 보강했다.
- 사용자별 승인 멤버십 최신순 조회 패턴에 맞춰 `project_members(user_id, status, requested_at desc)` 인덱스로 보강했다.
- 프로젝트 멤버 목록 조회 패턴에 맞춰 `project_members(project_id, requested_at asc)` 인덱스를 추가했다.
- 같은 내용을 `docs/db-design.md`, `docs/test-result.md`, `docs/ai-usage.md`에도 반영했다.
- 이번 작업은 SQL/문서 정리만 수행했고 코드 변경은 없다.

---

# LEVEL-45

## 상태 신호 tooltip 오류 통합

- 사용자가 배포 환경 수동 확인 중 `데이터베이스 연결을 확인해주세요.` 문구가 자주 직접 노출되고, 프로젝트 생성 쪽에서도 같은 내용이 중복으로 보인다고 보고했다.
- 프로젝트/카드 작업 오류를 사이드바, 워크스페이스 alert, 프로젝트 모달 내부에 직접 표시하지 않도록 제거했다.
- 프로젝트명 오른쪽 상태 dot을 실시간 연결뿐 아니라 프로젝트/카드/멤버/WebSocket 상태를 함께 나타내는 앱 상태 신호로 확장했다.
- 프로젝트, 카드, 멤버, WebSocket 오류 중 하나라도 있으면 상태 dot이 빨간색으로 표시된다.
- 상태 dot hover tooltip은 오류 영역을 `프로젝트 작업 문제`, `카드 데이터 문제`, `멤버 관리 문제`, `실시간 연결 문제`로 구분해 표시한다.
- 오류 메시지에 `데이터베이스`가 포함되면 tooltip에 Render/Supabase 연결 상태와 DB pool 설정 확인이 필요하다는 설명을 표시한다.
- 빨간 상태 tooltip은 더 긴 설명을 담을 수 있도록 최대 너비와 줄바꿈 스타일을 보강했다.
- 사용자가 tooltip이 dot 위쪽에 나오고 다른 요소에 가려진다고 말해 tooltip 위치를 dot 아래쪽으로 바꿨고, z-index와 헤더 overflow를 조정했다.
- React Router `errorElement` 기반 전역 오류 화면을 추가했다.
- 전역 오류 화면에는 stack trace나 내부 오류 객체를 표시하지 않고 일반 안내, 상태 코드, 홈/새로고침 버튼만 제공한다.
- `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-46

## Supabase prepared statement 충돌 대응

- 사용자가 Render 로그의 SQLState `42P05`, `ERROR: prepared statement "S_9" already exists` 메시지를 공유했다.
- 원인은 Supabase pooler 또는 재사용 DB 연결과 PostgreSQL JDBC server-side prepared statement가 충돌하는 상황으로 판단했다.
- PostgreSQL JDBC는 반복 쿼리에 대해 `S_...` 이름의 server-side prepared statement를 만들 수 있는데, pooler 환경에서는 이미 존재하는 statement 이름을 다시 만들려고 하며 오류가 발생할 수 있다.
- `backend/src/main/resources/application.properties`에 `spring.datasource.hikari.data-source-properties.prepareThreshold=${DB_PREPARE_THRESHOLD:0}`를 추가했다.
- Render 환경변수에는 `DB_PREPARE_THRESHOLD=0`을 등록해야 한다.
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.

---

# LEVEL-47

## 프로젝트 생성/권한 의도 문서 일관화

- 사용자가 가입한 사용자는 언제든지 자기 프로젝트를 만들고 OWNER가 되며, 다른 가입 사용자를 EDITOR 또는 VIEWER 권한으로 접근시킬 수 있는 의도가 문서에 일관되게 반영되어 있는지 확인했다.
- README, 요구사항, API 명세, 아키텍처, DB 설계, 화면 설계, prompt 지침의 권한 설명은 같은 방향이었지만 `인증된 모든 사용자가 언제든지 자기 프로젝트를 생성할 수 있다`는 표현의 명시 수준이 문서별로 달랐다.
- README와 `docs/requirements.md`에 인증된 모든 사용자의 프로젝트 생성 가능, 생성자 OWNER 자동 부여를 명확히 적었다.
- `docs/api-spec.md`의 프로젝트 생성 API에 모든 인증 사용자가 호출 가능하고 생성자가 OWNER 멤버십을 가진다는 설명을 추가했다.
- `docs/architecture.md`, `docs/db-design.md`, `docs/screen-design.md`, `prompt/AGENTS.md`, `prompt/additional_prompt.md`의 협업 권한 설명과 기록 해석 기준도 같은 기준으로 정리했다.
- 이번 작업은 문서 정리만 수행했고 코드 변경은 없다.

---

# LEVEL-48

## 배포 환경 수동 테스트 완료 기록

- 사용자가 배포 환경에서 회원가입/로그인, 새로고침 후 로그인 유지, 프로젝트 생성/수정/삭제, 카드 생성/수정/삭제, Drag & Drop 이동/정렬, 브라우저 2개 WebSocket 동기화, OWNER/EDITOR/VIEWER 권한별 동작을 모두 수동 확인했다고 공유했다.
- `docs/test-result.md`의 수동 테스트 시나리오에서 프로젝트 CRUD, 카드 CRUD, Drag & Drop, WebSocket 동기화, Refresh Token 복구 관련 항목을 성공으로 갱신했다.
- `README.md`의 알려진 이슈와 `docs/test-result.md`의 배포 환경 수동 확인 기록에 2026-06-10 확인 항목을 추가했다.
- 이번 확인 범위에 포함되지 않은 중복 회원가입, 로그인 실패, 로그아웃, 다크모드, 입력 유효성 항목은 임의로 성공 처리하지 않고 남은 확인 항목으로 유지했다.
- `docs/roadmap.md`에서 P0-01과 P0-03을 완료 처리하고 다음 작업 순서를 갱신했다.
- `docs/ai-usage.md`, `prompt/step_report.md`에도 이번 수동 테스트 완료 기록을 추가했다.

---

# LEVEL-49

## 타임라인/리스트/리포트 탭 구현

- 사용자가 보드의 타임라인, 리스트, 리포트 탭을 실제 기능으로 구현하길 요청했다.
- 카드 도메인에 `startDate`, `dueDate`, `completedDate`를 추가했다.
- 백엔드는 `tasks.start_date`, `tasks.due_date`, `tasks.completed_date` DATE 컬럼과 create/update/response DTO를 연결했다.
- 시작일은 마감일 또는 완료일보다 늦을 수 없도록 검증한다.
- 카드가 DONE으로 이동될 때 완료일이 비어 있으면 서버가 현재 날짜를 자동 입력하고, DONE이 아닌 상태로 이동되면 완료일을 비운다.
- 프론트엔드 카드 생성/수정/상세 모달에 시작일, 마감일, 완료일 입력과 표시를 추가했다.
- 타임라인 탭은 참고 이미지처럼 카드 행과 기간 막대를 표시하며 7일/30일 범위를 전환한다.
- 리스트 탭은 공통 검색/상태 필터에 날짜 필터와 정렬을 더해 표 형태로 카드를 보여준다.
- 리포트 탭은 완료율, 지연 카드, 7일 내 마감, 일정 입력률, 상태별 분포를 보여준다.
- README, 배포 문서, 요구사항, API 명세, DB 설계, 화면 설계, 로드맵, 테스트 기록을 최신 사양으로 갱신했다.
- 기존 Supabase 운영 DB에는 `tasks` 일정 컬럼 추가 ALTER SQL을 적용해야 한다.
- `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-50

## 대시보드 권한/필터 UX 정리

- 사용자가 로그아웃 버튼을 상단 독립 버튼이 아니라 프로필 클릭 시 나오는 오버플로우 메뉴에 넣고 싶다고 요청했다.
- 상단 아바타를 버튼으로 바꾸고, 클릭 시 사용자 정보와 로그아웃 버튼이 있는 프로필 메뉴가 열리게 했다.
- 프로젝트 수정/삭제/멤버 관리 버튼은 OWNER에게만 렌더링하고, EDITOR/VIEWER에게는 버튼 자체를 표시하지 않는다.
- 칸반 컬럼의 카드 추가 버튼은 OWNER/EDITOR에게만 렌더링하고, VIEWER에게는 버튼 자체를 표시하지 않는다.
- 기존 케밥 메뉴 상태 필터는 보드/리포트 탭에서 제거하고, 타임라인/리스트 탭에서만 표시한다.
- 필터 버튼 아이콘은 케밥이 아니라 현재 설치된 `lucide-react`가 지원하는 `Filter` 아이콘을 사용한다.
- 필터 결과가 없을 때 큰 안내 패널 대신 간단한 toast 메시지를 표시한다.
- 카드 생성 모달을 열 때 시작일 기본값을 현재 날짜로 채운다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.
- 최초 build는 `Funnel` 아이콘 export가 없어 실패했고, 지원되는 `Filter` 아이콘으로 교체해 해결했다.

---

# LEVEL-51

## 검색/타임라인 UI 미세 조정

- 사용자가 검색창에 X 버튼이 두 개 표시되고, 검색 결과 없음 문구 위치와 결과 수 문구, 칸반 카드 내부 상태 배지, 30일 타임라인 먼 날짜 영역의 hover/click 문제를 수정해달라고 요청했다.
- 검색 input type을 `search`에서 `text`로 바꿔 브라우저 기본 clear 버튼을 없애고 커스텀 X 버튼 하나만 남겼다.
- 검색 결과 상태 문구를 검색 input 오른쪽에 표시한다. 결과가 있으면 `n개의 카드를 발견했습니다.`, 없으면 `검색 결과가 없습니다.`를 보여준다.
- 칸반 보드의 카드 내부 TODO/DOING/DONE 상태 배지를 제거했다. 컬럼 자체가 상태를 시각적으로 구분하기 때문이다.
- 타임라인 row를 `display: contents` 버튼에서 실제 grid 버튼 구조로 바꿔 30일 가로 스크롤 끝까지 hover와 click이 동일하게 동작하게 했다.

## 카드 일정/사이드바/타임라인 후속 정리

- 카드 생성 모달에서는 완료일 input을 제거한다. 완료일은 TODO/DOING 카드가 DONE으로 이동될 때 서버가 현재 날짜로 자동 입력하고, 정정은 카드 수정 모달에서만 가능하게 한다.
- 검색어가 비어 있으면 `n개의 카드를 발견했습니다.` 문구를 표시하지 않는다. 검색 결과 문구는 검색 input 오른쪽에 간격을 두고 표시한다.
- 타임라인/리스트/리포트 탭 헤딩은 각각 `타임라인`, `리스트`, `리포트`로 간결하게 표시한다.
- 프로필 메뉴와 필터 오버플로우 메뉴는 포커스가 메뉴 밖으로 이동하면 언마운트한다.
- 카드 제목이 비어 있을 때의 생성/수정 검증 메시지는 입력 필드 아래의 테마형 오버플로우 메시지로 표시한다.
- 카드와 카드 상세 화면에는 내부 ID(`#숫자`)를 노출하지 않는다.
- 사이드바 프로젝트 목록에서는 설명을 제거하고 프로젝트명과 현재 사용자의 권한 이니셜 O/E/V를 표시한다. 향후 확인하지 못한 변경 사항 수를 붉은 원형 배지로 표시할 수 있게 상태와 UI를 마련한다.
- WebSocket으로 수신한 다른 변경 사항은 카드 우측 상단의 붉은 느낌표로 표시하고, 카드를 열면 확인한 것으로 처리한다.
- 보드 탭에서 마감일이 지난 미완료 카드는 위험 색상과 좌측 강조선으로 더 눈에 띄게 표시한다.
- 타임라인은 계획 구간과 지연 구간을 분리해 막대를 렌더링한다. 카드 상세는 행 전체가 아니라 실제 막대 영역을 클릭했을 때만 열린다.
- 30일 타임라인은 사이드바가 펼쳐져도 깨지지 않도록 날짜 수 기반 최소 grid 폭을 유지하고 가로 스크롤로 탐색한다.

## WebSocket unread count 동기화 수정

- 사용자가 OWNER가 카드를 추가해도 VIEWER 화면에 실시간 반영되지 않고, OWNER 본인의 변경도 미확인 변경으로 표시되며, 사이드바 count가 2로 증가한다고 보고했다.
- 프론트엔드는 선택된 프로젝트 하나만 구독하지 않고, 현재 접근 가능한 프로젝트 목록의 `/topic/projects/{projectId}/tasks`를 모두 구독한다.
- 현재 선택된 프로젝트의 이벤트는 카드 목록에 즉시 반영하고, 선택되지 않은 프로젝트의 이벤트는 사이드바 unread count에만 반영한다.
- 서버 `TaskEvent`에는 변경 발생 사용자 ID인 `actorUserId`를 포함한다.
- 클라이언트는 `actorUserId`가 현재 사용자 ID와 같으면 unread count에 포함하지 않는다.
- unread count는 단순 증가 숫자가 아니라 프로젝트별 미확인 taskId 배열 길이로 계산해 같은 카드 이벤트가 중복 수신되어도 1개로 유지한다.

## 일회성 비밀번호 기반 초대 수락

- 사용자가 프로젝트 멤버 초대를 Bell 알림에서 수락/거절하고, 수락 시 일회성 비밀번호를 입력해 프로젝트 접근을 승인받는 흐름을 요청했다.
- 정책은 프로젝트 공용 비밀번호가 아니라 초대마다 OWNER가 설정하는 일회성 비밀번호 방식을 선택했다.
- OWNER의 멤버 초대는 즉시 `APPROVED`가 아니라 `PENDING` 멤버십을 생성한다.
- `project_members.invite_password_hash` 컬럼에 초대 비밀번호 해시를 저장한다.
- 초대받은 사용자는 `GET /api/member-invitations`로 PENDING 초대를 조회하고, `POST /api/member-invitations/{memberId}/accept` 또는 `/reject`로 수락/거절한다.
- 수락 시 입력한 비밀번호가 해시와 일치해야 `APPROVED`로 전환되고 프로젝트 목록에 표시된다.
- 프론트엔드 상단 Bell 버튼은 초대함 메뉴로 동작하며, 초대 수와 수락/거절 액션을 제공한다.

## 미확인 변경/초대 실시간 알림 수정

- 사용자가 프로젝트를 활성화하기만 해도 미확인 변경 알림이 사라지고, 초대 알림은 리프레시해야 보인다고 보고했다.
- 프로젝트 선택 시 `unseenTaskIdsByProject[projectId]`를 비우던 동작을 제거했다.
- 미확인 변경은 해당 카드를 클릭해 상세를 열 때만 확인 처리한다.
- 초대 생성/수락/거절 이벤트는 `/topic/users/{userId}/invitations` 개인 topic으로 발행한다.
- WebSocket SUBSCRIBE 권한 검증은 invitation topic에서 destination userId와 인증 사용자 id가 같을 때만 허용한다.
- 프론트엔드는 본인 invitation topic을 구독하고 이벤트 수신 시 `GET /api/member-invitations`를 재호출해 Bell 초대함을 갱신한다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-52

## WebSocket 재연결과 제출 문서 보강

- 추천 구현 순서에 따라 P0 항목인 WebSocket 재연결 보강, Supabase 초기화 절차 보강, README 포트폴리오 보강을 진행했다.
- STOMP client는 최초 연결과 자동 재연결 직전에 메모리 Access Token을 확인하고, 없으면 HttpOnly Cookie 기반 `/api/auth/refresh`로 새 Access Token을 복구한 뒤 CONNECT header를 구성한다.
- STOMP 연결 성공 시 프로젝트 목록, 현재 선택 프로젝트의 카드 목록, Bell 초대함을 다시 조회해 연결이 끊긴 동안 놓친 상태 차이를 줄인다.
- README에 배포 주소/화면 캡처 기입 위치, 권장 시연 흐름, 핵심 설명 포인트를 추가했다.
- Supabase 문서는 새 DB 초기화 SQL과 기존 운영 DB 보강 SQL을 분리하고, 운영 DB 보강 SQL에는 일정 컬럼, 초대 비밀번호 컬럼, 조회 인덱스를 포함했다.
- `docs/websocket-spec.md`, `docs/architecture.md`, `docs/deployment.md`, `docs/db-design.md`, `docs/roadmap.md`, `docs/test-result.md`, `docs/ai-usage.md`를 최신 기준으로 갱신했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-53

## 문서/채팅/활동 로그 구현

- 사용자가 추천 구현 순서 네 가지를 이어서 진행해달라고 요청했다. 범위는 문서 탭, 채팅/메시지, 카드 연결, 활동 로그로 정했다.
- 백엔드에 `project_documents`, `project_messages`, `activity_logs` 도메인을 추가했다.
- 문서는 프로젝트별 조회, 생성, 수정, 삭제를 지원하며 제목, 본문, 고정 여부, 선택 카드 연결을 저장한다.
- 메시지는 프로젝트별 조회, 생성, 삭제를 지원하며 메시지마다 선택 카드 연결을 저장한다.
- 메시지 생성/삭제 이벤트는 `/topic/projects/{projectId}/messages`로 발행하고, WebSocket SUBSCRIBE 권한 검증에 message topic을 추가했다.
- 활동 로그는 카드 생성/수정/삭제/이동, 문서 생성/수정/삭제, 메시지 생성/삭제를 기록한다.
- 프론트엔드 사이드바에 문서, 메시지, 연결, 설정 탭을 연결하고 보드 외 탭에서도 선택 프로젝트 기준 기능 패널을 표시한다.
- 문서 탭은 문서 검색, 고정 문서 표시, 카드 연결, 작성/수정/삭제, VIEWER 읽기 전용 처리를 제공한다.
- 메시지 탭은 메시지 작성, 카드 연결, 삭제, 실시간 수신, 다른 프로젝트 메시지 unread 배지를 제공한다.
- 최근 활동 피드는 현재 프로젝트의 최근 활동을 REST로 조회해 표시한다.
- README, 요구사항, API 명세, WebSocket 명세, DB 설계, 화면 설계, 배포, 아키텍처, 로드맵, 테스트 기록, AI 사용 기록을 구현 기준에 맞춰 갱신했다.
- 기존 운영 DB에는 `project_documents`, `project_messages`, `activity_logs` 테이블과 인덱스 생성 SQL을 적용해야 한다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.

---

# LEVEL-54

## 사이드바 탭 전환 UX 수정

- 사용자가 문서, 메시지 등 사이드바 탭도 Project Overview 탭처럼 현재 활성 아이콘을 다시 누르면 사이드바가 접히도록 요청했다.
- 좌측 아이콘 레일의 활성 탭 재클릭 동작을 보드 탭 전용에서 모든 탭 공통으로 확장했다.
- 다른 탭 아이콘을 누르면 해당 탭으로 전환하면서 프로젝트 사이드바를 펼친다.
- 상단 bar는 유지하고, 보드 외 탭에서는 Project Overview 헤더와 지표/보드 영역을 숨긴다.
- 문서, 메시지, 연결, 설정 탭은 상단 bar 아래 메인 영역에서 각 탭 전용 페이지로 표시된다.
- `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/additional_prompt.md`, `prompt/step_report.md`에 변경 내용을 반영했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다. Vite build는 chunk size 500 kB 초과 경고를 표시했지만 빌드는 완료됐다.
 
# LEVEL-55

## Document Tab Sidebar And Modal UX

- 사용자가 각 탭마다 확장 sidebar 구성을 다르게 하고 싶다고 요청했다.
- 문서 탭의 확장 sidebar는 프로젝트 선택기와 선택 프로젝트 기준 디렉토리/문서 트리로 구성하기로 했다.
- 문서/디렉토리 생성과 수정은 본문 인라인 폼 대신 모달에서 처리하도록 결정했다.
- 기존 백엔드의 `ProjectDocumentType`, `parentId`, `sortOrder` 지원을 재사용하고, 프론트의 `DashboardPage.jsx`에서 트리 탐색과 모달 UI를 연결했다.
- OWNER/EDITOR는 루트 또는 폴더 하위에 디렉토리/문서를 생성할 수 있고, VIEWER는 조회만 가능하게 기존 권한 흐름을 유지했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-56

## Supabase 전체 초기화 SQL 최신화

- README의 초기화 SQL이 최신 문서 트리 엔티티와 맞지 않는 문제를 수정했다.
- 초기화 시 `activity_logs`, `project_messages`, `project_documents`를 포함한 전체 종속 테이블을 먼저 삭제하도록 정리했다.
- `project_documents`에 `parent_id`, `type`, `sort_order`와 트리 제약조건 및 조회 인덱스를 반영했다.
- 디렉토리는 본문이 없을 수 있으므로 `content`를 nullable로 변경하고 FOLDER/DOCUMENT별 content 제약조건을 추가했다.
- 기존 운영 DB 보강 SQL과 `docs/db-design.md`, `docs/deployment.md`도 같은 구조로 맞췄다.

---

# LEVEL-57

## 문서 사이드바 공통화와 트리 액션 메뉴

- 문서 탭 확장 사이드바 폭을 다른 탭과 같은 공통 폭으로 통일했다.
- `PROJECT TREE` 우측 케밥 메뉴에서 프로젝트 루트 디렉토리/문서를 생성하도록 변경했다.
- 각 디렉토리/문서 행의 우측 케밥 메뉴에서 하위 생성, 수정, 삭제를 수행하도록 액션을 통합했다.
- 문서 메인 영역은 실제 문서를 선택했을 때만 렌더링하고, 미선택 또는 디렉토리 선택 상태에서는 비워둔다.
- 문서 리더의 수정/삭제 버튼과 사이드바 상단의 별도 생성 버튼, 트리 항목 수 표시는 제거했다.
- 루트 메뉴에서 생성한 모달은 `프로젝트 루트`를 기본 상위 디렉토리로 사용한다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-58

## 워크스페이스 탭 React Router 분리

- 사이드바의 보드, 문서, 메시지, 연결, 설정 탭을 각각 독립 URL로 연결했다.
- `/`는 `/board`로 redirect하고 각 탭은 `/board`, `/documents`, `/messages`, `/links`, `/settings`를 사용한다.
- `DashboardPage.jsx`에 모여 있던 탭별 본문 JSX를 `features/dashboard/pages`의 route page 컴포넌트로 분리했다.
- `DashboardPage`는 공통 shell, 프로젝트/실시간 상태, modal, 데이터 action을 담당하고 route page에는 `Outlet` context로 필요한 계약을 제공한다.
- 활성 탭과 제목은 별도 local state가 아니라 현재 URL에서 계산한다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-59

## 최근 활동 독립 탭과 사이드바 탭 표현 통일

- 아이콘 레일 순서를 대시보드, 문서, 메시지, 형상 관리, 최근 활동, 설정으로 변경했다.
- 모든 탭 main 하단에 표시되던 최근 활동 피드를 제거했다.
- 최근 활동을 `/activities` route와 `ActivitiesPage`로 분리했다.
- 최근 활동 확장 사이드바에서 프로젝트를 선택해 해당 프로젝트의 활동을 조회한다.
- 연결 탭은 형상 관리로 변경하고 `/version-control` route를 사용한다.
- 모든 확장 사이드바 상단에 현재 탭 아이콘, 영문 분류, 한글 화면명을 공통 형식으로 표시한다.
- 대시보드 상단의 `PROJECT OVERVIEW` 문구를 `대시보드`로 변경했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-60

## 전역 설정 화면과 프로젝트 선택 단일화

- 프로젝트 선택 input은 대시보드 sidebar에만 남기고 다른 프로젝트 탭은 대시보드에서 선택한 프로젝트를 공유한다.
- 프로필 오버플로우 메뉴에 전역 `설정` 진입점을 추가했다.
- `/account-settings/general`, `/account-settings/profile` route와 축소되지 않는 고정 sidebar 레이아웃을 추가했다.
- 일반 탭에는 전역 테마 전환을 이동했고 회원정보 탭은 조회 UI와 후속 기능 안내만 제공한다.
- 로그인/회원가입 화면과 대시보드 topbar의 테마 버튼을 제거했다.
- Bell 메뉴를 통합 알림 UI로 변경하고 프로젝트 초대를 하위 섹션으로 구분했다.
- Bell 메뉴의 수동 새로고침 버튼을 제거하고 기존 초기 조회/WebSocket 갱신 흐름을 유지했다.
- GitHub 저장소 문서를 문서 탭에서 조회하는 기능, 회원정보 수정/삭제, 통합 알림 확장을 roadmap에 추가했다.

---

# LEVEL-61

## 문서 검색과 프로젝트 협업 UI 개편

- 문서 트리의 항목별 케밥 버튼은 hover/focus 때만 표시하고 루트 생성 케밥은 항상 표시한다.
- 문서 검색어가 있으면 디렉토리 트리 대신 일치 문서만 평면 목록으로 출력하고 스크롤을 지원한다.
- Bell 메뉴에서 프로젝트 초대 전용 문구를 제거하고 향후 메시지/문서 등 통합 알림을 위한 일반 빈 상태를 사용한다.
- 대시보드 대형 지표 카드를 제거하고 프로젝트 이름 아래 작은 지표 카드로 이동했다.
- 멤버 관리 modal을 초대 영역과 현재 멤버 목록 영역으로 분할하고 OWNER와 멤버 수를 오른쪽 목록에 배치했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-62

## 문서 인라인 편집과 탭별 스크롤 복원

- 문서 조회 metadata를 label과 함께 우측 상단에 배치하고 불필요한 wrapper를 제거했다.
- 문서 검색창에 X 초기화 버튼을 추가했다.
- 문서/디렉토리 생성·수정 modal을 제거하고 문서 리더 형태의 main 인라인 편집기로 변경했다.
- 디렉토리 생성·수정에서는 유형 input을 제거했다.
- modal backdrop은 pointer down/up이 모두 외부일 때만 닫히도록 수정했다.
- 모든 textarea의 사용자 resize handle을 제거했다.
- 탭별 main 스크롤 위치를 저장·복원하고 대시보드 overview 숨김 상태를 scrollTop과 동기화했다.
- 상단 탭 제목을 `<탭 이름> / <프로젝트 이름>` 형식으로 변경했다.

---

# LEVEL-63

## 프로젝트 멤버 1:1 메시지 고도화

- 메시지 탭의 확장 sidebar를 현재 프로젝트의 승인 멤버 목록으로 변경했다.
- 본인을 제외한 멤버를 선택하면 해당 프로젝트에서 두 사용자가 주고받은 메시지만 조회한다.
- `project_messages`에 `recipient_id`를 추가하고 카드 연결 필드를 메시지 계약에서 제거했다.
- 메시지 이벤트는 `/topic/users/{userId}/messages` 개인 topic으로 작성자와 수신자에게 발행한다.
- 개인 message topic은 destination userId가 인증 사용자와 같은 경우에만 구독할 수 있다.
- main의 `Messages / 프로젝트 메시지` 제목을 제거하고 선택 상대, 대화 목록, 작성 바만 표시한다.
- 상대 메시지는 왼쪽, 내 메시지는 오른쪽에 서로 다른 배경색으로 표시한다.
- 작성 바는 첨부 `+` 버튼, 위쪽으로 증가하는 textarea, 고정 크기 전송 버튼으로 구성한다.
- 첨부 버튼은 이미지/파일 선택 modal을 열며 실제 업로드는 roadmap 후속 기능으로 기록했다.
- 기존 공개 메시지는 수신자를 알 수 없으므로 `recipient_id`가 없는 레거시 데이터로 남고 새 1:1 조회에서 제외한다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-64

## 통합 Bell 프로젝트 초대 알림 복원

- 통합 알림 메뉴가 고정 빈 상태만 표시해 기존 초대 상태와 WebSocket 갱신 결과가 화면에 나오지 않는 문제를 수정했다.
- Bell 버튼에 대기 중 프로젝트 초대 개수 badge를 표시한다.
- 메뉴 안에 `프로젝트 초대` 유형 섹션을 추가하고 프로젝트명, 권한, 일회성 비밀번호 입력, 수락/거절 동작을 제공한다.
- 초대 생성 WebSocket 이벤트 수신 시 기존처럼 초대 목록을 재조회한다.
- Bell 메뉴를 열 때도 `GET /api/member-invitations`를 호출해 이벤트 누락 가능성을 보완한다.
- 통합 알림 구조는 유지하며 메시지, 문서, 카드, 댓글, 멘션 알림은 후속 확장한다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

# LEVEL-65

## 실시간 멤버십, 문서 알림, 메시지 입력 고도화

- 초대 수락/거절, 멤버 제거, 프로젝트 삭제를 사용자별 멤버십 WebSocket topic으로 동기화한다.
- 멤버십과 초대 이벤트는 DB commit 이후 발행한다.
- 거절된 초대는 OWNER의 현재 멤버 목록에서 즉시 제거한다.
- 문서/디렉토리 변경을 프로젝트 document topic으로 실시간 반영한다.
- 문서 탭 붉은 점은 탭 진입 시 제거하고 트리 항목 붉은 점은 해당 항목 확인 전까지 유지한다.
- 닫힌 디렉토리 하위 변경은 디렉토리에 집계하고 펼친 뒤 실제 자식 항목에 표시한다.
- 디렉토리 생성/수정은 modal, 문서 생성/수정은 main 인라인 편집기를 사용한다.
- 메시지는 프로젝트별 최근 선택 상대를 복원한다.
- Enter와 Shift+Enter는 개행, Ctrl+Enter는 전송으로 처리한다.
- 최근 활동은 카드/문서 생성·수정만 표시하고 메시지는 제외한다.

---

# LEVEL-66

## 복수 초대와 멤버 제거 실시간 동기화 보강

- 멤버십 이벤트에 변경 대상 memberId와 최신 member 응답을 포함한다.
- 수락/권한 변경은 해당 멤버만 즉시 교체하고 거절/제거는 해당 멤버만 즉시 삭제한다.
- 이벤트보다 먼저 시작된 멤버 목록 요청은 request ID로 무효화해 오래된 PENDING 응답의 덮어쓰기를 막는다.
- 제거된 사용자가 프로젝트를 보고 있으면 대시보드, 문서, 메시지, 활동 상태와 미확인 상태를 즉시 초기화한다.
- 선택하지 않은 프로젝트의 접근 철회는 현재 작업 화면을 비우지 않고 프로젝트 목록과 해당 알림 상태만 제거한다.

---

# LEVEL-67

## 승인 멤버 포함 프로젝트 삭제 안정화

- 프로젝트 삭제는 DB FK cascade에만 의존하지 않는다.
- activity_logs, project_messages, project_documents, tasks, project_members, projects 순서로 명시적으로 삭제한다.
- 데이터 무결성 오류는 DB 연결 장애 503이 아니라 409 DATA_CONFLICT로 구분한다.
- 실시간 연결 상태 신호는 일반 API 오류와 분리하고 socket 연결 상태와 socket 오류만 반영한다.

---

# LEVEL-68

## S3 메시지 이미지 업로드와 다운로드

- S3 버킷은 비공개로 유지하고 Presigned PUT/GET URL을 사용한다.
- AWS 자격 증명은 Render와 로컬 백엔드 환경에만 둔다.
- 이미지 업로드 URL 발급 전에 프로젝트 권한, 대화 상대, MIME, 크기를 검증한다.
- 업로드 완료 후 S3 HeadObject로 객체 prefix, 실제 MIME, 크기를 재검증한다.
- DB에는 만료 URL 대신 객체 키, 파일명, MIME, 크기를 저장한다.
- 이미지 메시지는 WebSocket으로 실시간 전달하고 채팅에서 미리보기와 다운로드를 제공한다.
- 메시지 또는 프로젝트 삭제 commit 이후 S3 객체를 삭제한다.
- 현재 정책은 JPEG, PNG, WebP만 지원하며 사용자 계정당 1회, 3MB 이하로 제한한다. 일반 파일 첨부는 후속 기능으로 유지한다.

---

# LEVEL-69

## 좁은 화면 사이드바 탭 접근성 수정

- 사용자가 확장 사이드바 상태에서 브라우저 폭을 줄이면 아이콘 레일이 사라져 탭 이동이 어려운 문제를 보고했다.
- 900px 이하에서 아이콘 레일을 숨기던 반응형 규칙을 제거했다.
- 760px 이하에서는 아이콘 레일을 왼쪽 전체 높이에 유지하고 확장 사이드바와 작업 영역을 오른쪽 위아래로 배치한다.
- 기존 활성 탭 재클릭 접기/펼치기와 다른 탭 이동 시 사이드바 자동 펼침 동작은 유지한다.
- 모바일 디바이스의 터치/안전 영역/가상 키보드까지 포함한 UI 개선은 roadmap 후속 항목으로 추가했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-70

## 개발/배포 환경 분리

- 프론트엔드는 `VITE_PROJECT_ENVIRONMENT=DEV|PROD`를 기준으로 API/WebSocket base URL을 선택한다.
- `DEV`에서는 `VITE_DEV_API_BASE_URL`, `VITE_DEV_WS_BASE_URL` 또는 localhost 기본값을 사용한다.
- `PROD`에서는 `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`을 필수로 요구한다.
- 백엔드는 `application.properties`의 `project_environment=DEV|PROD`를 기준으로 Spring profile을 선택한다.
- `DEV`는 `dev` profile로 로컬 PostgreSQL, 로컬 Vite origin, 개발용 refresh cookie 설정을 사용한다.
- `PROD`는 `prod` profile로 Render/Supabase/Vercel 환경변수와 운영 refresh cookie 설정을 사용한다.
- 기존 `SPRING_PROFILES_ACTIVE`가 명시되어 있으면 그 값을 우선한다.
- Render에서는 `PROJECT_ENVIRONMENT=PROD` 환경변수로 `project_environment=${PROJECT_ENVIRONMENT:DEV}`를 덮어쓴다.
- 중복된 로컬 profile 파일은 제거하고 `application-dev.properties`만 개발 profile 설정으로 유지했다.
- README, 배포 문서, 아키텍처, DB 설계서, 트러블슈팅, 로드맵을 최신 환경 분리 기준으로 갱신했다.

---

# LEVEL-71

## Redux Toolkit 도입과 DashboardPage 구조 분리

- `@reduxjs/toolkit`, `react-redux`를 프론트엔드 의존성에 추가했다.
- `frontend/src/app/store.js`, `frontend/src/app/hooks.js`를 추가하고 `main.jsx`에서 Redux Provider를 연결했다.
- `dashboardUiSlice`를 추가해 선택 프로젝트, 보드 보기, 검색어, 상태 필터, 타임라인 범위, 리스트 정렬/날짜 필터, 사이드바 접힘, 필터 메뉴 열림 상태를 관리한다.
- 서버 데이터, 폼 입력값, 모달 상태, WebSocket orchestration은 기존 React state에 유지해 회귀 범위를 줄였다.
- `DashboardPage.jsx`의 순수 상수와 계산 helper를 `dashboardUtils.js`로 분리했다.
- 기존 nested route page들이 받는 outlet context 계약은 유지했다.
- `npm.cmd run lint`, `npm.cmd run build`, `.\gradlew.bat --no-daemon bootJar` 검증에 성공했다.
- `npm.cmd install @reduxjs/toolkit react-redux` 후 npm audit high severity 3건이 표시됐지만 자동 수정은 수행하지 않았다.

---

# LEVEL-72

## DashboardPage 컴포넌트 책임 추가 분리

- `DashboardPage.jsx`에 남아 있던 사이드바, 상단바, 지원 모달 렌더링 책임을 도메인/기능별 컴포넌트로 분리했다.
- 사이드바와 문서 트리 렌더링은 `components/sidebar/DashboardSidebar.jsx`가 담당한다.
- 알림 Bell, 초대 수락/거절 메뉴, 프로필 메뉴 렌더링은 `components/layout/DashboardTopbar.jsx`가 담당한다.
- 프로젝트 상세, 도움말, 삭제 확인 모달은 `components/modals/DashboardSupportModals.jsx`가 담당한다.
- 서버 데이터, 폼 상태, WebSocket orchestration은 `DashboardPage.jsx`에 유지해 동작 변경 범위를 제한했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-73

## GitHub 저장소 연결 MVP

- `prompt/prompt.md`의 1번 지시에 따라 저장소 연결 탭 GitHub 연동을 시작했다.
- OAuth2.0 GitHub 로그인은 이번 단계에 포함하지 않고 로드맵 후속 작업으로 유지했다.
- 백엔드에 `github_repository_connections` 모델을 추가했다.
- 프로젝트별 GitHub 저장소 URL, owner, repository 이름, 기본 브랜치, 선택 브랜치, Personal access token을 저장한다.
- Personal access token은 private 저장소 조회에 사용하며 응답에는 반환하지 않고 `tokenConfigured` 여부만 제공한다.
- OWNER만 저장소 연결 정보를 저장/수정할 수 있고 OWNER/EDITOR/VIEWER는 연결된 저장소의 브랜치, 파일 트리, 파일 내용을 조회할 수 있다.
- GitHub Contents API를 사용해 파일 트리와 파일 내용을 조회한다.
- MVP에서는 `.js`, `.jsx`, `.ts`, `.tsx`, `.md`, `.css`, `.html`, `.json`, `.gradle`, `.java`, `.properties`, `.yml`, `.yaml`, `.xml`, `.sql`, `.txt` 파일만 미리보기한다.
- 파일 내용 미리보기는 1MB 이하 UTF-8 텍스트 파일로 제한했다.
- GitHub 실시간 webhook 동기화는 구현하지 않고 새로고침 버튼으로 API를 다시 호출하도록 했다.
- 프론트엔드에 `githubApi.js`를 추가했다.
- 형상 관리 탭에서 저장소 연결 폼, 브랜치 선택 modal, 파일 내용 미리보기를 구현했다.
- 형상 관리 탭 확장 sidebar에는 연결된 저장소 파일 트리를 표시한다.
- `DashboardPage`에 저장소 연결, 브랜치, 트리, 선택 파일 상태와 action을 추가하고 sidebar/page에 전달했다.
- `README.md`, `docs/requirements.md`, `docs/architecture.md`, `docs/api-spec.md`, `docs/db-design.md`, `docs/deployment.md`, `docs/screen-design.md`, `docs/roadmap.md`, `docs/test-result.md`, `docs/ai-usage.md`를 갱신했다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-74

## GitHub 저장소 연결 UI 수정과 전환 버그 수정

- `prompt/prompt.md`의 2번 지시에 따라 저장소 연결 탭 UI와 GitHub 저장소 전환 버그를 수정했다.
- main에 있던 `GitHub repository` 연결 카드를 제거하고 저장소 연결/수정 modal로 이동했다.
- modal을 여는 버튼은 브랜치 선택 버튼 오른쪽에 배치했다.
- 새로고침 버튼과 GitHub 원본 열기 버튼은 아이콘만 표시하고 hover/focus 시 tooltip으로 텍스트를 보여주도록 변경했다.
- 저장소 연결 카드가 제거된 공간을 파일 미리보기 영역이 사용하도록 레이아웃을 정리했다.
- 확장 sidebar에는 GitHub 오류 문구를 표시하지 않도록 제거했다.
- 저장소 URL 변경 시 이전 브랜치 입력을 비워 새 저장소의 기본 브랜치를 사용하게 했다.
- 저장소 연결 저장/트리 새로고침/파일 조회 시작 시 이전 트리와 파일 선택 상태를 초기화해 이전 저장소 상태가 섞이지 않게 했다.
- 백엔드는 저장소 접근 검증 시 public 접근을 먼저 시도하고, 실패하면 토큰으로 재시도하도록 바꿨다.
- `.py`, `.go`, `.rs`, `.rb`, `.php`, `.cs`, `.cpp`, `.kt`, `.swift`, `.sh` 등 개발용 텍스트 확장자 미리보기를 추가했다.
- `docs/api-spec.md`, `docs/screen-design.md`, `docs/test-result.md`를 갱신했다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-75

## GitHub API 접근 오류 구체화와 트리 조회 개선

- 사용자가 `GitHub 저장소 접근 권한을 확인해주세요.` 오류 문구가 계속 나온다고 보고했다.
- 백엔드가 GitHub API 401/403을 모두 같은 메시지로 처리해 실제 원인을 구분하기 어려운 상태였다.
- 401은 `GitHub 토큰이 유효하지 않습니다. Personal access token을 다시 확인해주세요.`로 분리했다.
- 403 중 rate limit 응답은 `GitHub API 호출 한도를 초과했습니다...`로 분리했다.
- 그 외 403은 private 저장소 Contents 읽기 권한이 있는 Personal access token이 필요하다는 메시지로 바꿨다.
- 파일 트리 조회는 Contents API를 디렉토리마다 반복 호출하던 방식에서 Git Trees API `recursive=1`로 변경했다.
- API 호출 수를 줄여 public 저장소 조회 중 rate limit에 걸릴 가능성을 낮췄다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint` 검증에 성공했다.

---

# LEVEL-76

## GitHub API 자동 호출 제한

- `prompt/prompt.md`의 3번 지시에 따라 GitHub API rate limit 오류를 추가로 수정했다.
- 기존에는 저장소 연결 정보 조회 직후 `branches`와 `tree` API를 자동으로 동시에 호출했다.
- 이 자동 호출 때문에 페이지 진입 또는 React refresh 후 GitHub unauthenticated rate limit에 쉽게 걸렸다.
- 페이지 진입 시에는 저장소 연결 정보만 조회하도록 변경했다.
- 브랜치 목록과 파일 트리는 저장소 저장 직후 또는 사용자가 새로고침 버튼을 눌렀을 때만 동기화한다.
- 저장소 연결 저장과 GitHub 파일 동기화를 분리해, 동기화 실패가 저장 성공 상태를 null로 만들지 않게 했다.
- 파일 트리가 비어 있을 때는 새로고침 버튼으로 동기화하라는 빈 상태 문구를 표시한다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-77

## GitHub 파일 트리 접힘 동작과 설정 아이디어 기록

- `prompt/prompt.md`의 4번 지시에 따라 저장소 연결 탭의 GitHub 파일 트리 UX를 수정했다.
- GitHub 파일 트리는 처음 불러왔을 때 모든 디렉토리가 접힌 상태로 시작한다.
- 디렉토리 확장/축소는 `>` 토글 버튼뿐 아니라 디렉토리 아이콘/이름 영역 클릭으로도 가능하다.
- `.md` 파일을 읽을 때 원문 코드와 렌더링된 Preview를 전환하는 기능을 roadmap 후속 구현 항목으로 추가했다.
- 프로젝트 설정 탭의 추가 아이디어로 프로젝트 기본 정보, 협업 정책, 작업 규칙, 외부 리소스, 알림 범위, 데이터 관리를 기록했다.
- 회원 메뉴 설정의 추가 아이디어로 프로필 수정, 로그인/보안, 알림 설정, 화면 환경, GitHub 계정 연결, 계정 데이터 관리를 기록했다.
- `docs/screen-design.md`, `docs/roadmap.md`, `docs/test-result.md`를 갱신했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-78

## 설정 화면 확장과 후속 API 작업 분리

- `prompt/prompt.md`의 5번 지시에 따라 4번 추가 아이디어 중 프론트엔드에서 즉시 구현 가능한 설정 화면 확장을 진행했다.
- 프로젝트 설정 탭에 프로젝트 정보, 멤버 관리, 협업 정책, 기본 작업 규칙, 외부 리소스, 알림 범위, 위험 작업 카드를 추가했다.
- 회원 메뉴 설정에 로그인/보안, 알림, 데이터 탭을 추가했다.
- 일반 설정에는 화면 밀도와 언어 선호를 추가했다.
- 알림 설정은 초대, 메시지, 문서 변경, 카드 변경, 멘션 수신 여부를 브라우저 localStorage에 저장한다.
- 로그인/보안과 데이터 탭에는 현재 인증/토큰 정책과 GitHub 계정 연결, 데이터 내보내기, 회원 탈퇴의 후속 진입점을 배치했다.
- 실제 DB/API가 필요한 작업은 `prompt/prompt.md` 6번에 후속 구현 요청으로 남겼다.
- `docs/screen-design.md`, `docs/test-result.md`를 갱신했다.
- `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-79

## 설정 DB/API 연동

- `prompt/prompt.md`의 6번 지시에 따라 프로젝트 설정과 회원 설정의 서버 저장 기반을 구현했다.
- `projects`에 상태, 목표, 일정, 기본 초대 권한, 초대 만료 시간, 기본 카드 상태, 마감 경고일, DONE 완료일 자동 입력 여부, 프로젝트 알림 범위 컬럼을 추가했다.
- `project_links` 모델과 CRUD API를 추가해 배포, 디자인, 문서, 기타 링크를 프로젝트별로 저장한다.
- `users`에 표시 이름과 아바타 URL을 추가하고 프로필 수정 API를 구현했다.
- `user_settings` 모델과 조회/수정 API를 추가해 화면 밀도, 언어, 개인 알림 수신 범위를 서버에 저장한다.
- 비밀번호 변경 API는 현재 비밀번호를 검증하고 새 비밀번호를 해시 저장한 뒤 기존 Refresh Token을 만료시킨다.
- 프론트엔드 프로젝트 설정 탭에서 설정 저장과 외부 링크 추가/삭제를 연결했다.
- 회원 설정의 프로필, 로그인/보안, 알림, 일반 설정을 서버 API에 연결했다.
- GitHub OAuth 계정 연결, 계정 데이터 export, 회원 탈퇴는 별도 후속 기능으로 유지한다.
- `docs/db-design.md`, `docs/api-spec.md`, `docs/deployment.md`, `docs/screen-design.md`, `docs/test-result.md`를 갱신했다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-80

## 프로젝트 설정 boolean 컬럼 DDL 오류 수정

- `prompt/prompt.md`의 8번 지시에 따라 `prompt/log.txt`의 로컬 bootRun 로그를 확인했다.
- 기존 row가 있는 `projects` 테이블에 Hibernate가 `auto_complete_on_done`, `notify_card_changes`, `notify_document_changes`, `notify_messages`, `notify_mentions` 컬럼을 기본값 없이 `not null`로 추가하려다 실패했다.
- 이후 프로젝트 목록 조회에서 `p1_0.auto_complete_on_done does not exist` 오류가 발생했다.
- `Project` Entity의 프로젝트 설정 boolean 필드를 primitive `boolean`과 `nullable=false`에서 nullable `Boolean`으로 변경했다.
- `ProjectResponse`는 DB 값이 NULL이면 `true`로 응답해 기존 기본 정책을 유지한다.
- `docs/deployment.md`의 Supabase SQL은 컬럼 추가, NULL 보정, DEFAULT/NOT NULL 설정 순서로 변경했다.
- `docs/db-design.md`, `docs/test-result.md`를 갱신했다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-81

## S3 이미지 업로드 시연 제한 구현

- `prompt/prompt.md` 7번에 제안으로 남아 있던 S3 이미지 업로드 제한 정책을 실제 구현에 반영했다.
- 메시지 이미지 업로드는 사용자 계정당 1회만 가능하다.
- 완료된 업로드 사용량은 `user_image_upload_usages` 테이블에 기록한다.
- 업로드 URL 발급 전과 이미지 메시지 확정 전 모두 사용자별 사용량을 검사한다.
- 이미지 최대 크기 기본값을 10MB에서 3MB로 낮췄다.
- 허용 MIME 타입에서 GIF를 제거하고 JPEG, PNG, WebP만 허용한다.
- 프론트 이미지 선택 UI도 3MB/type 제한을 사전 안내하도록 변경했다.
- `README.md`, `docs/requirements.md`, `docs/api-spec.md`, `docs/db-design.md`, `docs/deployment.md`, `docs/screen-design.md`, `docs/architecture.md`, `docs/roadmap.md`, `docs/test-result.md`, `docs/ai-usage.md`를 갱신했다.
- `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 검증에 성공했다.

---

# LEVEL-82

## 백엔드 설정 예제 파일 정리

- `backend/.env.example`을 제거했다.
- 백엔드 예제 설정은 `backend/src/main/resources/application.properties.example`로 이동했다.
- 예제 파일은 Spring properties 형식으로 작성하고 실제 DB 비밀번호, JWT Secret, AWS 키는 placeholder만 사용한다.
- 배포 문서의 백엔드 예제 파일 경로를 `backend/src/main/resources/application.properties.example`로 갱신했다.

---

# LEVEL-83

## 개발/배포 환경변수 공개 안전 정리

- 개발용 실제 백엔드 설정 파일 `backend/src/main/resources/application-dev.properties`를 저장소 추적 대상에서 제거했다.
- `.gitignore`에 `backend/src/main/resources/application-dev.properties`, `.yml`, `.yaml`과 프론트 개발용 env 파일 패턴을 명시했다.
- 공개 가능한 로컬 기본값은 `application.properties`에 `postgres/postgres` placeholder 기준으로 둔다.
- 개인 로컬 DB 계정과 비밀번호는 환경변수 또는 ignored `application-dev.properties`로만 관리한다.
- 백엔드 개발 설정 예시는 `application-dev.properties.example`로 제공한다.
- 배포용 환경변수는 프론트는 Vercel, 백엔드는 Render에 등록하는 기준을 유지한다.
- `git check-ignore -v --no-index`로 개발용 env 파일 ignore 적용을 확인했다.
- `.\gradlew.bat --no-daemon bootJar` 검증에 성공했다.

---
