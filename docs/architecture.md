# 전체 시스템 아키텍처

## 목표

TaskFlow는 빠르게 개발하고 실제 배포할 수 있는 MVP를 목표로 한다. 과도한 계층화나 MSA는 적용하지 않고, 단일 React 프론트엔드와 단일 Spring Boot 백엔드, 단일 PostgreSQL 데이터베이스로 구성한다.

## 시스템 구성

```text
Browser
  |
  | HTTPS REST API
  | WebSocket STOMP
  v
Vercel Frontend  --->  Render Backend  --->  Supabase PostgreSQL
React JavaScript + Vite
                      Spring Boot           PostgreSQL
```

## 프론트엔드

| 항목 | 기술 |
| --- | --- |
| UI | React JavaScript (JSX) |
| 빌드 도구 | Vite |
| 라우팅 | React Router |
| 스타일 | TailwindCSS |
| HTTP 클라이언트 | Axios |
| Drag & Drop | dnd-kit |
| 애니메이션 | Motion |
| 상태 관리 | Access Token은 인증 전역 상태로 관리, 워크스페이스 공유 UI 상태는 Redux Toolkit, 폼/모달 임시 상태는 React state |
| 실시간 통신 | STOMP WebSocket 클라이언트 |

프론트엔드는 로그인 상태, Access Token, 선택된 프로젝트, 카드 목록, WebSocket 연결 상태, UI 테마 상태를 관리한다. Access Token은 API 요청과 WebSocket CONNECT에서 공통으로 사용하므로 인증 상태로 관리한다. 워크스페이스에서 여러 탭이 공유하는 선택 프로젝트, 보드 검색/필터/보기 상태, 사이드바 접힘 상태는 Redux Toolkit `dashboardUi` slice에서 관리한다. 서버 데이터, 폼 입력값, 모달 열림 상태처럼 변경 범위가 좁거나 요청 흐름과 강하게 묶인 상태는 React state를 유지한다. MVP에서는 서버 상태를 기준으로 단순하게 유지하고, 카드 이동 시에는 낙관적 업데이트 후 실패 시 복구한다. 사이드바 축소/확대, 스크롤 시 프로젝트 overview 숨김, 모달 진입/종료처럼 기능 상태가 바뀌는 UI 전환에는 Motion을 사용한다.

프론트엔드 구현은 TypeScript가 아니라 JavaScript/JSX 기반으로 진행한다. Access Token은 `localStorage`나 `sessionStorage`에 저장하지 않고, 현재 앱 실행 중 메모리 모듈 상태로만 유지한다. 다크모드 선택값은 인증 정보가 아닌 UI preference이므로 `localStorage`에 저장해 새로고침 후에도 유지한다.

WebSocket 연결은 STOMP client가 담당한다. 연결 또는 자동 재연결 직전에는 현재 메모리 Access Token을 사용하고, Access Token이 비어 있으면 HttpOnly Cookie 기반 `/api/auth/refresh`로 새 Access Token을 복구한 뒤 CONNECT header를 구성한다. 재연결 성공 후에는 프로젝트 목록, 현재 프로젝트 카드 목록, 초대 목록을 다시 조회해 이벤트를 받지 못한 시간의 상태 차이를 줄인다.

프론트엔드 환경 분리는 `VITE_PROJECT_ENVIRONMENT`로 관리한다. `DEV`에서는 로컬 백엔드 기본값인 `http://localhost:8080`, `ws://localhost:8080/ws`를 사용하고, `PROD`에서는 Vercel 빌드 환경변수의 `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`을 필수로 사용한다.

## 백엔드

| 항목 | 기술 |
| --- | --- |
| 서버 | Spring Boot |
| 인증/인가 | Spring Security |
| 인증 토큰 | JWT |
| ORM | Spring Data JPA |
| 반복 코드 제거 | Lombok |
| 실시간 통신 | WebSocket, STOMP |
| DB | PostgreSQL |

백엔드는 Auth, Project, Project Member, Task, Project Document, Project Message, Activity, GitHub Repository API를 제공한다. 현재 접근 제어는 프로젝트 owner fallback 또는 승인된 `project_members` 멤버십을 기준으로 OWNER/EDITOR/VIEWER 권한을 적용한다. 카드 변경은 프로젝트 topic으로, 1:1 메시지 변경은 작성자와 수신자의 개인 topic으로 WebSocket 이벤트를 발행한다.

백엔드 환경 분리는 `application.properties`의 `project_environment`로 관리한다. 값이 `DEV`이면 `dev` Spring profile을 활성화해 공개 가능한 로컬 PostgreSQL과 로컬 Vite origin 기본값을 사용한다. 개인 개발값은 환경변수 또는 Git에서 제외되는 `application-dev.properties`로만 관리한다. 값이 `PROD`이면 `prod` profile을 활성화해 Render 환경변수의 Supabase 연결 정보, Vercel origin, 운영 refresh cookie 설정을 사용한다. 기존 `SPRING_PROFILES_ACTIVE`가 명시되어 있으면 그 값이 우선한다. Render에서는 `PROJECT_ENVIRONMENT=PROD` 환경변수로 `project_environment=${PROJECT_ENVIRONMENT:DEV}`를 덮어쓴다.

## 인증 흐름

```text
1. 사용자가 이메일/비밀번호로 로그인한다.
2. 백엔드는 비밀번호를 검증하고 Access Token과 Refresh Token을 발급한다.
3. 백엔드는 Refresh Token을 `users` 테이블에 저장한다.
4. 프론트엔드는 Access Token을 전역 상태에 저장한다.
5. 보호된 REST API 요청에 `Authorization: Bearer {accessToken}` 헤더를 포함한다.
6. 백엔드는 Access Token을 검증하고 SecurityContext에 사용자 정보를 설정한다.
```

Access Token이 만료되면 프론트엔드는 HttpOnly Cookie가 포함된 상태로 `POST /api/auth/refresh`를 호출해 새 Access Token을 발급받는다. Refresh Token이 유효하지 않거나 만료된 경우에는 로그아웃 처리하고 로그인 화면으로 이동한다.

## JWT 저장 정책

| 토큰 | 저장 위치 | 설명 |
| --- | --- | --- |
| Access Token | 프론트엔드 전역 상태 | API 요청과 WebSocket CONNECT 인증에 사용한다. |
| Refresh Token | `users.refresh_token` 해시 + HttpOnly Cookie | Access Token 재발급에 사용하고 프론트 JS 상태에는 저장하지 않는다. |

로그인 시 Refresh Token을 새로 발급하고 해시를 사용자 row에 저장한 뒤 원본은 HttpOnly Cookie로 내려준다. Refresh 성공 시 Access Token과 Refresh Token을 함께 재발급하고, Refresh Token 해시와 Cookie를 rotation한다. 로그아웃 시 사용자 row의 Refresh Token 정보를 제거하고 Cookie를 만료시킨다.

Access Token은 메모리 기반 전역 상태에만 둔다. 새로고침으로 전역 상태가 비면 앱 초기화 시 `/api/auth/refresh`를 호출해 Access Token을 복구한다. Access Token은 `localStorage` 또는 `sessionStorage`에 저장하지 않는다.

## 데이터 흐름

### 프로젝트 선택

```text
1. GET /api/projects로 프로젝트 목록 조회
2. 사용자가 프로젝트 선택
3. GET /api/projects/{projectId}/tasks로 카드 목록 조회
4. /topic/projects/{projectId}/tasks 구독
```

### 카드 생성

```text
1. 프론트엔드에서 카드 생성 요청
2. POST /api/projects/{projectId}/tasks 호출
3. 백엔드가 DB에 카드 저장
4. 백엔드가 TASK_CREATED 이벤트 발행
5. 같은 프로젝트 구독 클라이언트가 보드를 갱신
```

### 카드 이동

```text
1. dnd-kit이 드롭 결과를 계산
2. 프론트엔드가 UI를 먼저 갱신
3. PATCH /api/tasks/{id}/status 호출
4. 백엔드가 status, position 저장
5. 백엔드가 TASK_MOVED 이벤트 발행
6. 실패 시 프론트엔드는 이전 상태로 복구
```

MVP의 카드 보드는 각 컬럼을 세로 단일 리스트로 처리한다. 드롭 후 출발 컬럼과 도착 컬럼의 카드 배열을 기준으로 position을 0, 1, 2...로 재계산한다. 추후 한 줄에 여러 카드를 배치하는 UI가 필요해지면 좌표 기준점, 오프셋, 충돌 영역, drop index 계산 로직을 별도로 설계한다.

## 협업 권한 구조

현재 API 권한 검증은 `projects.owner_id == currentUser.id` fallback과 승인된 `project_members` 멤버십을 함께 사용한다. 인증된 모든 사용자는 언제든지 자기 프로젝트를 생성할 수 있고, 새 프로젝트 생성 시 생성자는 OWNER 멤버십을 가진다. OWNER는 이미 가입된 사용자를 이메일로 찾아 EDITOR 또는 VIEWER 권한의 PENDING 초대를 생성할 수 있다. 초대받은 사용자는 Bell 초대함에서 일회성 비밀번호를 입력해 수락해야 승인 멤버가 된다. 초대 메일 발송과 초대 만료 시간은 후속 확장 범위다.

```text
owner fallback 호환:
users 1 ── N projects

현재 협업 모델:
users N ── N projects
        project_members
```

권한은 OWNER, EDITOR, VIEWER로 나눈다. OWNER는 프로젝트 설정, 권한 관리, 카드 작업을 할 수 있다. EDITOR는 카드 생성, 수정, 이동, 삭제를 할 수 있다. VIEWER는 프로젝트/카드 조회와 WebSocket 구독만 가능하다. 이 권한 정책은 REST API, WebSocket SUBSCRIBE, 프론트엔드 버튼 제어에 적용되어 있다.

## WebSocket 보안 구조

```text
1. Client -> STOMP CONNECT with JWT
2. Backend -> JWT 검증 후 WebSocket 세션에 사용자 연결
3. Client -> SUBSCRIBE /topic/projects/{projectId}/tasks
4. Backend -> projectId 접근 권한 확인
5. Backend -> 구독 허용 또는 거부
6. Client -> REST API로 카드 변경 요청
7. Backend -> REST API 권한 확인, DB 저장
8. Backend -> /topic/projects/{projectId}/tasks 이벤트 발행
```

MVP에서는 WebSocket SEND로 카드 변경 명령을 받지 않는다. WebSocket은 서버가 검증 완료한 변경 이벤트를 전달하는 용도로 제한한다.

프론트엔드는 연결 실패 시 상태 dot을 빨간색으로 표시하고 REST API 재조회 동선을 유지한다. STOMP 재연결이 성공하면 상태 dot을 정상으로 되돌리고 현재 프로젝트의 카드 목록과 Bell 초대함을 재조회한다.

프로젝트 메시지도 같은 정책을 따른다. 메시지 작성과 삭제는 REST API에서 프로젝트 접근 권한과 1:1 대화 상대를 검증하고 DB 저장/삭제를 먼저 처리한다. 성공 후 작성자와 수신자의 개인 topic인 `/topic/users/{userId}/messages`로 `MESSAGE_CREATED` 또는 `MESSAGE_DELETED` 이벤트를 발행한다.

## 백엔드 패키지 구조

```text
backend/src/main/java/com/example/collaboration/
├─ CollaborationApplication.java
├─ auth/
│  ├─ AuthController.java
│  ├─ AuthService.java
│  ├─ JwtTokenProvider.java
│  ├─ RefreshTokenCookie.java
│  ├─ RefreshTokenService.java
│  └─ dto/
├─ config/
│  ├─ AuthCookieProperties.java
│  ├─ JwtAuthenticationFilter.java
│  ├─ OriginValidator.java
│  ├─ SecurityConfig.java
│  ├─ WebSocketConfig.java
│  └─ CorsConfig.java
├─ project/
│  ├─ Project.java
│  ├─ ProjectController.java
│  ├─ ProjectRepository.java
│  ├─ ProjectService.java
│  ├─ dto/
│  └─ member/
├─ document/
│  ├─ ProjectDocument.java
│  ├─ ProjectDocumentController.java
│  ├─ ProjectDocumentRepository.java
│  ├─ ProjectDocumentService.java
│  └─ dto/
├─ message/
│  ├─ ProjectMessage.java
│  ├─ ProjectMessageController.java
│  ├─ ProjectMessageEventPublisher.java
│  ├─ ProjectMessageRepository.java
│  ├─ ProjectMessageService.java
│  └─ dto/
├─ activity/
│  ├─ ActivityLog.java
│  ├─ ActivityLogController.java
│  ├─ ActivityLogRepository.java
│  ├─ ActivityLogService.java
│  └─ dto/
├─ github/
│  ├─ GithubRepositoryConnection.java
│  ├─ GithubRepositoryConnectionRepository.java
│  ├─ GithubRepositoryController.java
│  ├─ GithubRepositoryService.java
│  └─ dto/
├─ task/
│  ├─ Task.java
│  ├─ TaskStatus.java
│  ├─ TaskController.java
│  ├─ TaskRepository.java
│  ├─ TaskService.java
│  └─ dto/
├─ user/
│  ├─ User.java
│  ├─ UserRepository.java
│  └─ UserService.java
└─ common/
   ├─ ErrorResponse.java
   ├─ exception/
   └─ GlobalExceptionHandler.java
```

현재 구현은 기존 Spring Boot 스캐폴딩의 패키지명인 `com.example.collaboration`을 기준으로 한다.

Entity는 Lombok `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 사용해 반복 getter와 JPA 기본 생성자를 줄인다. DTO는 Java `record`를 사용하므로 Lombok class로 대체하지 않는다.

Project API는 `UserPrincipal.id()`를 기준으로 프로젝트 목록에 소유 프로젝트와 승인된 멤버십 프로젝트를 함께 반환한다. 프로젝트 수정/삭제는 OWNER만 처리할 수 있으며, 기존 소유자 전용 데이터는 `projects.owner_id == currentUser.id` fallback으로 OWNER처럼 접근할 수 있다.

Task 기본 CRUD API도 `UserPrincipal.id()`를 기준으로 `ProjectAccessService` 권한 검증을 적용한다. 카드 목록 조회는 OWNER/EDITOR/VIEWER 모두 가능하고, 카드 생성/수정/삭제/이동/reorder는 OWNER/EDITOR만 가능하다.

Task 이동은 `PATCH /api/tasks/{id}/status`에서 처리한다. 대상 컬럼의 `orderedTaskIds`가 전달되면 서버는 해당 카드들의 status를 요청 status로 맞추고 position을 0, 1, 2... 순서로 재계산한다. 출발 컬럼과 도착 컬럼을 한 번에 정렬해야 할 때는 `PATCH /api/projects/{projectId}/tasks/reorder`로 컬럼별 카드 ID 배열을 전달한다.

Task 생성, 수정, 이동, 삭제가 성공하면 `TaskEventPublisher`가 `/topic/projects/{projectId}/tasks`로 STOMP 이벤트를 발행한다. WebSocket inbound channel interceptor는 STOMP CONNECT에서 Access Token을 검증하고, SUBSCRIBE에서 `/topic/projects/{projectId}/tasks` destination의 projectId 조회 권한을 확인한다.

HTTP WebSocket handshake endpoint `/ws`는 Spring Security에서 permitAll로 열어둔다. 실제 사용자 인증은 handshake 이후 STOMP CONNECT 단계에서 수행한다.

## 프론트엔드 폴더 구조

```text
frontend/src/
├─ app/
│  ├─ hooks.js
│  └─ store.js
├─ config/
│  └─ env.js
├─ features/
│  ├─ auth/
│  │  ├─ AuthContext.js
│  │  ├─ AuthLayout.jsx
│  │  ├─ AuthProvider.jsx
│  │  ├─ LoginPage.jsx
│  │  ├─ ProtectedRoute.jsx
│  │  ├─ SignupPage.jsx
│  │  └─ authApi.js
│  ├─ dashboard/
│  │  ├─ DashboardPage.jsx
│  │  ├─ components/
│  │  │  ├─ layout/
│  │  │  │  └─ DashboardTopbar.jsx
│  │  │  ├─ modals/
│  │  │  │  └─ DashboardSupportModals.jsx
│  │  │  └─ sidebar/
│  │  │     └─ DashboardSidebar.jsx
│  │  ├─ dashboardUiSlice.js
│  │  ├─ dashboardUtils.js
│  │  └─ pages/
│  └─ theme/
│     ├─ ThemeContext.js
│     └─ ThemeProvider.jsx
├─ lib/
│  ├─ api.js
│  └─ tokenStore.js
├─ router.jsx
├─ styles.css
└─ main.jsx
```

## 배포 구조

| 영역 | 플랫폼 |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |

프론트엔드는 `VITE_PROJECT_ENVIRONMENT`, `VITE_API_BASE_URL`, `VITE_WS_BASE_URL` 환경변수로 백엔드 주소를 참조한다. 백엔드는 `project_environment`를 기준으로 `dev` 또는 `prod` profile을 선택하고, 운영에서는 Supabase DB 연결 정보와 JWT Secret을 환경변수로 관리한다.
## 멤버십과 문서 실시간 동기화

- 개인 topic `/topic/users/{userId}/project-memberships`는 초대 수락/거절, 멤버 제거, 프로젝트 삭제를 전달한다.
- 멤버십/초대 이벤트는 트랜잭션 commit 이후 발행해 이벤트 직후 REST 재조회가 이전 상태를 읽지 않게 한다.
- 프로젝트 topic `/topic/projects/{projectId}/documents`는 문서/디렉토리 생성, 수정, 삭제를 전달한다.
- 프론트엔드는 접근 가능한 모든 프로젝트의 task/document topic과 현재 사용자의 invitation/message/membership topic을 구독한다.
- 최근 활동 조회는 저장된 전체 활동 중 카드 생성/수정과 문서 생성/수정 유형만 반환한다.
- 프로젝트 삭제는 운영 DB의 FK cascade 설정에만 의존하지 않고 활동, 메시지, 문서, 카드, 멤버십 순서로 연관 데이터를 명시적으로 삭제한 뒤 프로젝트를 삭제한다.
- 메시지 이미지는 프론트가 백엔드에서 Presigned PUT URL을 발급받아 S3로 직접 전송한다. 백엔드는 업로드 완료 후 객체 prefix, MIME, 크기를 `HeadObject`로 검증하고 DB에는 S3 객체 키만 저장한다. 포트폴리오 시연 비용 방지를 위해 사용자 계정당 1회, 3MB 이하의 JPEG, PNG, WebP만 허용하고 사용량은 `user_image_upload_usages`에 기록한다.
- 이미지 조회와 다운로드는 짧은 만료 시간의 Presigned GET URL을 사용하며 AWS 자격 증명은 백엔드 실행 환경에만 둔다.
