# Step Report

이 문서는 구현 step별 변경사항을 복구 가능한 수준으로 기록하기 위한 문서다.

---

# STEP-1 Auth Backend Foundation

## 목적

TaskFlow MVP 백엔드 구현을 시작하면서 인증 기반을 먼저 구축했다. Access Token은 프론트엔드 전역 상태에서 사용하고, Refresh Token은 서버 DB 해시와 HttpOnly Cookie로 관리하는 정책을 코드에 반영했다.

## 구현 범위

- Spring Security 기반 인증 설정
- JWT Access Token 발급 및 검증
- Refresh Token 발급, 해시 저장, rotation, revoke
- HttpOnly Refresh Token Cookie 생성/삭제
- 회원가입 API
- 로그인 API
- 토큰 재발급 API
- 로그아웃 API
- 내 정보 조회 API
- 공통 에러 응답과 예외 핸들러
- CORS 설정
- refresh/logout 요청 Origin 검증

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/auth/AuthController.java`
- `backend/src/main/java/com/example/collaboration/auth/AuthService.java`
- `backend/src/main/java/com/example/collaboration/auth/JwtTokenProvider.java`
- `backend/src/main/java/com/example/collaboration/auth/RefreshTokenCookie.java`
- `backend/src/main/java/com/example/collaboration/auth/RefreshTokenService.java`
- `backend/src/main/java/com/example/collaboration/auth/UserPrincipal.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/AuthResponse.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/LoginRequest.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/SignupRequest.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/TokenResponse.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/UserResponse.java`
- `backend/src/main/java/com/example/collaboration/common/ErrorResponse.java`
- `backend/src/main/java/com/example/collaboration/common/GlobalExceptionHandler.java`
- `backend/src/main/java/com/example/collaboration/common/exception/BadRequestException.java`
- `backend/src/main/java/com/example/collaboration/common/exception/ConflictException.java`
- `backend/src/main/java/com/example/collaboration/common/exception/UnauthorizedException.java`
- `backend/src/main/java/com/example/collaboration/config/AuthCookieProperties.java`
- `backend/src/main/java/com/example/collaboration/config/JwtAuthenticationFilter.java`
- `backend/src/main/java/com/example/collaboration/config/OriginValidator.java`
- `backend/src/main/java/com/example/collaboration/config/SecurityConfig.java`
- `backend/src/main/java/com/example/collaboration/user/User.java`
- `backend/src/main/java/com/example/collaboration/user/UserRepository.java`

## 수정한 파일

- `backend/build.gradle`
  - Security, Validation, WebSocket, JWT, JSON 의존성 추가
- `backend/src/main/resources/application.properties`
  - JWT, Refresh Token, Refresh Cookie, CORS 관련 설정 추가
- `docs/architecture.md`
  - 실제 패키지 경로와 Auth 구현 구조 반영
- `docs/test-result.md`
  - `compileJava`, `bootJar`, `test` 결과 기록
- `docs/troubleshooting.md`
  - Gradle 테스트 클래스 로딩 실패 기록
- `docs/ai-usage.md`
  - Auth 구현과 토큰 정책 보강 기록

## 주요 정책

- Access Token은 메모리 기반 전역 상태에서 관리한다.
- Access Token은 REST API Authorization 헤더와 WebSocket STOMP CONNECT 인증에 사용한다.
- Access Token은 `localStorage` 또는 `sessionStorage`에 저장하지 않는다.
- Refresh Token은 HttpOnly Cookie로 전달한다.
- Refresh Token 원문은 DB에 저장하지 않고 SHA-256 해시만 `users.refresh_token`에 저장한다.
- Refresh 성공 시 Refresh Token도 함께 rotation한다.
- 로그아웃 시 `users.refresh_token`, `users.refresh_token_expires_at`을 비우고 Refresh Cookie를 만료시킨다.
- `/api/auth/refresh`, `/api/auth/logout`은 허용된 Origin/Referer 기준으로 검증한다.

## 검증 결과

성공:

```bash
./gradlew.bat compileJava
./gradlew.bat bootJar
```

실패:

```bash
./gradlew.bat test
```

실패 내용:

- `com.example.collaboration.CollaborationApplicationTests` class 파일은 생성된다.
- `javap`로 class 조회도 가능하다.
- Gradle/JUnit 런타임에서 `ClassNotFoundException`이 발생한다.

후속 조치:

- Gradle 9.5.1, Spring Boot 4.0.6, JUnit 6 조합의 test runtime classpath 문제를 별도 점검한다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "추가한 파일" 목록 전체 삭제
- `backend/build.gradle`의 Auth 관련 의존성 추가분 제거
- `backend/src/main/resources/application.properties`의 `app.jwt.*`, `app.auth.*`, `app.cors.*` 설정 제거
- `docs/architecture.md`, `docs/test-result.md`, `docs/troubleshooting.md`, `docs/ai-usage.md`에서 STEP-1 구현 결과 반영분 제거

단, `docs/` 문서 자체와 이전 기획 문서들은 STEP-1 이전 작업이므로 삭제 대상이 아니다.

---

# STEP-2 Project CRUD

## 목적

Auth 기반 위에서 사용자가 자신의 프로젝트를 생성, 조회, 수정, 삭제할 수 있도록 Project 도메인을 구현했다. MVP 정책에 따라 프로젝트 접근은 owner-only로 제한했다.

## 구현 범위

- Project Entity
- Project Repository
- Project Request/Response DTO
- Project Service
- Project Controller
- owner 기준 프로젝트 접근 검증
- 404 Not Found 공통 예외 추가

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/common/exception/NotFoundException.java`
- `backend/src/main/java/com/example/collaboration/project/Project.java`
- `backend/src/main/java/com/example/collaboration/project/ProjectRepository.java`
- `backend/src/main/java/com/example/collaboration/project/ProjectService.java`
- `backend/src/main/java/com/example/collaboration/project/ProjectController.java`
- `backend/src/main/java/com/example/collaboration/project/dto/ProjectRequest.java`
- `backend/src/main/java/com/example/collaboration/project/dto/ProjectResponse.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/common/GlobalExceptionHandler.java`
  - `NotFoundException`을 404 응답으로 변환하는 핸들러 추가
- `docs/architecture.md`
  - Project API owner-only 접근 정책 반영
- `docs/test-result.md`
  - Project CRUD 구현 후 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-3` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-2` 복구 기록 추가

## API

- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/{id}`
- `DELETE /api/projects/{id}`

## 주요 정책

- 모든 Project API는 인증된 사용자만 호출할 수 있다.
- `GET /api/projects`는 현재 로그인 사용자의 프로젝트만 반환한다.
- 생성 시 현재 사용자를 owner로 설정한다.
- 수정/삭제는 `project.id`와 `owner.id`가 모두 일치해야 처리한다.
- 프로젝트가 없거나 owner가 다르면 `404 NOT_FOUND`를 반환한다.

## 검증 결과

성공:

```bash
./gradlew.bat compileJava
./gradlew.bat bootJar
```

실패/미실행:

- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "추가한 파일" 목록 전체 삭제
- `GlobalExceptionHandler.java`에서 `NotFoundException` import와 handler 제거
- `docs/architecture.md`, `docs/test-result.md`에서 STEP-2 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-3` 제거
- `prompt/step_report.md`의 `STEP-2` 제거

STEP-1 Auth 구현 파일과 정책은 이 step의 복구 대상이 아니다.

---

# STEP-3 Task Basic CRUD

## 목적

칸반 보드의 핵심 데이터인 Task를 생성, 조회, 수정, 삭제할 수 있도록 기본 CRUD를 구현했다. 이번 step은 기능을 작게 끊기 위해 카드 이동과 position 재계산은 제외했다.

## 구현 범위

- TaskStatus enum
- Task Entity
- Task Repository
- Task Request/Response DTO
- Task Service
- Task Controller
- 프로젝트 owner 기준 Task 접근 검증
- 카드 생성 시 기본 status와 position 지정

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/task/TaskStatus.java`
- `backend/src/main/java/com/example/collaboration/task/Task.java`
- `backend/src/main/java/com/example/collaboration/task/TaskRepository.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `backend/src/main/java/com/example/collaboration/task/TaskController.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskCreateRequest.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskUpdateRequest.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskResponse.java`

## 수정한 파일

- `docs/architecture.md`
  - Task 기본 CRUD owner 검증 정책 반영
- `docs/test-result.md`
  - Task 기본 CRUD 구현 후 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-4` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-3` 복구 기록 추가

## API

- `GET /api/projects/{projectId}/tasks`
- `POST /api/projects/{projectId}/tasks`
- `PUT /api/tasks/{id}`
- `DELETE /api/tasks/{id}`

## 주요 정책

- 모든 Task API는 인증된 사용자만 호출할 수 있다.
- 카드 목록 조회와 생성은 `projectId + ownerId` 기준으로 프로젝트 소유권을 확인한다.
- 카드 수정과 삭제는 `taskId + project.owner.id` 기준으로 카드 접근 권한을 확인한다.
- 카드 생성 시 `status`가 없으면 `TODO`를 사용한다.
- 카드 생성 시 `position`은 같은 프로젝트와 같은 status의 기존 카드 개수로 지정한다.
- 프로젝트나 카드가 없거나 owner가 다르면 `404 NOT_FOUND`를 반환한다.

## 검증 결과

성공:

```bash
./gradlew.bat bootJar
```

비고:

- `bootJar`가 `compileJava`를 포함해 실행되었고 성공했다.
- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 다음 step 후보

- `PATCH /api/tasks/{id}/status` 구현
- `orderedTaskIds` 기반 position 재계산 구현
- 같은 컬럼/다른 컬럼 이동 시 position 정합성 보장

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "추가한 파일" 목록 전체 삭제
- `docs/architecture.md`, `docs/test-result.md`에서 STEP-3 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-4` 제거
- `prompt/step_report.md`의 `STEP-3` 제거

STEP-1 Auth 구현과 STEP-2 Project CRUD 구현은 이 step의 복구 대상이 아니다.

---

# STEP-4 Task Move And Reorder

## 목적

칸반 보드에서 카드를 다른 상태 컬럼으로 이동하거나 같은 컬럼 안에서 순서를 변경할 수 있도록 Task 이동과 position 재계산 기능을 구현했다.

## 구현 범위

- `PATCH /api/tasks/{id}/status`
- `PATCH /api/projects/{projectId}/tasks/reorder`
- 대상 컬럼 `orderedTaskIds` 기반 position 재계산
- 프로젝트 전체 컬럼별 reorder
- 중복 task id 검증
- owner 기준 Task 이동/정렬 권한 검증

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/task/dto/TaskMoveRequest.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskReorderRequest.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/task/Task.java`
  - `move` 메서드 추가
- `backend/src/main/java/com/example/collaboration/task/TaskRepository.java`
  - project/owner/id 목록 기준 조회 메서드 추가
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
  - move, reorderProject, reorderColumn 구현
- `backend/src/main/java/com/example/collaboration/task/TaskController.java`
  - PATCH endpoint 2개 추가
- `docs/api-spec.md`
  - 이동/reorder API 실제 구현 기준 반영
- `docs/architecture.md`
  - Task 이동 및 position 재계산 정책 반영
- `docs/test-result.md`
  - Task 이동 구현 후 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-5` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-4` 복구 기록 추가

## API

- `PATCH /api/tasks/{id}/status`
- `PATCH /api/projects/{projectId}/tasks/reorder`

## 주요 정책

- 모든 이동/정렬 API는 인증된 사용자만 호출할 수 있다.
- 카드 이동은 현재 사용자가 owner인 프로젝트의 카드에만 적용된다.
- `orderedTaskIds` 순서가 서버의 최종 position 기준이다.
- position은 0부터 시작해 1씩 증가한다.
- 대상 컬럼 재정렬 시 포함된 카드들의 status도 요청 status로 맞춘다.
- project reorder API는 컬럼별 카드 ID 배열을 받아 각 컬럼의 status와 position을 재계산한다.
- 중복된 카드 ID가 있으면 `400 BAD_REQUEST`를 반환한다.
- 요청한 카드 ID 중 접근 불가능하거나 존재하지 않는 카드가 있으면 `404 NOT_FOUND`를 반환한다.

## 검증 결과

성공:

```bash
./gradlew.bat bootJar
```

비고:

- `bootJar`가 `compileJava`를 포함해 실행되었고 성공했다.
- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 다음 step 후보

- WebSocket/STOMP 설정
- Task 생성/수정/이동/삭제 후 WebSocket 이벤트 발행
- WebSocket CONNECT JWT 검증
- SUBSCRIBE projectId owner 권한 검증

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "추가한 파일" 목록 전체 삭제
- `Task.java`의 `move` 제거
- `TaskRepository.java`의 id 목록 조회 메서드 제거
- `TaskService.java`의 move/reorder 관련 메서드 제거
- `TaskController.java`의 PATCH endpoint 2개 제거
- `docs/api-spec.md`, `docs/architecture.md`, `docs/test-result.md`에서 STEP-4 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-5` 제거
- `prompt/step_report.md`의 `STEP-4` 제거

STEP-1 Auth, STEP-2 Project CRUD, STEP-3 Task Basic CRUD는 이 step의 복구 대상이 아니다.

---

# STEP-5 WebSocket Task Event Publishing

## 목적

Task 생성, 수정, 이동, 삭제가 성공했을 때 같은 프로젝트 화면을 보고 있는 클라이언트가 변경 이벤트를 받을 수 있도록 STOMP WebSocket 이벤트 발행 기반을 구현했다.

## 구현 범위

- STOMP endpoint 설정
- simple broker 설정
- Task 이벤트 타입 정의
- Task 이벤트 payload 정의
- Task 이벤트 publisher 구현
- TaskService에서 생성/수정/이동/삭제 성공 후 이벤트 발행

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/config/WebSocketConfig.java`
- `backend/src/main/java/com/example/collaboration/task/TaskEventType.java`
- `backend/src/main/java/com/example/collaboration/task/TaskEventPublisher.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskEvent.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
  - TaskEventPublisher 의존성 추가
  - create/update/delete/move/reorder 성공 후 이벤트 발행 추가
- `docs/websocket-spec.md`
  - 현재 WebSocket 구현 상태 반영
- `docs/architecture.md`
  - Task 이벤트 발행 구조 반영
- `docs/test-result.md`
  - WebSocket 이벤트 발행 구현 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-6` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-5` 복구 기록 추가

## 이벤트 destination

```text
/topic/projects/{projectId}/tasks
```

## 이벤트 타입

- `TASK_CREATED`
- `TASK_UPDATED`
- `TASK_MOVED`
- `TASK_DELETED`

## 주요 정책

- WebSocket은 변경 명령 채널이 아니라 서버 검증 완료 이벤트 전달 채널이다.
- Task REST API가 성공한 뒤에만 이벤트를 발행한다.
- 삭제 이벤트는 `task`를 `null`로 두고 `taskId`를 전달한다.
- reorder API는 변경된 카드 목록에 대해 `TASK_MOVED` 이벤트를 발행한다.

## 이번 step에서 제외한 항목

- STOMP CONNECT JWT 검증
- SUBSCRIBE projectId owner 권한 검증
- WebSocket 세션 사용자 Principal 연결

위 항목은 다음 step에서 구현한다.

## 검증 결과

성공:

```bash
./gradlew.bat compileJava
./gradlew.bat bootJar
```

실패/미실행:

- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 다음 step 후보

- STOMP CONNECT에서 Access Token 검증
- WebSocket 세션에 사용자 Principal 연결
- SUBSCRIBE `/topic/projects/{projectId}/tasks` 시 owner 권한 검증

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "추가한 파일" 목록 전체 삭제
- `TaskService.java`에서 TaskEventPublisher 의존성과 publish 호출 제거
- `docs/websocket-spec.md`, `docs/architecture.md`, `docs/test-result.md`에서 STEP-5 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-6` 제거
- `prompt/step_report.md`의 `STEP-5` 제거

STEP-1 Auth, STEP-2 Project CRUD, STEP-3 Task Basic CRUD, STEP-4 Task Move/Reorder는 이 step의 복구 대상이 아니다.

---

# STEP-6 WebSocket Security

## 목적

WebSocket 연결과 프로젝트별 실시간 구독에 REST API와 같은 인증/인가 기준을 적용했다. CONNECT에서는 Access Token을 검증하고, SUBSCRIBE에서는 projectId owner 권한을 확인한다.

## 구현 범위

- STOMP CONNECT JWT 검증
- WebSocket 세션 Principal 연결
- SUBSCRIBE destination 검증
- `/topic/projects/{projectId}/tasks` projectId 추출
- projectId owner 권한 검증
- WebSocket inbound channel interceptor 등록

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/config/WebSocketConfig.java`
  - inbound channel interceptor 등록
- `backend/src/main/java/com/example/collaboration/project/ProjectRepository.java`
  - `existsByIdAndOwnerId` 추가
- `docs/websocket-spec.md`
  - WebSocket 보안 구현 완료 상태 반영
- `docs/architecture.md`
  - CONNECT/SUBSCRIBE 보안 구조 반영
- `docs/test-result.md`
  - WebSocket 보안 구현 후 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-7` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-6` 복구 기록 추가

## 주요 정책

- CONNECT 요청에는 `Authorization: Bearer {accessToken}` STOMP native header가 필요하다.
- Access Token 검증에 성공하면 `UserPrincipal`을 WebSocket Principal로 설정한다.
- SUBSCRIBE destination이 `/topic/projects/{projectId}/tasks`이면 projectId owner 권한을 확인한다.
- MVP에서는 `project.owner_id == currentUser.id`인 경우에만 구독을 허용한다.
- 다른 destination은 현재 별도 권한 검증 없이 통과한다.

## 검증 결과

성공:

```bash
./gradlew.bat bootJar
```

비고:

- `bootJar`가 `compileJava`를 포함해 실행되었고 성공했다.
- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 다음 step 후보

- 백엔드 통합 점검
- DB 마이그레이션/DDL 정리
- 프론트엔드 스캐폴딩 시작

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java` 삭제
- `WebSocketConfig.java`에서 inbound channel interceptor 의존성과 등록 제거
- `ProjectRepository.java`에서 `existsByIdAndOwnerId` 제거
- `docs/websocket-spec.md`, `docs/architecture.md`, `docs/test-result.md`에서 STEP-6 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-7` 제거
- `prompt/step_report.md`의 `STEP-6` 제거

STEP-1부터 STEP-5까지의 구현은 이 step의 복구 대상이 아니다.

---

# STEP-7 Lombok Entity Refactor

## 목적

이미 의존성에 포함된 Lombok 사용 기준을 문서화하고, Entity의 반복 getter와 JPA 기본 생성자를 Lombok으로 줄였다.

## 구현 범위

- Lombok 사용 기준 문서화
- User Entity Lombok 적용
- Project Entity Lombok 적용
- Task Entity Lombok 적용
- DTO record 유지 결정

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/user/User.java`
  - `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)` 추가
  - 수동 getter와 protected 기본 생성자 제거
- `backend/src/main/java/com/example/collaboration/project/Project.java`
  - `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)` 추가
  - 수동 getter와 protected 기본 생성자 제거
- `backend/src/main/java/com/example/collaboration/task/Task.java`
  - `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)` 추가
  - 수동 getter와 protected 기본 생성자 제거
- `docs/architecture.md`
  - Lombok 기술 스택과 Entity/DTO 기준 추가
- `docs/db-design.md`
  - Entity 구현 기준 추가
- `prompt/AGENTS.md`
  - Lombok 사용 규칙 추가
- `docs/test-result.md`
  - 검증 결과 추가
- `prompt/additional_prompt.md`
  - `LEVEL-8` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-7` 복구 기록 추가

## 주요 정책

- Entity는 Lombok `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 사용한다.
- DTO는 Java `record`를 우선 사용한다.
- record로 충분한 DTO를 Lombok class로 바꾸지 않는다.
- Entity에는 setter를 남발하지 않고 상태 변경 메서드를 명시적으로 둔다.

## 검증 결과

성공:

```bash
./gradlew.bat bootJar
```

비고:

- `bootJar`가 `compileJava`를 포함해 실행되었고 성공했다.
- `./gradlew.bat test`는 STEP-1에서 확인된 Gradle/JUnit 테스트 클래스 로딩 이슈가 아직 남아 있어 이번 step에서 재검증 기준으로 사용하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `User.java`, `Project.java`, `Task.java`에서 Lombok import와 어노테이션 제거
- 세 Entity에 protected 기본 생성자와 수동 getter 복원
- `docs/architecture.md`, `docs/db-design.md`, `docs/test-result.md`에서 Lombok 반영분 제거
- `prompt/AGENTS.md`에서 Lombok 사용 규칙 제거
- `prompt/additional_prompt.md`의 `LEVEL-8` 제거
- `prompt/step_report.md`의 `STEP-7` 제거

STEP-1부터 STEP-6까지의 기능 구현은 이 step의 복구 대상이 아니다.

---

# STEP-8 Backend Integration Check

## 목적

프론트엔드 구현으로 넘어가기 전에 지금까지 구현한 백엔드 Auth, Project, Task, WebSocket 기능의 계약과 보안 설정을 점검했다. 테스트 실행 이슈도 짧게 재진단했다.

## 점검 범위

- API 문서와 Controller mapping 비교
- DB 문서와 Entity 주요 컬럼 비교
- Spring Security permit/authenticated 경로 확인
- WebSocket handshake, CONNECT, SUBSCRIBE 보안 흐름 확인
- Refresh Token cookie/Origin 정책 확인
- 사용되지 않는 코드 확인
- Gradle test 실패 원인 짧은 재진단

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/config/SecurityConfig.java`
  - `/ws` handshake endpoint permitAll 추가
- `backend/src/main/java/com/example/collaboration/task/Task.java`
  - 사용되지 않는 `updatePosition` 메서드 제거
- `docs/architecture.md`
  - WebSocket handshake는 permitAll, 인증은 STOMP CONNECT에서 수행한다는 정책 추가
- `docs/websocket-spec.md`
  - `/ws` handshake permitAll 정책 추가
- `docs/test-result.md`
  - 통합 점검 검증 결과와 `test --info` 실패 결과 추가
- `docs/troubleshooting.md`
  - Gradle 테스트 클래스 로딩 실패 진단 내용 보강
- `prompt/additional_prompt.md`
  - `LEVEL-9` 구현 흐름 기록
- `prompt/step_report.md`
  - `STEP-8` 복구 기록 추가

## 발견 사항

### WebSocket handshake

기존 Security 설정은 `/ws` handshake 요청도 인증 대상으로 볼 수 있었다. STOMP 인증은 CONNECT 단계에서 처리하므로 HTTP handshake는 permitAll로 열어야 한다.

적용:

```text
/ws permitAll
STOMP CONNECT Authorization Bearer token 검증
STOMP SUBSCRIBE projectId owner 권한 검증
```

### 테스트 실행 이슈

`./gradlew.bat test --info`로 재확인했지만 동일하게 `com.example.collaboration.CollaborationApplicationTests`에 대한 `ClassNotFoundException`이 발생했다.

확인 내용:

- OpenJDK 21 사용
- Gradle Java toolchain도 Java 21
- 테스트 class 파일은 생성됨
- `javap`로 테스트 class 조회 가능
- Gradle Test Executor 런타임에서만 class를 찾지 못함

판단:

- OpenJDK 21 자체 문제 가능성은 낮다.
- Spring Boot 4, Gradle 9, JUnit 6 조합 또는 테스트 런타임 classpath 문제로 보고 이번 step에서는 추가 추적을 중단했다.

## 검증 결과

성공:

```bash
./gradlew.bat compileJava
./gradlew.bat bootJar
```

실패:

```bash
./gradlew.bat test --info
```

실패 사유:

- Gradle Test Executor 런타임에서 `com.example.collaboration.CollaborationApplicationTests`를 찾지 못함

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `SecurityConfig.java`에서 `/ws` permitAll 설정 제거
- `Task.java`에 `updatePosition` 메서드 복원
- `docs/architecture.md`, `docs/websocket-spec.md`, `docs/test-result.md`, `docs/troubleshooting.md`에서 STEP-8 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-9` 제거
- `prompt/step_report.md`의 `STEP-8` 제거

STEP-1부터 STEP-7까지의 구현은 이 step의 복구 대상이 아니다.

---

# STEP-9 Frontend JavaScript Auth Scaffold

## 목적

프론트엔드 MVP 구현을 시작하기 위해 React JavaScript + Vite 기반 앱 골격과 Auth 흐름을 먼저 구성했다. 이번 step은 프로젝트/카드 보드 구현 전 단계이며, 로그인/회원가입/세션 복구/보호 라우트까지만 포함한다.

## 구현 기준

- React는 TypeScript가 아니라 JavaScript/JSX 기반으로 구현한다.
- Access Token은 브라우저 저장소가 아니라 메모리 상태로만 관리한다.
- Refresh Token은 백엔드의 HttpOnly Cookie 정책을 따른다.
- UI는 루트 `docs/ui-design-guide.md`의 TaskFlow 라이트 테마와 6px radius 기준을 우선한다.
- `prompt/reference-docs`의 UI 예시는 밀도, radius, 업무 화면 우선 원칙을 보조 기준으로 참고한다.

## 추가한 파일

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/index.html`
- `frontend/.env.example`
- `frontend/eslint.config.js`
- `frontend/vite.config.js`
- `frontend/src/main.jsx`
- `frontend/src/router.jsx`
- `frontend/src/config/env.js`
- `frontend/src/lib/api.js`
- `frontend/src/lib/tokenStore.js`
- `frontend/src/features/auth/authApi.js`
- `frontend/src/features/auth/AuthContext.js`
- `frontend/src/features/auth/AuthProvider.jsx`
- `frontend/src/features/auth/AuthLayout.jsx`
- `frontend/src/features/auth/LoginPage.jsx`
- `frontend/src/features/auth/SignupPage.jsx`
- `frontend/src/features/auth/ProtectedRoute.jsx`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`

## 수정한 설정 파일

- `.gitignore`
  - frontend 의존성 및 빌드 산출물이 커밋되지 않도록 `node_modules`, `.vite`, `dist` 패턴을 추가했다.

## 수정한 문서

- `docs/architecture.md`
  - 프론트엔드가 React JavaScript 기반임을 명시했다.
  - 실제 `frontend/src` 구조를 반영했다.
  - Access Token 메모리 관리 기준을 프론트엔드 설명에 보강했다.
- `docs/test-result.md`
  - frontend 의존성 설치, lint/build 결과를 추가했다.
  - TypeScript 잔여 설정에서 JavaScript로 전환한 실패 후 수정 기록을 추가했다.
- `docs/ai-usage.md`
  - 프론트엔드 Auth 스캐폴딩과 TypeScript 초안을 JavaScript로 전환한 사례를 기록했다.
- `prompt/additional_prompt.md`
  - `LEVEL-10` 구현 흐름 기록을 추가했다.
- `prompt/step_report.md`
  - `STEP-9` 복구 기록을 추가했다.

## 구현 내용

- Vite React 앱을 `frontend/`에 추가했다.
- Tailwind CSS v4 Vite plugin을 설정했다.
- React Router 기반 라우팅을 추가했다.
- `/`는 보호 라우트로 구성했다.
- `/auth/login`, `/auth/signup` 화면을 추가했다.
- `AuthProvider`에서 앱 초기화 시 `/api/auth/refresh`로 세션 복구를 시도한다.
- 로그인 성공 시 Access Token을 `tokenStore` 메모리에 저장한다.
- Axios 요청 interceptor에서 Bearer Access Token을 자동 첨부한다.
- Axios 응답 interceptor에서 401 응답 시 Access Token refresh 후 원 요청을 재시도한다.
- 로그아웃 시 `/api/auth/logout` 호출 후 메모리 Access Token과 사용자 상태를 제거한다.
- 아직 Project/Task/WebSocket 연동은 구현하지 않았다.

## 검증 결과

성공:

```bash
npm install
npm run lint
npm run build
npm run dev -- --host 127.0.0.1
```

비고:

- `npm install` 결과 취약점은 0건이었다.
- 최초 `npm run lint`는 `??=` 문법 파서 오류로 실패했으며, 일반 `if` 문으로 바꾼 뒤 성공했다.
- 최초 `npm run build`는 `index.html`이 `/src/main.tsx`를 참조해 실패했으며, `/src/main.jsx`로 수정한 뒤 성공했다.
- 개발 서버는 `http://127.0.0.1:5173`에서 200 응답을 확인했다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/` 디렉터리 전체 제거
- `docs/architecture.md`, `docs/test-result.md`, `docs/ai-usage.md`에서 STEP-9/LEVEL-10 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-10` 제거
- `prompt/step_report.md`의 `STEP-9` 제거

STEP-1부터 STEP-8까지의 백엔드 구현은 이 step의 복구 대상이 아니다.

---

# STEP-10 Frontend Dev Check Policy And Reference Docs Rename

## 목적

프론트엔드 화면 확인 방식과 참고 문서 디렉터리 이름을 정리했다. 사용자가 `npm run dev`를 직접 실행해 웹페이지를 확인하기로 했으므로, 이후 작업자는 화면 확인이 필요한 시점만 알려주고 임의로 dev server를 실행하지 않는 정책을 추가했다.

## 변경한 파일/디렉터리

- `prompt/docs/` -> `prompt/reference-docs/`
- `prompt/AGENTS.md`
- `docs/requirements.md`
- `docs/architecture.md`
- `docs/deployment.md`
- `docs/ai-usage.md`
- `prompt/reference-docs/ui-design-guide.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 변경 내용

- `prompt/AGENTS.md`의 Frontend 기술 스택을 `React JavaScript (JSX)`로 명시했다.
- `prompt/AGENTS.md`에 `npm run dev` 확인 정책을 추가했다.
- `prompt/AGENTS.md`의 문서 참고 규칙에 `prompt/reference-docs/`를 별도로 명시했다.
- 루트 `docs/requirements.md`에 TypeScript는 MVP 범위가 아니며 React JavaScript/JSX 기반으로 구현한다고 명시했다.
- 루트 `docs/architecture.md`, `docs/deployment.md`, `docs/ai-usage.md`의 React/Vite 표현을 React JavaScript 기준으로 보강했다.
- `prompt/reference-docs/ui-design-guide.md`의 프론트엔드 기술 기준을 React JavaScript + Vite로 맞췄다.
- 이전 step에서 실행했던 Vite dev server의 5173 포트 프로세스를 종료했다.

## 검증 결과

확인:

```bash
rg -n "prompt/docs|React/Vite|React \+ Vite|TypeScript|npm run dev" docs prompt -S
Get-NetTCPConnection -LocalPort 5173
```

비고:

- `prompt/docs` 경로는 `prompt/reference-docs`로 변경되었다.
- 루트 `docs`에는 React JavaScript/JSX 기반 구현 기준이 명시되었다.
- `TypeScript` 언급은 JavaScript로 전환했다는 기록이나 MVP 제외 기준 설명으로만 남아 있다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `prompt/reference-docs/`를 `prompt/docs/`로 다시 이름 변경
- `prompt/AGENTS.md`에서 `npm run dev` 확인 정책과 `prompt/reference-docs` 설명 제거
- `docs/requirements.md`, `docs/architecture.md`, `docs/deployment.md`, `docs/ai-usage.md`에서 React JavaScript 기준 보강분 제거
- `prompt/reference-docs/ui-design-guide.md`의 React JavaScript + Vite 표현을 이전 표현으로 복원
- `prompt/additional_prompt.md`의 `LEVEL-11` 제거
- `prompt/step_report.md`의 `STEP-10` 제거

STEP-1부터 STEP-9까지의 구현은 이 step의 복구 대상이 아니다.

---

# STEP-11 Local PostgreSQL Profile Setup

## 목적

개발환경에서 로컬 PostgreSQL을 사용해 백엔드를 실행할 수 있도록 Spring Boot local profile 설정 파일을 추가했다. 비밀번호가 포함되는 파일이므로 Git 추적에서 제외되도록 `.gitignore`를 함께 수정했다.

## 추가한 파일

- `backend/src/main/resources/application-local.properties`
  - `spring.datasource.url`
  - `spring.datasource.username`
  - `spring.datasource.password`
  - `spring.jpa.hibernate.ddl-auto=update`
  - `spring.jpa.properties.hibernate.format_sql=true`

비밀번호 값은 복구 기록에 적지 않는다. 실제 값은 로컬 전용 ignored 파일에만 둔다.

## 수정한 파일

- `.gitignore`
  - `application-local.properties`를 추가해 로컬 Spring profile 설정이 커밋되지 않도록 했다.

## 확인 내용

- `backend/build.gradle`에 PostgreSQL JDBC driver가 이미 포함되어 있음을 확인했다.

```gradle
runtimeOnly 'org.postgresql:postgresql'
```

## 검증 결과

성공:

```bash
git check-ignore -v backend\src\main\resources\application-local.properties
```

결과:

- `.gitignore`의 `application-local.properties` 규칙에 의해 해당 파일이 무시됨을 확인했다.

## 실행 방법

로컬 DB `taskflow`가 존재하고 PostgreSQL 계정 권한이 맞다면 다음 명령으로 실행한다.

```powershell
cd backend
.\gradlew.bat bootRun --args='--spring.profiles.active=local'
```

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `backend/src/main/resources/application-local.properties` 삭제
- `.gitignore`에서 `application-local.properties` 규칙 제거
- `prompt/additional_prompt.md`의 `LEVEL-12` 제거
- `prompt/step_report.md`의 `STEP-11` 제거

STEP-1부터 STEP-10까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-12 Local PostgreSQL Taskflow Schema Setup

## 목적

로컬 PostgreSQL에서 테이블을 `public` schema가 아니라 `taskflow` schema 아래에 생성하도록 local profile 설정을 변경했다.

## 수정한 파일

- `backend/src/main/resources/application-local.properties`
  - datasource URL에 `currentSchema=taskflow` 추가
  - `spring.jpa.properties.hibernate.default_schema=taskflow` 추가

해당 파일은 ignored 로컬 전용 파일이며, 실제 비밀번호 값은 기록하지 않는다.

## 필요한 DB 작업

pgAdmin Query Tool에서 관리자 계정으로 `taskflow` 데이터베이스에 접속한 뒤 아래 SQL을 실행해야 한다.

```sql
CREATE SCHEMA IF NOT EXISTS taskflow AUTHORIZATION haegil;
GRANT USAGE, CREATE ON SCHEMA taskflow TO haegil;
ALTER ROLE haegil SET search_path TO taskflow;
```

이미 schema가 있는데 owner가 다른 경우에는 다음 SQL을 추가로 사용할 수 있다.

```sql
ALTER SCHEMA taskflow OWNER TO haegil;
```

## 실행 방법

```powershell
cd backend
.\gradlew.bat bootRun --args='--spring.profiles.active=local'
```

정상 적용 시 Hibernate가 `taskflow.users`, `taskflow.projects`, `taskflow.tasks` 테이블을 생성한다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `application-local.properties`의 datasource URL에서 `?currentSchema=taskflow` 제거
- `spring.jpa.properties.hibernate.default_schema=taskflow` 제거
- `prompt/additional_prompt.md`의 `LEVEL-13` 제거
- `prompt/step_report.md`의 `STEP-12` 제거

STEP-1부터 STEP-11까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-13 Frontend Project API Integration

## 목적

프론트엔드 인증 스캐폴딩 이후 첫 업무 화면 구현으로, 로그인 사용자가 자신의 프로젝트 목록을 조회하고 프로젝트를 생성, 수정, 삭제, 선택할 수 있도록 대시보드에 Project REST API를 연결했다.

## 구현 범위

- 프로젝트 목록 조회
- 프로젝트 생성 폼
- 프로젝트 수정 폼
- 프로젝트 삭제 확인 및 삭제
- 현재 프로젝트 선택 상태
- 프로젝트 loading, empty, error 상태
- API 실패 시 에러 메시지와 재시도 버튼
- 선택 프로젝트 기준 보드 헤더 표시

카드 목록 조회, 카드 생성/수정/삭제, Drag & Drop, WebSocket 구독은 아직 구현하지 않았다.

## 추가한 파일

- `frontend/src/features/dashboard/projectApi.js`
  - `GET /api/projects`
  - `POST /api/projects`
  - `PUT /api/projects/{id}`
  - `DELETE /api/projects/{id}`

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
  - 프로젝트 목록 상태와 선택 상태 추가
  - 프로젝트 생성/수정/삭제 핸들러 추가
  - 프로젝트 생성/수정 폼 추가
  - 프로젝트 loading/empty/error UI 추가
  - 선택 프로젝트 기준 헤더와 프로젝트 수정/삭제 버튼 추가
- `frontend/src/styles.css`
  - 프로젝트 목록, 프로젝트 폼, 에러 패널, 헤더 액션 스타일 추가
  - 기존 6px radius, border 중심 SaaS UI 기준 유지
- `prompt/additional_prompt.md`
  - `LEVEL-14` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - Project API 연동 작업 기록 추가

## 주요 정책

- 새 패키지는 추가하지 않았다.
- 전역 상태 관리 라이브러리는 도입하지 않고 `DashboardPage` 내부 상태로 처리했다.
- Project API 계약은 기존 `docs/api-spec.md`와 백엔드 Controller를 기준으로 유지했다.
- 프로젝트 이름은 100자, 설명은 500자 제한을 프론트 입력에도 반영했다.
- 프로젝트 삭제는 브라우저 confirm으로 확인한 뒤 수행한다.
- 삭제된 프로젝트가 현재 선택된 프로젝트이면 남은 첫 프로젝트를 선택하고, 남은 프로젝트가 없으면 선택을 비운다.

## 검증 결과

초기 실패:

```bash
npm run lint
npm run build
```

실패 원인:

- `frontend/node_modules`가 없어 `eslint`, `vite` 실행 파일을 찾지 못했다.

복구:

```bash
npm install
```

결과:

- 194 packages 설치
- 취약점 0건

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- 프로젝트 선택 시 카드 목록 조회
- 카드 생성/수정/삭제 UI와 API 연동
- 카드 이동/정렬 UI와 API 연동
- dnd-kit 도입 여부 결정 및 Drag & Drop 구현
- STOMP 클라이언트 도입 여부 결정 및 WebSocket 이벤트 반영
- 실제 브라우저 화면 확인

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/projectApi.js` 삭제
- `frontend/src/features/dashboard/DashboardPage.jsx`를 STEP-12 이후 상태로 복원
- `frontend/src/styles.css`에서 프로젝트 목록/폼/에러 패널/헤더 액션 스타일 제거
- `prompt/additional_prompt.md`의 `LEVEL-14` 제거
- `prompt/step_report.md`의 `STEP-13` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-12까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-14 Frontend Task List And Create Integration

## 목적

프로젝트 선택 이후 실제 칸반 보드에 카드 목록을 표시하고, 각 컬럼에서 새 카드를 생성할 수 있도록 Task REST API를 프론트엔드에 연결했다.

## 구현 범위

- 선택 프로젝트의 카드 목록 조회
- TODO, DOING, DONE 컬럼별 카드 그룹화
- 컬럼 내부 position 기준 정렬
- 컬럼별 카드 생성 폼
- 카드 loading, empty, error 상태
- 카드 API 실패 시 재시도 버튼

카드 수정, 삭제, 상태 이동, Drag & Drop, WebSocket 이벤트 수신 반영은 아직 구현하지 않았다.

## 추가한 파일

- `frontend/src/features/dashboard/taskApi.js`
  - `GET /api/projects/{projectId}/tasks`
  - `POST /api/projects/{projectId}/tasks`

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
  - `tasks`, `activeTaskColumn`, `taskForm` 상태 추가
  - 선택 프로젝트 변경 시 카드 목록 조회 추가
  - status별 카드 그룹화와 position 정렬 추가
  - 컬럼별 카드 목록 렌더링 추가
  - 컬럼별 카드 생성 폼과 생성 핸들러 추가
  - 카드 loading/empty/error UI 추가
- `frontend/src/styles.css`
  - 카드 목록, 카드, 카드 생성 폼, 컬럼 footer, workspace alert 스타일 추가
- `prompt/additional_prompt.md`
  - `LEVEL-15` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - Task 목록/생성 연동 작업 기록 추가

## 주요 정책

- 새 패키지는 추가하지 않았다.
- Drag & Drop 라이브러리는 이번 step에서 도입하지 않았다.
- 카드 목록은 서버 응답을 프론트에서 status별로 그룹화하고 `position` 오름차순으로 정렬한다.
- 카드 생성 시 컬럼의 status를 명시해 백엔드에 전달한다.
- 카드 제목은 120자, 설명은 1000자 제한을 프론트 입력에 반영했다.
- 선택 프로젝트가 바뀌면 이전 카드 목록과 열린 카드 생성 폼을 초기화한다.

## 검증 결과

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- 카드 수정 UI와 `PUT /api/tasks/{id}` 연동
- 카드 삭제 UI와 `DELETE /api/tasks/{id}` 연동
- 카드 상태 이동 및 position 재계산 UI
- dnd-kit 도입 여부 결정 및 Drag & Drop 구현
- STOMP 클라이언트 도입 여부 결정 및 WebSocket 이벤트 반영
- 실제 브라우저에서 백엔드 연결 수동 테스트

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/taskApi.js` 삭제
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 Task 목록/생성 관련 상태, 핸들러, 렌더링 제거
- `frontend/src/styles.css`에서 카드 목록/카드/카드 생성 폼/workspace alert 스타일 제거
- `prompt/additional_prompt.md`의 `LEVEL-15` 제거
- `prompt/step_report.md`의 `STEP-14` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-13까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-15 Frontend Task Update And Delete Integration

## 목적

칸반 보드에서 기존 카드를 수정하고 삭제할 수 있도록 Task 수정/삭제 REST API를 프론트엔드에 연결했다.

## 구현 범위

- 카드별 수정 버튼
- 카드별 삭제 버튼
- 카드 인라인 수정 폼
- 카드 수정 저장/취소
- 카드 삭제 확인
- 수정 성공 시 해당 카드 상태 교체
- 삭제 성공 시 카드 목록에서 제거

카드 상태 이동, Drag & Drop, WebSocket 이벤트 수신 반영은 아직 구현하지 않았다.

## 수정한 파일

- `frontend/src/features/dashboard/taskApi.js`
  - `PUT /api/tasks/{id}` 추가
  - `DELETE /api/tasks/{id}` 추가
- `frontend/src/features/dashboard/DashboardPage.jsx`
  - `editingTaskId` 상태 추가
  - 카드 수정 시작/저장 핸들러 추가
  - 카드 삭제 핸들러 추가
  - 카드별 수정/삭제 아이콘 버튼 추가
  - 인라인 카드 수정 폼 추가
- `frontend/src/styles.css`
  - 카드 헤더, 카드 액션, 작은 아이콘 버튼, 인라인 수정 폼, 위험 텍스트 버튼 스타일 추가
- `prompt/additional_prompt.md`
  - `LEVEL-16` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - Task 수정/삭제 연동 작업 기록 추가

## 주요 정책

- 새 패키지는 추가하지 않았다.
- 카드 수정은 별도 라우트나 모달 없이 카드 내부 인라인 폼으로 처리했다.
- 카드 수정 요청은 title, description만 전달한다.
- 카드 제목은 120자, 설명은 1000자 제한을 유지했다.
- 카드 삭제는 브라우저 confirm으로 확인한 뒤 수행한다.
- 수정/삭제 실패 시 상단 작업 영역 alert로 에러 메시지를 표시한다.

## 검증 결과

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- 카드 상태 이동 및 position 재계산 UI
- dnd-kit 도입 여부 결정 및 Drag & Drop 구현
- STOMP 클라이언트 도입 여부 결정 및 WebSocket 이벤트 반영
- 실제 브라우저에서 백엔드 연결 수동 테스트

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/taskApi.js`에서 `updateTask`, `deleteTask` 제거
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 카드 수정/삭제 관련 상태, 핸들러, 버튼, 인라인 수정 폼 제거
- `frontend/src/styles.css`에서 카드 헤더/액션/작은 아이콘 버튼/인라인 수정 폼/위험 텍스트 버튼 스타일 제거
- `prompt/additional_prompt.md`의 `LEVEL-16` 제거
- `prompt/step_report.md`의 `STEP-15` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-14까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-16 Frontend Task Move And Reorder Integration

## 목적

Drag & Drop 도입 전 단계로, 새 패키지 없이 버튼 기반 카드 이동 UI를 구현해 카드 상태 변경과 position 재계산 API 흐름을 프론트엔드에 연결했다.

## 구현 범위

- 카드 왼쪽 컬럼 이동
- 카드 오른쪽 컬럼 이동
- 같은 컬럼 내 위로 이동
- 같은 컬럼 내 아래로 이동
- 컬럼별 카드 ID 배열 계산
- 프로젝트 단위 reorder API 연동
- 서버 응답 기준 카드 목록 갱신

dnd-kit 기반 Drag & Drop과 WebSocket 이벤트 수신 반영은 아직 구현하지 않았다.

## 수정한 파일

- `frontend/src/features/dashboard/taskApi.js`
  - `PATCH /api/projects/{projectId}/tasks/reorder` 호출 추가
- `frontend/src/features/dashboard/DashboardPage.jsx`
  - `groupTasksByStatus` helper 추가
  - 카드 이동 핸들러 추가
  - 카드별 왼쪽/오른쪽/위/아래 이동 버튼 추가
  - 이동 중 저장 상태와 에러 처리 추가
- `frontend/src/styles.css`
  - 카드 이동 버튼 영역 스타일 추가
- `prompt/additional_prompt.md`
  - `LEVEL-17` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - Task 이동/정렬 연동 작업 기록 추가

## 주요 정책

- 새 패키지는 추가하지 않았다.
- 이동 UI는 우선 버튼 기반으로 구현했다.
- 왼쪽/오른쪽 이동은 대상 컬럼의 마지막 위치로 카드를 옮긴다.
- 위/아래 이동은 같은 컬럼 내부에서 한 칸씩 위치를 바꾼다.
- 이동 요청은 프론트에서 전체 컬럼별 카드 ID 배열을 계산해 `PATCH /api/projects/{projectId}/tasks/reorder`로 전달한다.
- 서버 응답으로 받은 전체 카드 목록을 화면 상태에 반영한다.
- 이 구조는 이후 Drag & Drop 결과를 컬럼별 카드 ID 배열로 변환해 같은 API에 전달하는 방식으로 확장할 수 있다.

## 검증 결과

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- dnd-kit 도입 여부 결정 및 Drag & Drop 구현
- STOMP 클라이언트 도입 여부 결정 및 WebSocket 이벤트 반영
- 실제 브라우저에서 백엔드 연결 수동 테스트

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/taskApi.js`에서 `reorderProjectTasks` 제거
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 `groupTasksByStatus`, 카드 이동 핸들러, 이동 버튼 제거
- `frontend/src/styles.css`에서 카드 이동 버튼 영역 스타일 제거
- `prompt/additional_prompt.md`의 `LEVEL-17` 제거
- `prompt/step_report.md`의 `STEP-16` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-15까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-17 Frontend dnd-kit Drag And Drop Integration

## 목적

문서에 명시된 dnd-kit 기반 Drag & Drop을 칸반 보드에 연결했다. 기존 버튼 기반 이동에서 사용하던 프로젝트 단위 reorder API 흐름을 유지해, 드래그 결과도 같은 저장 경로를 사용하도록 구현했다.

## 구현 범위

- dnd-kit 패키지 설치
- 카드 drag handle 추가
- 카드 draggable 설정
- 컬럼 droppable 설정
- 카드 droppable 설정
- 카드 위 드롭 시 해당 카드 위치로 이동
- 빈 컬럼 영역 드롭 시 해당 컬럼 마지막 위치로 이동
- 드래그 완료 시 컬럼별 카드 ID 배열 계산
- `PATCH /api/projects/{projectId}/tasks/reorder` API 재사용
- 드래그 중 카드와 드롭 대상 컬럼 시각 상태 표시

WebSocket 이벤트 수신 반영은 아직 구현하지 않았다.

## 추가/수정한 의존성

- `frontend/package.json`
  - `@dnd-kit/core`
  - `@dnd-kit/sortable`
  - `@dnd-kit/utilities`
- `frontend/package-lock.json`
  - dnd-kit 설치 결과 반영

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
  - `DndContext`와 pointer sensor 추가
  - `DroppableColumn` 컴포넌트 추가
  - `DraggableTaskCard` 컴포넌트 추가
  - drag handle 추가
  - `handleDragEnd` 추가
  - 드롭 결과를 기존 `handleMoveTask`로 연결
- `frontend/src/styles.css`
  - 드롭 대상 컬럼 hover 상태 스타일 추가
  - 드래그 중 카드 스타일 추가
  - drag handle 스타일 추가
  - 카드 제목 행 레이아웃 추가
- `docs/screen-design.md`
  - Drag & Drop 호출 API를 `PATCH /api/projects/{projectId}/tasks/reorder`로 수정
  - 컬럼별 카드 ID 배열 기반 position 재계산 설명으로 수정
- `prompt/additional_prompt.md`
  - `LEVEL-18` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - dnd-kit Drag & Drop 연동 작업 기록 추가

## 주요 정책

- 카드 전체가 아니라 drag handle로만 드래그를 시작한다.
- 수정/삭제/이동 버튼은 기존 클릭 동작을 유지한다.
- 수정 중인 카드는 draggable을 비활성화한다.
- 저장 중에는 draggable을 비활성화한다.
- 드롭 위치 계산은 MVP 기준의 세로 단일 리스트 구조를 따른다.
- 드롭 결과 저장은 기존 reorder API를 사용한다.

## 검증 결과

설치:

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

결과:

- 5 packages 설치
- 취약점 0건

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- STOMP 클라이언트 도입 여부 결정 및 WebSocket 이벤트 반영
- 실제 브라우저에서 백엔드 연결 수동 테스트
- 드래그 UX 세부 조정

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/package.json`에서 dnd-kit 의존성 제거
- `frontend/package-lock.json`에서 dnd-kit 설치 결과 제거
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 dnd-kit import, `DndContext`, `DroppableColumn`, `DraggableTaskCard`, drag handle, `handleDragEnd` 제거
- `frontend/src/styles.css`에서 드롭 대상 컬럼/드래그 카드/drag handle/카드 제목 행 스타일 제거
- `docs/screen-design.md`의 Drag & Drop API 설명을 이전 상태로 복원
- `prompt/additional_prompt.md`의 `LEVEL-18` 제거
- `prompt/step_report.md`의 `STEP-17` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-16까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-18 Frontend WebSocket STOMP Task Event Integration

## 목적

백엔드가 발행하는 Task WebSocket 이벤트를 프론트엔드에서 구독하고, 같은 프로젝트 화면에 접속한 클라이언트가 카드 생성, 수정, 이동, 삭제를 실시간으로 반영할 수 있도록 연결했다.

## 구현 범위

- STOMP client 패키지 설치
- STOMP CONNECT Authorization header 설정
- 선택 프로젝트별 task topic 구독
- 프로젝트 변경 시 기존 연결 정리
- task event payload 파싱
- `TASK_CREATED` 반영
- `TASK_UPDATED` 반영
- `TASK_MOVED` 반영
- `TASK_DELETED` 반영
- projectId 불일치 이벤트 무시
- 실시간 연결 상태 표시
- STOMP 오류와 이벤트 파싱 오류 메시지 표시

## 추가/수정한 의존성

- `frontend/package.json`
  - `@stomp/stompjs`
- `frontend/package-lock.json`
  - STOMP client 설치 결과 반영

## 추가한 파일

- `frontend/src/features/dashboard/taskSocket.js`
  - `createTaskSocketClient`
  - `WS_BASE_URL` 기반 broker URL 사용
  - `tokenStore`의 Access Token을 STOMP CONNECT native header에 포함

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
  - `applyTaskEvent` helper 추가
  - 선택 프로젝트별 STOMP client lifecycle 추가
  - `/topic/projects/{projectId}/tasks` 구독 추가
  - 수신 이벤트를 task 상태에 반영
  - 실시간 연결 상태와 에러 상태 추가
- `frontend/src/styles.css`
  - 실시간 연결 상태 표시 UI 스타일 추가
- `prompt/additional_prompt.md`
  - `LEVEL-19` 구현 요약 추가
- `docs/test-result.md`
  - 이번 프론트엔드 검증 기록 추가
- `docs/ai-usage.md`
  - WebSocket/STOMP 연동 작업 기록 추가

## 주요 정책

- SockJS는 도입하지 않았다. 백엔드가 현재 `/ws` 순수 WebSocket STOMP endpoint를 제공하기 때문이다.
- Access Token은 기존 정책대로 localStorage/sessionStorage에 저장하지 않고 `tokenStore` 메모리 값을 사용한다.
- 구독 경로는 `/topic/projects/{projectId}/tasks`이다.
- 이벤트 처리 기준은 `taskId`이다.
- `TASK_CREATED`, `TASK_UPDATED`, `TASK_MOVED`는 task id 기준으로 추가 또는 교체한다.
- `TASK_DELETED`는 taskId 기준으로 제거한다.
- 현재 선택 프로젝트와 다른 projectId 이벤트는 무시한다.

## 검증 결과

설치:

```bash
npm install @stomp/stompjs
```

결과:

- 1 package 설치
- 취약점 0건

성공:

```bash
npm run lint
npm run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- 실제 브라우저 2개에서 실시간 생성/수정/이동/삭제 수동 테스트
- Access Token 만료 후 WebSocket 재연결 흐름 점검
- 배포 환경에서 `wss://` 연결 확인

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/package.json`에서 `@stomp/stompjs` 제거
- `frontend/package-lock.json`에서 STOMP client 설치 결과 제거
- `frontend/src/features/dashboard/taskSocket.js` 삭제
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 `applyTaskEvent`, STOMP lifecycle, 구독 처리, 실시간 상태 UI 제거
- `frontend/src/styles.css`에서 실시간 연결 상태 표시 UI 스타일 제거
- `prompt/additional_prompt.md`의 `LEVEL-19` 제거
- `prompt/step_report.md`의 `STEP-18` 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거

STEP-1부터 STEP-17까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-19 Backend Dockerfile For Render Deployment

## 목적

Render 서비스 생성 화면에서 Java runtime 선택지가 보이지 않는 경우를 대비해, 백엔드를 Docker runtime으로 배포할 수 있도록 `backend/Dockerfile`을 추가했다.

## 추가한 파일

- `backend/Dockerfile`

## 수정한 파일

- `docs/deployment.md`
  - Render backend 배포 절차를 Docker 기준으로 수정
- `prompt/additional_prompt.md`
  - `LEVEL-20` 구현 요약 추가

## Dockerfile 구성

- build stage
  - base image: `eclipse-temurin:21-jdk`
  - Gradle wrapper와 build 설정 파일을 먼저 복사
  - `chmod +x ./gradlew`
  - `./gradlew --no-daemon dependencies`
  - `src` 복사 후 `./gradlew --no-daemon bootJar`
- runtime stage
  - base image: `eclipse-temurin:21-jre`
  - build stage의 jar를 `app.jar`로 복사
  - `EXPOSE 8080`
  - `java -jar app.jar`

## Render 설정 기준

```text
Runtime: Docker
Root Directory: backend
Dockerfile Path: ./Dockerfile
```

## 검증 결과

성공:

```bash
./gradlew.bat --no-daemon bootJar
```

결과:

- Spring Boot jar 생성 성공

로컬 Docker build는 이번 step에서 실행하지 않았다.

## 남은 작업

- Render에서 Docker build 확인
- Supabase 운영 DB 연결 확인
- Vercel 배포 후 `FRONTEND_ORIGIN`, refresh cookie 설정 변경

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `backend/Dockerfile` 삭제
- `docs/deployment.md`의 Render Docker 배포 절차를 이전 Gradle command 기준으로 복원
- `prompt/additional_prompt.md`의 `LEVEL-20` 제거
- `prompt/step_report.md`의 `STEP-19` 제거

STEP-1부터 STEP-18까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-20 Frontend Blueprint Dashboard UI

## 목적

`prompt/reference-docs/collaboration_tool_blueprint.png`의 화면 밀도와 정보 구조를 참고해 TaskFlow 대시보드를 더 완성도 있는 SaaS 협업툴 화면으로 개편했다. 기능 계약은 기존 MVP 범위를 유지하고, 미구현 협업 기능은 비활성 또는 빈 상태 UI로 표시했다.

## 구현 범위

- 좌측 아이콘 레일 추가
- workspace 사이드바 시각 구조 개선
- 상단 검색/명령 입력 영역 추가
- 프로젝트 헤더에 private badge와 비활성 초대 버튼 추가
- 현재 카드 데이터 기반 KPI 카드 추가
- 보드 탭/툴바가 있는 board panel 구성
- 우측 보조 패널 추가
- 최근 카드 목록 표시
- 협업 상태와 실시간 채널 상태 표시
- 태블릿/모바일 반응형 재정리

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
  - 청사진형 레이아웃 구조 추가
  - 실제 카드 데이터 기반 `dashboardStats`, `recentTasks` 계산 추가
  - 기존 프로젝트/카드 CRUD, Drag & Drop, WebSocket 상태 로직 유지
- `frontend/src/styles.css`
  - 아이콘 레일, 상단바, 지표 카드, 보드 패널, 우측 보조 패널 스타일 추가
  - 데스크탑/태블릿/모바일 반응형 스타일 보강
- `docs/screen-design.md`
  - 청사진형 공통 레이아웃과 비활성 확장 UI 정책 반영
- `docs/test-result.md`
  - lint/build 검증 결과와 실패 후 수정 기록 추가
- `docs/ai-usage.md`
  - 청사진 기반 UI 개편과 검증 오류 해결 기록 추가
- `prompt/additional_prompt.md`
  - `LEVEL-21` 구현 요약 추가
- `prompt/step_report.md`
  - `STEP-20` 복구 기록 추가

## 주요 정책

- 새 패키지는 추가하지 않았다.
- 검색, 알림, 도움말, 초대, 필터, 타임라인, 리스트, 리포트는 기능 구현 없이 비활성 UI로 표시했다.
- 미구현 협업 기능에 대해 임시 mock 사용자나 가짜 활동 데이터를 넣지 않았다.
- 진행률과 상태별 지표는 현재 `tasks` 상태에서 계산한다.
- 최근 카드 패널은 실제 카드의 `updatedAt` 또는 `createdAt` 기준으로 표시한다.
- MVP 기능인 프로젝트/카드 CRUD, Drag & Drop, STOMP 이벤트 반영 흐름은 유지했다.

## 검증 결과

초기 실패:

```bash
npm run lint
```

실패 원인:

- Windows PowerShell 실행 정책으로 `npm.ps1` 실행이 차단되었다.

재실행:

```bash
npm.cmd run lint
```

초기 실패:

- JSX closing tag 불일치 1건이 발생했다.

수정:

- 우측 보조 패널의 `aside.insight-panel` 닫는 태그를 바로잡았다.

성공:

```bash
npm.cmd run lint
npm.cmd run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 남은 작업

- 사용자가 브라우저에서 실제 청사진 기준 화면 비율과 모바일 반응형을 확인해야 한다.
- 필요 시 우측 보조 패널의 정보 밀도와 보드 컬럼 폭을 화면 캡처 기준으로 조정한다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`에서 아이콘 레일, topbar, metrics, board toolbar, insight panel, 관련 helper와 import 제거
- `styles.css`에서 icon rail, topbar, metrics, board panel, insight panel, 관련 반응형 스타일 제거
- `docs/screen-design.md`에서 청사진형 레이아웃 반영분 제거
- `docs/test-result.md`, `docs/ai-usage.md`에서 이번 step 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-21` 제거
- `prompt/step_report.md`의 `STEP-20` 제거

STEP-1부터 STEP-19까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-21 Auth Input Validation

## 목적

회원가입과 로그인에서 이메일/비밀번호 입력 정책을 백엔드와 프론트엔드 양쪽에 적용했다. 프론트 검증은 사용자 피드백과 불필요한 요청 방지를 담당하고, 백엔드 검증은 우회 요청을 차단한다.

## 구현 범위

- 회원가입 이메일 형식 검증 메시지 추가
- 회원가입 비밀번호 8자 이상 검증
- 회원가입 비밀번호 허용 문자 검증
- 로그인 이메일 형식 검증 메시지 추가
- 로그인 비밀번호 8자 이상 및 허용 문자 검증
- 백엔드 validation 실패 메시지 응답 개선
- 프론트 인증 폼 공통 검증 helper 추가
- 회원가입/로그인 제출 전 검증 추가
- password input `pattern`, `title` 추가

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/auth/dto/SignupRequest.java`
  - 이메일 메시지와 비밀번호 `@Size`, `@Pattern` 정책 추가
- `backend/src/main/java/com/example/collaboration/auth/dto/LoginRequest.java`
  - 이메일 메시지와 비밀번호 `@Size`, `@Pattern` 정책 추가
- `backend/src/main/java/com/example/collaboration/common/GlobalExceptionHandler.java`
  - validation 실패 시 첫 번째 필드 오류 메시지 응답
- `frontend/src/features/auth/authValidation.js`
  - 이메일/비밀번호 공통 검증 helper 추가
- `frontend/src/features/auth/SignupPage.jsx`
  - 제출 전 검증과 password pattern/title 추가
- `frontend/src/features/auth/LoginPage.jsx`
  - 제출 전 검증과 password pattern/title 추가
- `docs/requirements.md`
  - 인증 입력 조건 수정
- `docs/api-spec.md`
  - Auth 예시 비밀번호와 정책 설명 수정
- `docs/ai-usage.md`
  - Auth 유효성 강화 기록 추가
- `prompt/additional_prompt.md`
  - `LEVEL-22` 구현 요약 추가
- `prompt/step_report.md`
  - `STEP-21` 복구 기록 추가

## 주요 정책

- 이메일은 브라우저와 백엔드 모두 이메일 형식으로 검증한다.
- 비밀번호는 8자 이상 100자 이하로 제한한다.
- 비밀번호 허용 문자는 영문 대소문자, 숫자, `!@#$%^&*`이다.
- 로그인에도 같은 비밀번호 형식 검증을 적용한다.
- 서버 validation 메시지를 클라이언트가 표시할 수 있도록 구체 메시지를 응답한다.

## 검증 결과

성공:

```bash
./gradlew.bat --no-daemon bootJar
npm.cmd run lint
npm.cmd run build
```

결과:

- Spring Boot jar 생성 성공
- ESLint 통과
- Vite production build 성공

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `SignupRequest.java`, `LoginRequest.java`에서 추가한 validation 메시지와 password pattern 제거
- `GlobalExceptionHandler.java`의 validation message 추출 helper 제거
- `frontend/src/features/auth/authValidation.js` 삭제
- `SignupPage.jsx`, `LoginPage.jsx`에서 제출 전 검증과 password pattern/title 제거
- `docs/requirements.md`, `docs/api-spec.md`, `docs/ai-usage.md`에서 이번 step 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-22` 제거
- `prompt/step_report.md`의 `STEP-21` 제거

STEP-1부터 STEP-20까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-22 Frontend Dark Mode

## 목적

TaskFlow UI에 라이트/다크 테마 전환 기능을 추가했다. 인증 토큰 저장 정책은 유지하고, 테마 선택값만 UI preference로 저장한다.

## 구현 범위

- 전역 테마 컨텍스트 추가
- 앱 진입점에 ThemeProvider 연결
- OS 선호 테마 기반 초기값 설정
- localStorage 기반 테마 선택 유지
- 로그인/회원가입 화면 테마 토글
- 대시보드 상단 테마 토글
- 라이트/다크 CSS 변수 추가
- 밝은 배경 하드코딩을 테마 토큰으로 치환
- 다크모드 관련 문서 업데이트

## 추가한 파일

- `frontend/src/features/theme/ThemeContext.js`
- `frontend/src/features/theme/ThemeProvider.jsx`

## 수정한 파일

- `frontend/src/main.jsx`
  - `ThemeProvider` 연결
- `frontend/src/features/auth/AuthLayout.jsx`
  - 인증 화면 테마 토글 추가
- `frontend/src/features/dashboard/DashboardPage.jsx`
  - 대시보드 상단 테마 토글 추가
- `frontend/src/styles.css`
  - 라이트/다크 테마 토큰과 토글 스타일 추가
  - 주요 패널/입력/카드/컬럼/상태 배경을 토큰 기반으로 수정
- `docs/requirements.md`
  - 다크모드 요구사항 추가, MVP 제외 범위에서 제거
- `docs/ui-design-guide.md`
  - 다크 테마 토큰과 저장 정책 추가
- `docs/screen-design.md`
  - 테마 전환 화면 정책 추가
- `docs/architecture.md`
  - UI 테마 상태와 theme 폴더 구조 반영
- `docs/test-result.md`
  - 다크모드 검증 기록 추가
- `docs/ai-usage.md`
  - 다크모드 AI 활용 기록 추가
- `prompt/additional_prompt.md`
  - `LEVEL-23` 구현 요약 추가
- `prompt/step_report.md`
  - `STEP-22` 복구 기록 추가

## 주요 정책

- 테마 값은 `light` 또는 `dark`만 사용한다.
- 저장된 테마가 없으면 `prefers-color-scheme: dark` 여부를 초기값으로 사용한다.
- 테마 선택값은 `localStorage`의 `taskflow-theme`에 저장한다.
- Access Token은 계속 메모리 상태에만 저장한다.
- 다크모드는 CSS 변수 기반으로 처리하며 별도 라이브러리를 추가하지 않았다.

## 검증 결과

성공:

```bash
npm.cmd run lint
npm.cmd run build
```

결과:

- ESLint 통과
- Vite production build 성공

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/theme/ThemeContext.js`, `ThemeProvider.jsx` 삭제
- `main.jsx`에서 `ThemeProvider` 제거
- `AuthLayout.jsx`, `DashboardPage.jsx`에서 테마 토글 import와 렌더링 제거
- `styles.css`에서 dark theme tokens, theme-toggle 스타일, 토큰 치환분을 이전 상태로 복원
- `docs/requirements.md`, `docs/ui-design-guide.md`, `docs/screen-design.md`, `docs/architecture.md`, `docs/test-result.md`, `docs/ai-usage.md`의 다크모드 반영분 제거
- `prompt/additional_prompt.md`의 `LEVEL-23` 제거
- `prompt/step_report.md`의 `STEP-22` 제거

STEP-1부터 STEP-21까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-23 README And Documentation Rule

## 목적

프로젝트를 처음 보는 사람이 현재 기능, 실행 방법, 배포 방법, DB 초기화 방법, 알려진 이슈를 README만 보고 파악할 수 있도록 루트 README를 작성했다. 또한 앞으로 실제 서비스 관점의 기능/운영 변경이 있을 때 README도 함께 갱신하는 규칙을 추가했다.

## 구현 범위

- 루트 `README.md` 작성
- 현재 구현된 기능과 UI만 있는 기능 분리
- 기술 스택 정리
- 프로젝트 구조 정리
- 프론트/백엔드 환경변수 정리
- Supabase 초기 스키마 SQL 포함
- 로컬 실행 방법 정리
- 검증 명령 정리
- API/WebSocket 요약 정리
- Render/Vercel 배포 방법 정리
- 알려진 이슈와 로드맵 정리
- README 동기화 규칙 추가
- AI 활용 기록 업데이트

## 추가한 파일

- `README.md`

## 수정한 파일

- `prompt/AGENTS.md`
  - 기능, 실행 방법, 배포 방법, 환경변수, 알려진 이슈가 바뀌면 README도 함께 업데이트하는 규칙 추가
- `docs/ai-usage.md`
  - README 작성 기록 추가
- `prompt/additional_prompt.md`
  - `LEVEL-24` 구현 요약 추가
- `prompt/step_report.md`
  - `STEP-23` 복구 기록 추가

## 주요 정책

- README는 실제 서비스 가능 범위와 미구현 UI를 분리해서 설명한다.
- Supabase 초기 테이블 생성 SQL을 README에 포함해 배포 재현성을 높인다.
- 현재 Spring Boot 백엔드가 인증/인가를 처리하므로 MVP DB 초기화 기준은 RLS 없이 생성하는 것으로 안내한다.
- 이후 새 기능, 실행/배포 방식, 환경변수, 알려진 이슈가 바뀌면 README도 함께 업데이트한다.

## 검증 결과

- 문서 추가/수정 작업이므로 빌드 명령은 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `README.md` 삭제
- `prompt/AGENTS.md`에서 README 동기화 규칙 제거
- `docs/ai-usage.md`에서 README 작성 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-24` 제거
- `prompt/step_report.md`의 `STEP-23` 제거

STEP-1부터 STEP-22까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-24 Korean README

## 목적

루트 README를 한국어 포트폴리오/제출 문서 흐름에 맞게 전환했다.

## 구현 범위

- 기존 영문 README를 한국어로 교체
- 명령어, 경로, 환경변수, API path, SQL은 그대로 유지
- 현재 서비스 가능 기능과 미구현 UI 구분 유지
- Supabase 초기 스키마, 로컬 실행, 검증, 배포, 알려진 이슈, 향후 계획 섹션 유지

## 수정한 파일

- `README.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- 문서 번역 작업이므로 빌드 명령은 실행하지 않았다.
- `README.md` 상단 내용을 UTF-8로 읽어 한국어 전환을 확인했다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `README.md`를 STEP-23의 영문 README 상태로 복원
- `docs/ai-usage.md`에서 README 한국어 전환 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-25` 제거
- `prompt/step_report.md`의 `STEP-24` 제거

STEP-1부터 STEP-23까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-25 Roadmap Documentation

## 목적

현재 MVP 이후 다음에 구현할 작업을 우선순위와 범위 기준으로 정리했다. 바로 필요한 운영/제출 완성도 작업과 장기 협업 확장 작업을 분리해 다음 구현 순서를 판단하기 쉽게 만들었다.

## 구현 범위

- `docs/roadmap.md` 추가
- P0 운영/제출 완성도 작업 정리
- P1 MVP 사용성 개선 작업 정리
- P2 협업 기능 확장 작업 정리
- P3 장기 고도화 작업 정리
- 추천 구현 순서 정리
- 구현 시 문서 업데이트 기준 정리
- README 문서 목록과 향후 계획에 roadmap 반영
- AI 활용 기록과 prompt 기록 업데이트

## 추가한 파일

- `docs/roadmap.md`

## 수정한 파일

- `README.md`
  - 문서 목록과 향후 계획에 `docs/roadmap.md` 추가
- `docs/ai-usage.md`
  - roadmap 작성 기록 추가
- `prompt/additional_prompt.md`
  - `LEVEL-26` 구현 요약 추가
- `prompt/step_report.md`
  - `STEP-25` 복구 기록 추가

## 주요 정책

- 다음 구현 후보는 P0, P1, P2, P3로 나눈다.
- P0는 실제 서비스 운영과 제출 완성도에 필요한 작업으로 둔다.
- P1은 현재 비활성 UI를 실제 기능으로 연결하거나 사용성을 개선하는 작업으로 둔다.
- P2는 협업 도메인 확장으로 둔다.
- P3는 장기 고도화와 운영 편의 기능으로 둔다.

## 검증 결과

- 문서 추가/수정 작업이므로 빌드 명령은 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `docs/roadmap.md` 삭제
- `README.md`에서 roadmap 문서 링크와 향후 계획 설명 제거
- `docs/ai-usage.md`에서 roadmap 작성 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-26` 제거
- `prompt/step_report.md`의 `STEP-25` 제거

STEP-1부터 STEP-24까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-26 Partial Manual Test Record

## 목적

사용자가 실제 배포 환경에서 확인한 Supabase 스키마 초기화, 회원가입, 메인 페이지 진입 결과를 테스트 문서에 반영했다. 아직 직접 확인되지 않은 기능은 성공으로 처리하지 않고 남은 확인 항목으로 분리했다.

## 구현 범위

- 수동 테스트 시나리오 T-01 회원가입 성공 처리
- 수동 테스트 시나리오 T-03 로그인/보드 진입 성공 처리
- 배포 환경 수동 확인 기록 추가
- 남은 수동 확인 항목 표 추가
- README 알려진 이슈 문구 조정
- roadmap P0-01, P0-02 상태 문구 조정
- AI 활용 기록과 prompt 기록 업데이트

## 수정한 파일

- `docs/test-result.md`
- `README.md`
- `docs/roadmap.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 사용자가 확인한 항목만 성공으로 기록한다.
- 아직 확인하지 않은 프로젝트/카드/WebSocket/토큰/테마 시나리오는 남은 확인 항목으로 둔다.
- 수동 테스트 결과는 포트폴리오 증거 자료이므로 실제 확인 여부를 구분한다.

## 검증 결과

- 문서 수정 작업이므로 빌드 명령은 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `docs/test-result.md`의 T-01/T-03 성공 처리와 배포 환경 수동 확인 기록, 남은 수동 확인 항목 제거
- `README.md` 알려진 이슈 문구를 이전 상태로 복원
- `docs/roadmap.md`의 P0-01/P0-02 문구를 이전 상태로 복원
- `docs/ai-usage.md`에서 수동 테스트 일부 반영 기록 제거
- `prompt/additional_prompt.md`의 `LEVEL-27` 제거
- `prompt/step_report.md`의 `STEP-26` 제거

STEP-1부터 STEP-25까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-27 UI Feature Activation

## 목적

MVP 이후 단계로 넘어가며 대시보드 UI에 이미 노출되어 있던 검색, 필터, 카드 상세/편집, 삭제 확인, 우측 보조 패널 기능을 실제 동작으로 연결했다.

## 구현 범위

- 상단 검색 입력을 카드 제목/설명 검색으로 연결
- TODO/DOING/DONE 상태 필터 칩 추가
- 검색어와 상태 필터 조합 결과 표시
- 필터 결과 개수와 필터 초기화 액션 추가
- 검색/필터 적용 중 카드 Drag & Drop 비활성화
- 우측 카드 상세 패널 추가
- 카드 상세 패널 안에서 카드 제목/설명 편집
- 카드와 프로젝트 삭제 확인 모달 추가
- `window.confirm` 제거
- 우측 패널의 최근 카드가 필터 결과를 기준으로 표시되도록 변경
- 최근 카드 클릭 시 카드 상세 패널 선택 연동
- 보드 탐색 상태와 실시간 채널 상태 보조 정보 개선

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/requirements.md`
- `docs/screen-design.md`
- `docs/ui-design-guide.md`
- `docs/roadmap.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 검색과 상태 필터는 새 백엔드 API 없이 현재 선택 프로젝트의 카드 목록을 클라이언트에서 필터링한다.
- 필터 적용 중에는 숨겨진 카드의 position 충돌을 막기 위해 Drag & Drop 이동을 막는다.
- 카드 편집은 보드 내부 인라인 폼 대신 우측 상세 패널에서 처리한다.
- 삭제 확인은 브라우저 기본 confirm 대신 앱 내부 모달로 처리한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- `docs/test-result.md`에 UI 노출 기능 1차 구현 검증 기록을 추가했다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/DashboardPage.jsx`에서 검색/필터 상태, 우측 카드 상세 편집, 삭제 확인 모달, 우측 패널 개선 로직 제거
- `frontend/src/styles.css`에서 검색/필터/카드 상세/삭제 모달 관련 스타일 제거
- `README.md`에서 검색/필터/상세 편집/삭제 모달 구현 설명 제거
- `docs/requirements.md`에서 F-17~F-21 및 관련 처리 조건 제거
- `docs/screen-design.md`, `docs/ui-design-guide.md`, `docs/roadmap.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-28` 제거
- `prompt/step_report.md`의 `STEP-27` 제거

STEP-1부터 STEP-26까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-28 Drag Only Card Movement And Create Deduplication

## 목적

카드 위치 변경 UI를 Drag & Drop 중심으로 정리하고, 카드 생성 직후 화면에 같은 카드가 두 번 표시되는 문제를 수정했다.

## 구현 범위

- 카드 이동용 왼쪽/오른쪽/위/아래 화살표 버튼 제거
- `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` icon import 제거
- 카드 내 이동 버튼 영역 스타일 제거
- 카드에 `드래그해서 위치 변경` 힌트 추가
- 카드 생성 응답 반영을 append에서 taskId 기준 upsert로 변경
- StrictMode 유지
- 요구사항, 화면 설계, UI 가이드, 테스트 결과, AI 활용 기록, prompt 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/requirements.md`
- `docs/screen-design.md`
- `docs/ui-design-guide.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 카드 이동은 Drag & Drop으로만 제공한다.
- 검색 또는 상태 필터가 적용된 상태에서는 숨겨진 카드의 position 충돌을 막기 위해 Drag & Drop을 비활성화한다.
- 카드 생성 후 REST 응답과 WebSocket `TASK_CREATED` 이벤트가 어떤 순서로 도착해도 같은 taskId는 한 번만 화면에 반영한다.
- StrictMode 자체가 원인이라고 단정하지 않고, 화면 상태 반영을 idempotent하게 처리한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- `docs/test-result.md`에 카드 이동 UI 정리 및 생성 중복 표시 수정 검증 기록을 추가했다.
- 후속 UI 조정으로 드래그 중 카드 z-index를 1000으로 높이고 box-shadow를 추가했다.
- 후속 UI 조정 후 `npm.cmd run lint`, `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/features/dashboard/DashboardPage.jsx`에 카드 이동 화살표 import와 버튼 영역을 복원
- `frontend/src/features/dashboard/DashboardPage.jsx`에서 `upsertTask` 기반 생성 응답 반영을 이전 append 방식으로 복원
- `frontend/src/styles.css`에서 `.task-move-actions` 스타일 복원 및 `.drag-hint` 제거
- `docs/requirements.md`, `docs/screen-design.md`, `docs/ui-design-guide.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-29` 제거
- `prompt/step_report.md`의 `STEP-28` 제거

STEP-1부터 STEP-27까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-29 Refresh Recovery And Task Query Fix

## 목적

배포 환경에서 새로고침 시 로그인 상태가 풀리고 `/api/auth/refresh` 401, `/api/projects/{projectId}/tasks` 500이 발생하는 문제를 점검하고 완화했다.

## 구현 범위

- 프론트엔드 refresh 요청 공유 promise 적용
- Axios 401 interceptor가 공유 refresh 로직을 사용하도록 단순화
- TaskRepository의 project owner 관계 경로를 명시적 property traversal로 변경
- TaskService repository 호출부 수정
- 배포 Cookie 설정 확인 기준 문서화
- 트러블슈팅 기록 추가
- 테스트 결과와 AI 활용 기록 업데이트

## 수정한 파일

- `frontend/src/lib/api.js`
- `backend/src/main/java/com/example/collaboration/task/TaskRepository.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `README.md`
- `docs/deployment.md`
- `docs/troubleshooting.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- Access Token은 계속 메모리 상태에만 저장한다.
- Refresh Token은 계속 HttpOnly Cookie와 DB 해시로 관리한다.
- refresh 요청이 동시에 여러 번 발생해도 하나의 요청을 공유한다.
- 배포 환경에서는 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, 실제 프론트엔드 도메인과 같은 `FRONTEND_ORIGIN`이 필요하다.
- Task owner 조건 쿼리는 `Project_Owner_Id` 형태로 관계 경로를 명시한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- `./gradlew.bat --no-daemon bootJar` 성공.
- `docs/test-result.md`에 Refresh Token 복구와 Task 조회 오류 수정 검증 기록을 추가했다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `frontend/src/lib/api.js`의 공유 refresh promise 변경을 이전 방식으로 복원
- `TaskRepository`의 `Project_Owner_Id` 메서드명을 이전 `ProjectOwnerId` 형태로 복원
- `TaskService`의 repository 호출부를 이전 메서드명으로 복원
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-30` 제거
- `prompt/step_report.md`의 `STEP-29` 제거

STEP-1부터 STEP-28까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-30 Intermittent Login Server Error Handling

## 목적

배포 환경에서 로그인 시 “서버 오류가 발생했습니다.”가 간헐적으로 표시되는 문제를 점검하고, Render/Supabase 환경에서 발생할 수 있는 DB connection 재사용 문제를 완화했다.

## 구현 범위

- Hikari connection pool 설정 추가
- DB pool 관련 환경변수 추가
- DB 예외 전용 `DataAccessException` handler 추가
- DB 예외를 503 `DATABASE_UNAVAILABLE` 응답으로 분리
- README와 배포 문서에 DB pool 설정과 JWT Secret 길이 기준 추가
- 트러블슈팅에 로그인 간헐적 서버 오류 항목 추가
- 테스트 결과와 AI 활용 기록 업데이트

## 수정한 파일

- `backend/src/main/resources/application.properties`
- `backend/src/main/java/com/example/collaboration/common/GlobalExceptionHandler.java`
- `README.md`
- `docs/deployment.md`
- `docs/troubleshooting.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- Supabase connection 제한을 고려해 기본 `DB_POOL_MAX_SIZE`는 5로 둔다.
- Render/Supabase 조합에서 오래된 idle connection 재사용을 줄이기 위해 `DB_POOL_MIN_IDLE=0`, `DB_MAX_LIFETIME_MS=840000`, `DB_KEEPALIVE_TIME_MS=300000` 기준을 둔다.
- 로그인 중 DB 예외가 발생하면 일반 500 대신 503 `DATABASE_UNAVAILABLE`로 응답한다.
- `JWT_SECRET`은 최소 32바이트 이상인 랜덤 문자열을 사용한다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- `docs/test-result.md`에 로그인 간헐적 서버 오류 대응 검증 기록을 추가했다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `application.properties`에서 `spring.datasource.hikari.*` 설정 제거
- `GlobalExceptionHandler`에서 `DataAccessException` import와 handler 제거
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-31` 제거
- `prompt/step_report.md`의 `STEP-30` 제거

STEP-1부터 STEP-29까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-31 Refresh Origin Configuration

## 목적

로컬 Vite 프론트엔드에서 Render 백엔드를 호출할 때 새로고침 후 `/api/auth/refresh`가 401을 반환하는 문제를 줄이기 위해 프론트엔드 origin 설정을 다중 값으로 처리했다.

## 구현 범위

- 쉼표 구분 `FRONTEND_ORIGIN` 파싱
- REST CORS allowed origins 다중 값 적용
- refresh/logout Origin/Referer 검증 다중 값 적용
- WebSocket endpoint allowed origins 다중 값 적용
- 로컬 Vite + Render 테스트용 Cookie/Origin 환경변수 문서화

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/config/FrontendOriginProperties.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/config/OriginValidator.java`
- `backend/src/main/java/com/example/collaboration/config/SecurityConfig.java`
- `backend/src/main/java/com/example/collaboration/config/WebSocketConfig.java`
- `README.md`
- `docs/deployment.md`
- `docs/troubleshooting.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/AGENTS.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- `FRONTEND_ORIGIN`은 단일 origin 또는 쉼표 구분 다중 origin을 허용한다.
- 로컬 프론트와 Render 백엔드 조합에서는 Render에 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, `FRONTEND_ORIGIN=http://localhost:5173`을 등록한다.
- Vercel 배포 후 로컬과 Vercel을 함께 허용하려면 `FRONTEND_ORIGIN=http://localhost:5173,https://your-vercel-app.vercel.app`처럼 나열한다.
- Access Token은 계속 메모리 상태에만 저장하고, Refresh Token은 HttpOnly Cookie와 DB 해시로 관리한다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `FrontendOriginProperties.java` 삭제
- `OriginValidator.java`, `SecurityConfig.java`, `WebSocketConfig.java`를 단일 `frontendOrigin` 문자열 사용 방식으로 복원
- `README.md`, `docs/deployment.md`, `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-32` 제거
- `prompt/step_report.md`의 `STEP-31` 제거

STEP-1부터 STEP-30까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-32 Per Operation Saving State

## 목적

대시보드에서 하나의 카드 또는 프로젝트 작업이 전체 보드 조작을 과하게 막지 않도록 저장/loading 상태를 작업 단위로 분리했다.

## 구현 범위

- 프로젝트 생성/수정 상태 분리
- 프로젝트 삭제 상태 분리
- 카드 생성 상태 분리
- 카드 수정 상태 분리
- 카드 삭제 상태 분리
- 카드 이동 저장 상태 분리
- 작업별 버튼 disabled와 표시 문구 조정
- roadmap, 테스트 결과, AI 활용 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 카드 생성은 `creatingTaskStatus`로 컬럼 단위 상태를 관리한다.
- 카드 수정은 `updatingTaskId`, 카드 삭제는 `deletingTaskId`, 카드 이동은 `movingTaskId`로 카드 ID 기준 상태를 관리한다.
- 프로젝트 생성/수정은 `isSubmittingProject`, 프로젝트 삭제는 `deletingProjectId`로 관리한다.
- 카드 이동 저장 중에는 중복 reorder 요청을 막기 위해 이동을 잠근다.
- 검색/필터 적용 중 Drag & Drop 비활성화 정책은 유지한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 작업별 상태를 이전 `isSavingProject`, `isSavingTask` 중심 구조로 복원
- 작업별 버튼 문구와 disabled 조건을 이전 전역 저장 상태 기준으로 복원
- `docs/roadmap.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-33` 제거
- `prompt/step_report.md`의 `STEP-32` 제거

STEP-1부터 STEP-31까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-33 Empty And Error State Actions

## 목적

대시보드의 빈 상태와 오류 상태가 단순 안내 문구에 머무르지 않고 사용자가 바로 다음 행동을 할 수 있도록 상태별 CTA를 추가했다.

## 구현 범위

- 프로젝트 없음 상태 CTA
- 프로젝트 미선택 상태 안내
- 검색/필터 결과 없음 상태 CTA
- 컬럼 카드 없음 상태 카드 추가 CTA
- WebSocket 연결 실패 상태 REST 재조회 CTA
- 관련 화면 설계, 로드맵, 테스트 결과, AI 활용 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/roadmap.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 프로젝트가 없으면 프로젝트 생성 버튼을 제공한다.
- 검색/필터 결과가 없으면 필터 초기화 버튼을 제공한다.
- 카드가 없는 컬럼에는 카드 추가 버튼을 제공한다.
- WebSocket 연결 실패는 실시간 기능 실패로만 보고, REST API 기반 카드 목록 새로고침 경로를 제공한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 `board-empty-state`, WebSocket 재조회 CTA, 컬럼 빈 상태 카드 추가 CTA 제거
- `styles.css`의 `.action-empty-panel`, `.status-action-row`, `.board-empty-state`, `.socket-card-status + .ghost-button` 스타일 제거
- `docs/roadmap.md`, `docs/screen-design.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-34` 제거
- `prompt/step_report.md`의 `STEP-33` 제거

STEP-1부터 STEP-32까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-34 Project Members Model

## 목적

owner-only 구조를 협업 가능한 프로젝트 구조로 확장하기 위한 기반 모델을 추가했다. 이번 step은 모델과 Repository 추가에 한정하고, 실제 REST/WebSocket 권한 정책 변경은 다음 step으로 분리했다.

## 구현 범위

- `ProjectMemberRole` enum 추가
- `ProjectMemberStatus` enum 추가
- `ProjectMember` Entity 추가
- `ProjectMemberRepository` 추가
- `project_members` Supabase SQL 문서화
- DB 설계, 아키텍처, 로드맵, README, 테스트 결과, AI 활용 기록 업데이트

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/project/member/ProjectMember.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberRole.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberStatus.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberRepository.java`

## 수정한 파일

- `README.md`
- `docs/db-design.md`
- `docs/architecture.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- `ProjectMember`는 `project_id`, `user_id` 조합을 unique로 관리한다.
- 권한은 OWNER, EDITOR, VIEWER를 사용한다.
- 인가 상태는 PENDING, APPROVED, REJECTED를 사용한다.
- 현재 REST API와 WebSocket 권한 검증은 기존 `projects.owner_id` 기준을 유지한다.
- OWNER/EDITOR/VIEWER별 실제 접근 범위 적용은 P2-02에서 진행한다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `backend/src/main/java/com/example/collaboration/project/member/` 디렉터리의 추가 파일 삭제
- `README.md`의 `project_members` Supabase SQL 반영분 제거
- `docs/db-design.md`, `docs/architecture.md`, `docs/roadmap.md`, `docs/test-result.md`, `docs/ai-usage.md`의 이번 step 반영 내용 제거
- `prompt/additional_prompt.md`의 `LEVEL-35` 제거
- `prompt/step_report.md`의 `STEP-34` 제거

STEP-1부터 STEP-33까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-35 Member Role Authorization

## 목적

`project_members` 모델을 실제 접근 제어에 연결해 OWNER/EDITOR/VIEWER별 REST API, WebSocket 구독, 프론트 UI 작업 범위를 분리했다.

## 구현 범위

- `ProjectAccessService` 추가
- 프로젝트 생성 시 OWNER 멤버십 생성
- 프로젝트 목록 조회에 승인 멤버십 프로젝트 포함
- `ProjectResponse.currentUserRole` 추가
- Project 수정/삭제 OWNER 제한
- Task 조회 OWNER/EDITOR/VIEWER 허용
- Task 생성/수정/삭제/이동 OWNER/EDITOR 제한
- WebSocket SUBSCRIBE 조회 권한 기준으로 변경
- 프론트 대시보드 권한별 버튼 제어
- 요구사항/API/WebSocket/화면/로드맵/테스트/AI 기록 업데이트

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/project/member/ProjectAccessService.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/ProjectService.java`
- `backend/src/main/java/com/example/collaboration/project/dto/ProjectResponse.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberRepository.java`
- `backend/src/main/java/com/example/collaboration/task/TaskRepository.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `docs/requirements.md`
- `docs/api-spec.md`
- `docs/websocket-spec.md`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- OWNER는 프로젝트 수정/삭제와 카드 작업을 모두 수행할 수 있다.
- EDITOR는 프로젝트/카드 조회와 카드 작업을 수행할 수 있다.
- VIEWER는 프로젝트/카드 조회와 WebSocket 구독만 수행할 수 있다.
- 기존 owner-only 데이터는 `projects.owner_id == currentUser.id` fallback으로 계속 접근 가능하다.
- 새 프로젝트 생성 시 OWNER 멤버십을 함께 생성한다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `ProjectAccessService.java` 삭제
- `ProjectService`, `TaskService`, `WebSocketAuthChannelInterceptor`를 owner-only 검증으로 복원
- `ProjectResponse.currentUserRole` 제거
- `DashboardPage.jsx`의 role 기반 버튼 제어 제거
- 관련 `docs/`, `prompt/` 기록에서 이번 step 반영 내용 제거

STEP-1부터 STEP-34까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-36 Project Member Management

## 목적

메인페이지의 초대 버튼과 협업 상태 패널을 실제 프로젝트 멤버 관리 기능으로 연결했다.

## 구현 범위

- 프로젝트 멤버 목록 조회 API
- 이메일 기반 멤버 추가 API
- 멤버 권한 변경 API
- 멤버 제거 API
- 대시보드 초대 버튼 활성화
- 우측 협업 상태 패널 멤버 추가 폼, 멤버 목록, 권한 변경, 제거 UI
- API 명세, 화면 설계, 로드맵, README, 테스트 결과, AI 활용 기록 업데이트

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberService.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberController.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectMemberInviteRequest.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectMemberRoleRequest.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectMemberResponse.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberRepository.java`
- `frontend/src/features/dashboard/projectApi.js`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/api-spec.md`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `README.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- OWNER만 멤버를 추가, 변경, 제거할 수 있다.
- 이미 가입된 사용자 이메일만 멤버로 추가할 수 있다.
- 현재 구현은 초대 수락 대기 없이 즉시 APPROVED 멤버로 추가한다.
- 멤버 추가와 권한 변경은 EDITOR, VIEWER만 허용한다.
- OWNER 멤버십은 이 화면에서 변경하거나 제거하지 않는다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `ProjectMemberService`, `ProjectMemberController`, member DTO 파일 삭제
- `ProjectMemberRepository`의 `findByIdAndProjectId` 제거
- `projectApi.js`의 멤버 API 함수 제거
- `DashboardPage.jsx`, `styles.css`의 멤버 관리 UI와 상태 제거
- `docs/`, `README.md`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-35까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-37 Frontend Modal And Sidebar UX

## 목적

대시보드의 중복 CTA와 우측 패널 과밀도를 줄이고, 카드 상세/멤버 관리를 모달 중심 UX로 정리했다.

## 구현 범위

- `motion` 의존성 추가
- 활성 아이콘 레일 탭 재선택 시 사이드바 축소/확대
- workspace 스크롤 시 Project Overview 헤더 숨김 애니메이션
- 프로젝트 없음 중앙 생성 카드 제거
- 카드 상세/편집 모달 전환
- 멤버 추가/관리 모달 전환
- 카드 전체 Drag & Drop 영역 적용
- 카드 수정/삭제 버튼 이벤트 분리
- 우측 보조 패널 정리
- 기술 스택과 화면 설계 문서 업데이트

## 수정한 파일

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/architecture.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/AGENTS.md`
- `prompt/reference-docs/ui-design-guide.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 프로젝트 생성 CTA는 사이드바에 집중한다.
- Project Overview의 멤버 버튼이 멤버 관리 모달 진입점이다.
- 카드 상세는 우측 패널이 아니라 모달에서 확인/편집한다.
- 카드는 전체 영역으로 드래그할 수 있고, 수정/삭제 버튼은 각 기능만 실행한다.
- 기능 상태가 바뀌는 전환은 Motion으로 짧게 처리한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `motion` 의존성 제거
- `DashboardPage.jsx`의 Motion import, 사이드바/overview 애니메이션, 카드/멤버 모달 구조 제거
- `styles.css`의 사이드바 접힘, 카드 전체 드래그, 공통 모달 스타일 제거
- `docs/`, `README.md`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-36까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-38 Frontend Board Focus UX

## 목적

우측 보조 패널과 보드 카드 내부 액션을 제거해 칸반 보드 중심으로 화면을 단순화하고, 컬럼 간 Drag & Drop 시각 문제를 수정했다.

## 구현 범위

- 우측 보조 패널 제거
- 사이드바 상단 `새 프로젝트` 버튼 제거
- 프로젝트 없음 상태에서 지표 카드와 칸반 보드 숨김
- 프로젝트 없음/미선택 중앙 안내 유지
- 보드 카드 내부 편집/삭제 버튼 제거
- 보드 카드 안내 문구 제거
- dnd-kit `DragOverlay` 추가
- 보드/스크롤 컨테이너 가로 overflow 숨김
- 화면 설계와 테스트/AI 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 프로젝트가 없으면 보드와 지표를 보여주지 않는다.
- 프로젝트 생성 진입점은 사이드바의 `+`와 `프로젝트 만들기`로 유지한다.
- 보드 카드의 수정/삭제는 카드 상세 모달에서만 제공한다.
- 드래그 중인 카드는 `DragOverlay`로 최상위 레이어에 표시한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 우측 패널 제거, DragOverlay, 프로젝트 없음 conditional 렌더링 변경 복원
- `styles.css`의 단일 컬럼 workspace, overlay 카드, overflow 변경 복원
- `docs/`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-37까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-39 Frontend Creation Modals And Sortable Preview

## 목적

프로젝트/카드 생성 입력 흐름을 모달로 통일하고, 칸반 카드 Drag & Drop 중 도착 위치가 직관적으로 보이도록 sortable preview를 적용했다.

## 구현 범위

- 프로젝트 생성/수정 모달
- 카드 생성 모달
- 모달 바깥 클릭 닫기
- 모달 첫 번째 input autofocus
- 컬럼 헤더 카드 추가 버튼 배치
- 로그아웃 버튼 상단 navbar 우측 이동
- Project Overview 사용자 이름 제거
- 검색창 보드 탭 오른쪽 이동
- 상태 필터 케밥 오버플로우 메뉴 이동
- Project Overview 접힘 시 빈 공간 제거
- `useSortable`, `SortableContext`, `DragOverlay` 기반 드래그 preview
- drag over 중 preview task list 재계산
- 문서 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 프로젝트/카드 생성 입력은 모달에서만 처리한다.
- 모든 모달은 X 버튼과 바깥 영역 클릭으로 닫힌다.
- 보드 카드 수정/삭제는 카드 상세 모달에서 처리한다.
- 드래그 중에는 API를 호출하지 않고 preview list만 재계산한다.
- 최종 drop 시점에 reorder API를 한 번 호출한다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 프로젝트/카드 생성 모달, modal backdrop click, sortable preview, 툴바 재배치 변경 복원
- `styles.css`의 modal form, board search, overflow menu, column header action, placeholder/overlay 스타일 복원
- `docs/`, `README.md`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-38까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-40 Frontend Project Header And Realtime Signal

## 목적

프로젝트 헤더의 정보 밀도를 줄이고, 프로젝트 상세 정보와 실시간 연결 상태를 더 작고 명확한 UI로 분리했다.

## 구현 범위

- Project Overview 라벨 보드 툴바 이동
- 메인 헤더 프로젝트 description 직접 노출 제거
- 프로젝트 자세히 보기 모달 추가
- 프로젝트 자세히 보기 돋보기 버튼 추가
- 전체 카드 요약 요소 제거
- 실시간 연결 상태 박스 제거
- 실시간 상태 dot과 hover tooltip 추가
- 컬럼 카드 추가 버튼 `+` 아이콘화
- 죽은 CSS 정리
- 문서 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 프로젝트 상세 모달, realtime dot/tooltip, Project Overview 라벨 이동, 카드 추가 버튼 변경 복원
- `styles.css`의 realtime dot/tooltip, project detail, board toolbar title 스타일 제거
- `docs/`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-39까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-41 Frontend Project Overview Navbar Placement

## 목적

Project Overview 라벨의 위치를 사용자가 의도한 상단 navbar 왼쪽으로 바로잡고, 프로젝트 상세 모달의 긴 설명 표시를 안정화했다.

## 구현 범위

- Project Overview 라벨 상단 navbar 왼쪽 이동
- 보드 툴바 Project Overview 라벨 제거
- 프로젝트 자세히 보기 아이콘을 `Info`로 변경
- 프로젝트 상세 모달 description wrapping 보강
- 문서 업데이트

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 `topbar-title`, `Info` 아이콘 변경 복원
- `styles.css`의 `topbar-title`, project detail wrapping 변경 복원
- `docs/`, `prompt/`의 이번 step 반영 내용 제거

STEP-1부터 STEP-40까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-42 Documentation Spec Alignment

## 목적

이전 구현 단계별 문서가 누적되면서 현재 사양 문서 안에 owner-only, 우측 상세 패널, 우측 보조 패널 기준이 일부 남아 있었다. 최신 구현 상태인 OWNER/EDITOR/VIEWER 권한 정책과 모달 기반 보드 집중 UI 기준으로 현재 사양 문서를 정리했다.

## 구현 범위

- 요구사항 문서의 카드 상세/보조 패널 표현 최신화
- API 명세의 접근 범위와 협업 권한 기준 최신화
- 아키텍처 문서의 Project/Task/WebSocket 권한 설명 최신화
- DB 설계서의 현재 접근 제어와 `project_members` 적용 상태 최신화
- UI 디자인 가이드의 카드 상세 모달 기준 반영
- 로드맵의 현재 서비스 가능 핵심과 완료 항목 설명 수정
- 테스트 결과와 AI 활용 기록에 문서 정리 기록 추가
- prompt 기록 추가

## 수정한 파일

- `docs/requirements.md`
- `docs/api-spec.md`
- `docs/architecture.md`
- `docs/db-design.md`
- `docs/ui-design-guide.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 현재 접근 제어는 `projects.owner_id == currentUser.id` fallback 또는 승인된 `project_members` 멤버십 기준이다.
- OWNER는 프로젝트/멤버/카드 관리가 가능하다.
- EDITOR는 카드 작업이 가능하다.
- VIEWER는 조회와 WebSocket 구독만 가능하다.
- 카드 상세와 멤버 관리는 모달 기준이다.
- 우측 보조 패널은 사용하지 않고 보드 작업 영역을 우선한다.

## 검증 결과

- 문서 충돌 검색으로 owner-only, 우측 패널, 미적용 협업 권한 표현을 확인하고 현재 사양 문서에서 정리했다.
- 코드 변경은 없어 lint/build는 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- 위 "수정한 파일"의 STEP-42/LEVEL-43 및 최신 사양 정리 반영분 제거
- 문서의 접근 제어 설명을 이전 owner-only/우측 패널 기준으로 복원

STEP-1부터 STEP-41까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-43 README Supabase SQL Alignment

## 목적

README의 Supabase 초기화 SQL이 현재 Entity와 Repository 조회 패턴을 충분히 반영하는지 점검하고, 운영 DB 초기화에 더 적합하도록 제약조건과 인덱스를 보강했다.

## 구현 범위

- README Supabase SQL과 `User`, `Project`, `Task`, `ProjectMember` Entity 대조
- Repository 조회 패턴 기준 인덱스 점검
- `users.email` unique constraint 명시
- 프로젝트 목록 조회 인덱스 보강
- 사용자별 멤버십 조회 인덱스 보강
- 프로젝트 멤버 목록 조회 인덱스 추가
- DB 설계서와 구현 기록 업데이트

## 수정한 파일

- `README.md`
- `docs/db-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- `users.email`은 `uk_users_email` unique constraint로 명시한다.
- 프로젝트 목록은 `owner_id`, `created_at desc` 기준 조회를 고려한다.
- 사용자별 승인 멤버십 목록은 `user_id`, `status`, `requested_at desc` 기준 조회를 고려한다.
- 프로젝트 멤버 목록은 `project_id`, `requested_at asc` 기준 조회를 고려한다.
- RLS는 별도 DB 정책을 설계하지 않는 한 비활성 상태로 두고, 권한 검증은 Spring Boot 애플리케이션에서 처리한다.

## 검증 결과

- README SQL을 Entity/Repository 기준으로 대조했다.
- `git diff --check`로 whitespace 오류가 없는지 확인했다.
- 코드 변경은 없어 lint/build는 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- README Supabase SQL의 `uk_users_email` 명시와 복합 인덱스 보강분 제거
- `docs/db-design.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/`의 이번 step 기록 제거

STEP-1부터 STEP-42까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-44 Frontend Status Signal And Route Error Handling

## 목적

배포 환경에서 데이터베이스 연결 오류가 화면 본문에 자주 직접 노출되고, 프로젝트 생성 모달과 프로젝트 영역에 같은 오류가 중복 표시되는 문제를 줄였다. 오류 문구는 프로젝트명 옆 상태 dot hover tooltip에 통합해 보드 작업 화면을 덜 방해하면서 원인은 확인할 수 있게 했다. 이어서 tooltip 위치/레이어 문제를 수정하고, 라우터 예외 발생 시 내부 오류 상세가 노출되지 않도록 전역 오류 화면을 추가했다.

## 구현 범위

- 프로젝트 오류 직접 표시 제거
- 카드 오류 workspace alert 제거
- 프로젝트 생성/수정 모달 내부 프로젝트 오류 직접 표시 제거
- 프로젝트명 오른쪽 상태 dot을 앱 상태 신호로 확장
- 프로젝트/카드/멤버/WebSocket 오류를 상태 dot tooltip에 통합
- 데이터베이스 오류일 때 Render/Supabase 연결과 DB pool 설정 확인 안내 추가
- 빨간 상태 tooltip 위치를 dot 아래쪽으로 변경
- tooltip z-index와 헤더 overflow 조정
- React Router `errorElement` 기반 전역 오류 화면 추가
- 전역 오류 화면에서 stack trace와 내부 오류 객체 노출 방지
- 화면 설계, 테스트 결과, AI 활용 기록, prompt 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/common/AppErrorPage.jsx`
- `frontend/src/router.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 프로젝트/카드 데이터 오류는 본문에 반복 표시하지 않는다.
- 상태 dot은 WebSocket 연결뿐 아니라 프로젝트, 카드, 멤버 데이터 요청 상태를 함께 나타낸다.
- 오류가 하나라도 있거나 WebSocket이 disconnected이면 상태 dot은 빨간색이다.
- 빨간 상태 dot tooltip은 어떤 영역에서 문제가 발생했는지 먼저 보여준다.
- 데이터베이스 오류 메시지가 포함되면 Render/Supabase 연결 상태와 DB pool 설정 점검이 필요하다는 설명을 함께 보여준다.
- 멤버 관리 모달 내부의 멤버 전용 오류는 해당 작업 맥락 안에 남긴다.
- 상태 tooltip은 dot 아래쪽에 표시하고 다른 UI 위에 보이도록 충분한 z-index를 둔다.
- 라우트 에러 화면은 사용자에게 일반 안내와 상태 코드만 보여주며 stack trace와 내부 오류 상세는 노출하지 않는다.

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `DashboardPage.jsx`의 `describeStatusIssue`, `buildStatusTooltip`, `hasStatusIssue` 기반 상태 dot 확장 제거
- `AppErrorPage.jsx` 삭제
- `router.jsx`의 `errorElement` 제거
- 사이드바 프로젝트 오류 패널, workspace 카드 오류 alert, 프로젝트 모달 오류 문구 복원
- `styles.css`의 tooltip 보강과 제거된 오류 패널 스타일 복원
- `docs/`, `prompt/`의 이번 step 기록 제거

STEP-1부터 STEP-43까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-45 Backend Supabase Prepared Statement Fix

## 목적

Render 로그에 SQLState `42P05`와 `ERROR: prepared statement "S_..." already exists`가 반복되는 문제를 확인했다. Supabase pooler 또는 재사용 DB 연결 환경에서 PostgreSQL JDBC server-side prepared statement가 충돌하는 문제로 보고, JDBC server-side prepared statement를 비활성화했다.

## 구현 범위

- Hikari data source property로 PostgreSQL JDBC `prepareThreshold` 설정 추가
- Render 환경변수 `DB_PREPARE_THRESHOLD=0` 문서화
- README, 배포 문서, 트러블슈팅 문서 업데이트
- 테스트 결과, AI 활용 기록, prompt 기록 업데이트

## 수정한 파일

- `backend/src/main/resources/application.properties`
- `README.md`
- `docs/deployment.md`
- `docs/troubleshooting.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- `spring.datasource.hikari.data-source-properties.prepareThreshold=${DB_PREPARE_THRESHOLD:0}`를 기본값으로 둔다.
- Render에는 `DB_PREPARE_THRESHOLD=0`을 등록한다.
- 이 설정은 PostgreSQL JDBC server-side prepared statement를 비활성화해 Supabase pooler 환경의 `prepared statement "S_..." already exists` 충돌을 피한다.
- DB 스키마나 SQL 문법 문제가 아니라 연결 풀/드라이버 prepared statement 설정 문제로 다룬다.

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.

## 복구 기준

이 step만 되돌려야 한다면 다음 범위를 대상으로 한다.

- `application.properties`의 `spring.datasource.hikari.data-source-properties.prepareThreshold` 제거
- README와 `docs/deployment.md`의 `DB_PREPARE_THRESHOLD` 환경변수 설명 제거
- `docs/troubleshooting.md`, `docs/test-result.md`, `docs/ai-usage.md`, `prompt/`의 이번 step 기록 제거

STEP-1부터 STEP-44까지의 구현과 문서 정리는 이 step의 복구 대상이 아니다.

---

# STEP-46 Project Ownership And Membership Documentation Alignment

## 목적

가입한 사용자가 언제든지 자기 프로젝트를 만들고 OWNER가 되며, OWNER가 다른 가입 사용자를 EDITOR 또는 VIEWER로 추가할 수 있다는 서비스 의도를 문서 전반에서 같은 정책으로 읽히게 정리했다.

## 수정한 파일

- `README.md`
- `docs/requirements.md`
- `docs/api-spec.md`
- `docs/architecture.md`
- `docs/db-design.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 정책

- 인증된 모든 사용자는 프로젝트를 생성할 수 있다.
- 프로젝트 생성자는 생성한 프로젝트의 OWNER가 된다.
- OWNER는 프로젝트 수정/삭제, 멤버 관리, 카드 CRUD가 가능하다.
- OWNER가 다른 가입 사용자를 추가할 때 부여할 수 있는 협업 권한은 EDITOR 또는 VIEWER다.
- EDITOR는 카드 CRUD까지만 가능하고 프로젝트 수정/삭제와 멤버 관리는 할 수 없다.
- VIEWER는 프로젝트/카드 조회와 WebSocket 구독만 가능하다.

## 검증 결과

- 문서 정리만 수행했으므로 빌드/테스트는 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 README와 `docs/`의 프로젝트 생성/OWNER 자동 부여 명시 문장, `prompt/`의 이번 step 기록만 제거한다.

---

# STEP-47 Deployment Manual Test Result Recording

## 목적

사용자가 배포 환경에서 직접 확인한 MVP 핵심 흐름의 수동 테스트 결과를 테스트 문서와 로드맵에 반영했다.

## 확인된 항목

- 회원가입/로그인
- 새로고침 후 로그인 유지
- 프로젝트 생성/수정/삭제
- 카드 생성/수정/삭제
- Drag & Drop 이동/정렬
- 브라우저 2개 WebSocket 동기화
- OWNER/EDITOR/VIEWER 권한별 동작

## 수정한 파일

- `docs/test-result.md`
- `docs/roadmap.md`
- `docs/ai-usage.md`
- `README.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 처리 기준

- 사용자가 직접 확인했다고 말한 범위만 성공으로 기록했다.
- 중복 회원가입, 로그인 실패, 로그아웃, 다크모드 유지, 입력 유효성처럼 이번 확인 목록에 없는 항목은 성공 처리하지 않았다.
- P0-01 수동 테스트 결과 채우기와 P0-03 배포 후 점검 체크리스트 완료는 완료로 갱신했다.

## 검증 결과

- 문서 기록만 수행했으므로 빌드/테스트는 실행하지 않았다.

## 복구 기준

이 step만 되돌려야 한다면 `docs/test-result.md`의 2026-06-10 배포 수동 확인 기록과 성공 처리, `docs/roadmap.md`의 P0-01/P0-03 완료 처리, README 알려진 이슈 갱신, `docs/ai-usage.md`와 `prompt/`의 이번 step 기록을 제거한다.

---

# STEP-48 Timeline List Report Views

## 목적

보드 툴바에 있던 타임라인, 리스트, 리포트 탭을 실제 카드 데이터 기반 기능으로 구현했다.

## 구현 범위

- 카드 시작일, 마감일, 완료일 필드 추가
- 카드 생성/수정/상세 모달 날짜 입력과 표시
- 7일/30일 전환 타임라인 뷰
- 검색, 상태 필터, 날짜 필터, 정렬 중심 리스트 뷰
- 완료율, 지연 카드, 7일 내 마감, 일정 입력률, 상태별 분포 리포트 뷰
- README, 배포 문서, 요구사항, API 명세, DB 설계, 화면 설계, 로드맵, 테스트 기록 업데이트

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/task/Task.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskCreateRequest.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskUpdateRequest.java`
- `backend/src/main/java/com/example/collaboration/task/dto/TaskResponse.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/taskApi.js`
- `frontend/src/styles.css`
- `README.md`
- `docs/deployment.md`
- `docs/requirements.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`

## DB 적용 기준

기존 Supabase 운영 DB에는 아래 SQL을 적용해야 한다.

```sql
alter table tasks
  add column if not exists start_date date,
  add column if not exists due_date date,
  add column if not exists completed_date date;
```

## 검증 결과

- `./gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 카드 일정 필드와 DTO/서비스 변경, 대시보드 타임라인/리스트/리포트 렌더링, 관련 CSS, README/docs/prompt 기록을 제거한다. 이미 운영 DB에 일정 컬럼을 추가했다면 컬럼 제거 여부는 데이터 보존 필요성을 확인한 뒤 별도 결정한다.

---

# STEP-49 Dashboard Permission And Filter UX

## 목적

대시보드 상단 액션과 보드 필터 UI를 권한과 실제 사용 맥락에 맞게 정리했다.

## 구현 범위

- 로그아웃을 상단 독립 버튼에서 프로필 오버플로우 메뉴로 이동
- 프로젝트 수정/삭제/멤버 관리 버튼 OWNER 전용 렌더링
- 카드 추가 버튼 OWNER/EDITOR 전용 렌더링
- 상태 필터 버튼을 타임라인/리스트 탭에서만 표시
- 필터 버튼을 케밥 메뉴에서 `Filter` 아이콘으로 변경
- 필터 결과 없음 안내를 큰 empty panel에서 toast 메시지로 변경
- 카드 생성 모달 시작일 기본값을 현재 날짜로 설정

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 최초 build는 현재 설치된 `lucide-react`에 `Funnel` export가 없어 실패했고, 지원되는 `Filter` 아이콘으로 교체한 뒤 성공했다.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 프로필 메뉴, 권한별 버튼 렌더링 조건, 필터 버튼 위치/아이콘, result toast, 카드 생성 기본 시작일 변경, 관련 CSS와 docs/prompt 기록을 제거한다.

---

# STEP-50 Search And Timeline UI Polish

## 목적

실제 확인 중 발견된 검색창, 검색 결과 문구, 칸반 카드 표시, 타임라인 가로 스크롤 영역의 작은 UX 문제를 정리했다.

## 구현 범위

- 검색 input type을 `text`로 변경해 브라우저 기본 clear 버튼과 커스텀 X 중복 표시 제거
- 검색 input 오른쪽에 결과 없음 또는 발견 카드 수 문구 표시
- 칸반 카드 내부 TODO/DOING/DONE 상태 배지 제거
- 30일 타임라인 row를 실제 grid 버튼 구조로 변경해 가로 스크롤 끝까지 hover/click 동작 보장
- 화면 설계, 테스트 결과, AI 활용 기록, prompt 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 검색 input type과 결과 문구 위치, 칸반 카드 상태 배지 제거, 타임라인 row grid 버튼 구조, 관련 CSS와 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-51 Card Schedule Sidebar Timeline Follow-up

## 목적

카드 생성/수정 일정 입력, 검색 결과 문구, 타임라인 30일 레이아웃, 사이드바 프로젝트 정보, 카드 변경/지연 표시를 실제 사용 피드백에 맞게 정리했다.

## 구현 범위

- 카드 생성 모달에서 완료일 input 제거
- 완료일은 DONE 이동 시 서버 자동 입력 정책 유지, 카드 수정 모달에서만 정정 가능
- 검색어가 없을 때 발견 카드 수 문구 숨김
- 타임라인/리스트/리포트 헤딩을 각각 `타임라인`, `리스트`, `리포트`로 축약
- 프로필/필터 오버플로우 메뉴 blur 시 언마운트
- 카드 제목 누락 검증 메시지를 입력 필드 하단 오버플로우 메시지로 표시
- 카드와 카드 상세 모달의 내부 ID 노출 제거
- 사이드바 프로젝트 목록에서 설명 제거, 권한 이니셜 O/E/V와 unread count 배지 UI 추가
- WebSocket으로 수신한 미확인 카드 변경에 붉은 느낌표 표시
- 보드 탭 지연 카드 위험 색상/좌측 강조선 적용
- 타임라인 계획 구간과 지연 구간을 별도 막대로 렌더링
- 타임라인 카드 상세 열기는 행 전체가 아니라 실제 막대 클릭으로 제한
- 30일 타임라인 grid를 날짜 수 기반 최소 폭으로 보정

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/requirements.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 카드 생성 완료일 input 제거, 검색 결과 문구 조건, 사이드바 권한/unread 표시, 미확인 변경/지연 카드 표시, 타임라인 계획/지연 막대 및 grid 폭 보정, 관련 CSS와 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-52 WebSocket Unread Count Sync Fix

## 목적

선택 프로젝트 외 사이드바 unread count가 실시간으로 갱신되지 않고, 본인 변경이 미확인 변경으로 잡히며, 단일 카드 변경이 count 2로 표시되는 문제를 수정했다.

## 구현 범위

- 서버 `TaskEvent` payload에 `actorUserId` 추가
- `TaskEventPublisher`가 카드 변경 REST 요청 사용자 ID를 이벤트에 포함하도록 변경
- 프론트엔드가 접근 가능한 모든 프로젝트 task topic을 구독하도록 변경
- 현재 선택 프로젝트 이벤트는 카드 목록에 즉시 반영
- 선택되지 않은 프로젝트 이벤트는 사이드바 unread count에 반영
- `actorUserId`가 현재 사용자 ID와 같으면 unread count에서 제외
- unread count를 단순 증가값이 아니라 프로젝트별 미확인 taskId 배열 길이로 계산해 중복 count 방지

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/task/dto/TaskEvent.java`
- `backend/src/main/java/com/example/collaboration/task/TaskEventPublisher.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `docs/websocket-spec.md`
- `docs/requirements.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 `actorUserId` payload 추가와 publisher/service signature 변경, 전체 프로젝트 topic 구독, 프로젝트별 미확인 taskId 기반 count 계산, 관련 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-53 One-time Password Invitation Flow

## 목적

OWNER가 멤버를 즉시 승인하는 방식 대신, 초대받은 사용자가 Bell 초대함에서 수락/거절하고 일회성 비밀번호 검증을 통과해야 프로젝트에 참여하는 흐름을 구현했다.

## 구현 범위

- `project_members.invite_password_hash` 컬럼 매핑 추가
- OWNER 멤버 초대 요청에 `invitePassword` 필드 추가
- 멤버 초대 시 `PENDING` 멤버십 생성
- 초대 비밀번호를 `PasswordEncoder`로 해시 저장
- 현재 사용자 PENDING 초대 목록 API 추가
- 초대 수락 API 추가
- 초대 거절 API 추가
- 수락 시 일회성 비밀번호 검증 후 `APPROVED` 전환
- 거절 시 `REJECTED` 전환
- 프론트 상단 Bell 버튼을 초대함 메뉴로 연결
- 초대함에서 비밀번호 입력, 수락, 거절 처리
- 수락 성공 시 프로젝트 목록과 초대 목록 재조회
- OWNER 멤버 관리 폼에 일회성 비밀번호 입력 추가
- README, API, DB, 배포, 요구사항, 화면, 테스트, AI/prompt 기록 업데이트

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/member/ProjectMember.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberService.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectInvitationController.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectMemberInviteRequest.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectInvitationAcceptRequest.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectInvitationResponse.java`
- `frontend/src/features/dashboard/projectApi.js`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/requirements.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## DB 적용 기준

기존 운영 DB에는 아래 SQL을 적용해야 한다.

```sql
alter table project_members
  add column if not exists invite_password_hash varchar(255);
```

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 초대 비밀번호 컬럼 매핑, invitation API, PENDING 초대 생성/수락/거절 로직, Bell 초대함 UI, 멤버 초대 폼 비밀번호 입력, 관련 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-54 Unread And Invitation Realtime Fix

## 목적

프로젝트를 선택하기만 해도 미확인 변경 알림이 사라지는 문제와, 초대 알림이 새로고침 후에야 보이는 문제를 수정했다.

## 구현 범위

- 프로젝트 선택 시 해당 프로젝트 unread 목록을 비우던 로직 제거
- 미확인 변경은 해당 카드를 열 때만 확인 처리하도록 유지
- 초대 이벤트 타입 추가
- 초대 이벤트 payload 추가
- 초대 WebSocket publisher 추가
- 초대 생성/수락/거절 시 `/topic/users/{userId}/invitations`로 이벤트 발행
- WebSocket SUBSCRIBE 권한 검증에 invitation topic 추가
- invitation topic은 destination userId와 인증 사용자 id가 같은 경우만 허용
- 프론트 STOMP 연결에서 본인 invitation topic 구독
- invitation 이벤트 수신 시 Bell 초대함 목록 재조회
- WebSocket 명세, 테스트 결과, prompt 기록 업데이트

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectInvitationEventType.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectInvitationEventPublisher.java`
- `backend/src/main/java/com/example/collaboration/project/member/ProjectMemberService.java`
- `backend/src/main/java/com/example/collaboration/project/member/dto/ProjectInvitationEvent.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `docs/websocket-spec.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 invitation WebSocket event/publisher/topic 권한 검증, 프론트 invitation topic 구독, 프로젝트 선택 시 unread 유지 변경, 관련 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-55 WebSocket Reconnect And Submission Docs

## 목적

Access Token 만료 또는 일시적인 WebSocket 연결 끊김 뒤 STOMP 재연결이 더 안정적으로 동작하게 하고, 제출/배포 재현성을 위해 Supabase와 README 문서를 정리했다.

## 구현 범위

- STOMP client `beforeConnect`에서 메모리 Access Token 확인
- Access Token이 없을 때 HttpOnly Cookie 기반 `/api/auth/refresh`로 새 Access Token 복구
- 복구한 Access Token으로 CONNECT header 재구성
- WebSocket connection timeout 설정
- STOMP 연결 성공 시 프로젝트 목록 재조회
- STOMP 연결 성공 시 현재 선택 프로젝트 카드 목록 재조회
- STOMP 연결 성공 시 Bell 초대함 재조회
- README 포트폴리오/시연 흐름 보강
- Supabase 신규 초기화 SQL과 기존 운영 DB 보강 SQL 기준 분리
- 운영 DB 보강 SQL에 일정 컬럼, 초대 비밀번호 컬럼, 조회 인덱스 포함
- WebSocket, 아키텍처, 배포, DB, 로드맵, 테스트, AI 기록 문서 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/taskSocket.js`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `README.md`
- `docs/architecture.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/roadmap.md`
- `docs/websocket-spec.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 `taskSocket.js`의 `beforeConnect` refresh 처리와 connection timeout, `DashboardPage.jsx`의 재연결 성공 후 REST 재조회, README/docs/prompt 기록 변경을 이전 상태로 복원한다.

---

# STEP-56 Document Message Activity Features

## 목적

사이드바의 문서, 채팅, 연결, 설정 영역을 실제 프로젝트 협업 기능으로 확장하고 카드 변경 이력을 활동 로그로 추적한다.

## 구현 범위

- 프로젝트 문서 엔티티, 저장소, 서비스, 컨트롤러, DTO 추가
- 프로젝트 메시지 엔티티, 저장소, 서비스, 컨트롤러, DTO 추가
- 활동 로그 엔티티, 저장소, 서비스, 컨트롤러, DTO 추가
- 문서 생성/수정/삭제 활동 기록
- 메시지 생성/삭제 활동 기록
- 카드 생성/수정/삭제/이동 활동 기록
- 메시지 생성/삭제 WebSocket event와 publisher 추가
- `/topic/projects/{projectId}/messages` SUBSCRIBE 권한 검증 추가
- 프론트엔드 문서/메시지/활동 API 모듈 추가
- 사이드바 문서, 메시지, 연결, 설정 탭 연결
- 문서 검색, 고정 표시, 카드 연결, 작성/수정/삭제 UI 구현
- 메시지 카드 연결, 작성/삭제, 실시간 수신, unread 배지 구현
- 최근 활동 피드 구현
- README와 docs/prompt 문서 업데이트

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/activity/*`
- `backend/src/main/java/com/example/collaboration/document/*`
- `backend/src/main/java/com/example/collaboration/message/*`
- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java`
- `backend/src/main/java/com/example/collaboration/task/TaskService.java`
- `frontend/src/features/dashboard/collaborationApi.js`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/architecture.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/requirements.md`
- `docs/roadmap.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/websocket-spec.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## DB 적용 기준

기존 운영 DB에는 문서, 메시지, 활동 로그 테이블과 조회 인덱스를 생성해야 한다.

```sql
create table if not exists project_documents (
  id bigint generated by default as identity primary key,
  project_id bigint not null references projects(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  task_id bigint references tasks(id) on delete set null,
  title varchar(120) not null,
  content varchar(5000) not null,
  pinned boolean not null default false,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists project_messages (
  id bigint generated by default as identity primary key,
  project_id bigint not null references projects(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  task_id bigint references tasks(id) on delete set null,
  content varchar(1000) not null,
  created_at timestamptz not null
);

create table if not exists activity_logs (
  id bigint generated by default as identity primary key,
  project_id bigint not null references projects(id) on delete cascade,
  actor_user_id bigint references users(id) on delete set null,
  type varchar(40) not null,
  summary varchar(255) not null,
  task_id bigint,
  document_id bigint,
  message_id bigint,
  created_at timestamptz not null
);

create index if not exists idx_project_documents_project_updated on project_documents(project_id, updated_at desc);
create index if not exists idx_project_messages_project_created on project_messages(project_id, created_at desc);
create index if not exists idx_activity_logs_project_created on activity_logs(project_id, created_at desc);
```

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 activity/document/message 패키지, message topic 권한 검증, `TaskService` 활동 기록, 프론트 협업 API와 사이드바 탭 UI, 관련 README/docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-57 Sidebar Tab Page UX

## 목적

문서, 메시지, 연결, 설정 탭이 보드 하단 보조 섹션처럼 보이지 않고 각 탭에 맞는 메인 페이지로 전환되게 했다. 또한 Project Overview 탭에서만 동작하던 활성 아이콘 재클릭 사이드바 접힘/펼침을 모든 sidebar 탭에 적용했다.

## 구현 범위

- 좌측 아이콘 레일의 현재 활성 탭을 다시 누르면 프로젝트 사이드바 접힘/펼침
- 다른 탭으로 이동하면 프로젝트 사이드바 자동 펼침
- 상단 bar의 탭 라벨을 현재 활성 탭에 맞게 표시
- 보드 탭이 아닐 때 Project Overview 헤더 숨김
- 보드 탭이 아닐 때 지표 카드와 칸반 보드 숨김
- 문서, 메시지, 연결, 설정 탭을 상단 bar 아래 메인 영역의 전용 페이지로 표시
- 화면 설계, 테스트 결과, AI 활용 기록, prompt 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 복구 기준

이 step만 되돌려야 한다면 `DashboardPage.jsx`의 공통 활성 탭 재클릭 sidebar toggle, 다른 탭 이동 시 sidebar 펼침, 보드 탭 전용 Project Overview/metrics/board 렌더링 조건, 관련 docs/prompt 기록을 이전 상태로 복원한다.
 
# STEP-58 Document Tab Sidebar And Modal UX

## 목적

문서 탭의 확장 sidebar를 일반 프로젝트 목록과 분리해, 문서 작업에 맞는 프로젝트 선택기와 계층형 디렉토리/문서 트리를 제공한다. 문서와 디렉토리 생성/수정은 모달에서 처리한다.

## 구현 범위

- 문서 탭 선택 시 sidebar 폭을 320px로 확장하고, 프로젝트 선택기/검색/생성 버튼/문서 트리를 표시
- 프로젝트 변경 시 이전 문서 선택, 펼침 상태, 검색어 초기화
- 디렉토리/문서 트리에서 폴더 펼침/접기, 항목 선택, 폴더 하위 디렉토리/문서 생성, 항목 수정 지원
- 문서 탭 본문을 선택된 폴더 개요 또는 선택된 문서 리더로 구성
- 문서/디렉토리 생성과 수정 폼을 모달로 이동
- 문서 유형일 때만 연결 카드, 내용, 상단 고정 필드 표시
- 문서 sidebar/tree/reader/modal CSS 추가 및 모바일 반응형 보정
- `docs/screen-design.md`, `docs/test-result.md`, `prompt/additional_prompt.md`, `prompt/step_report.md` 기록 추가

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- `node.exe --check frontend/src/features/dashboard/DashboardPage.jsx`는 `.jsx` 확장자를 직접 검사하지 못해 `ERR_UNKNOWN_FILE_EXTENSION`로 실패했으며, 프로젝트 표준 검증은 npm scripts로 완료했다.
- Vite build에서 기존 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료되었다.

## 복구 기준

이 step만 되돌려야 한다면 `DashboardPage.jsx`의 문서 탭 전용 sidebar/tree/modal 변경, `styles.css`의 document sidebar/tree/reader/modal 스타일, 관련 docs/prompt 기록을 이전 상태로 복원한다.

---

# STEP-59 Supabase Full Reset SQL Alignment

## 목적

Supabase 테이블 전체 재초기화 SQL을 현재 Entity와 문서 트리 구조에 맞췄다.

## 수정한 파일

- `README.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 변경

- 전체 종속 테이블을 안전한 순서로 삭제
- `project_documents.parent_id`, `type`, `sort_order` 반영
- 디렉토리/문서별 content 제약조건 반영
- 문서 트리 조회 인덱스 추가
- 기존 DB 보강 SQL에 문서 트리 컬럼과 self-reference FK 추가

## 검증 결과

- SQL과 `ProjectDocument` Entity 필드 및 제약조건을 대조했다.
- 문서 변경만 수행했으므로 애플리케이션 빌드는 실행하지 않았다.

## 복구 기준

이 step만 되돌리려면 위 문서의 문서 트리 SQL 반영분과 LEVEL-56/STEP-59 기록을 제거한다.

---

# STEP-60 Document Sidebar Shared Layout And Tree Menus

## 목적

문서 탭 사이드바를 다른 탭과 같은 크기와 패턴으로 맞추고, 문서 트리의 생성/수정/삭제 진입점을 사이드바 케밥 메뉴로 통합했다.

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 변경

- 공통 확장 사이드바 폭 260px 적용
- 재사용 가능한 사이드바 섹션 헤더와 오버플로우 메뉴 스타일 추가
- `PROJECT TREE` 루트 생성 메뉴 추가 및 항목 수 제거
- 디렉토리/문서별 케밥 메뉴에 생성, 수정, 삭제 연결
- 메인 영역의 생성/수정/삭제 버튼과 폴더 개요/미선택 안내 제거
- 문서 선택 시에만 문서 리더 렌더링
- 루트 생성 모달의 상위 디렉토리 기본값을 프로젝트 루트로 지정

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 문서 트리 케밥 메뉴, 공통 사이드바 폭 상수, 메인 영역 조건부 렌더링과 관련 CSS 및 문서 기록을 이전 상태로 복원한다.

---

# STEP-61 Workspace Tab Routing And Page Separation

## 목적

사이드바 탭 전환을 React Router 기반 URL navigation으로 변경하고, `DashboardPage.jsx`에 집중된 탭별 화면 책임을 route page 컴포넌트로 분리했다.

## 수정한 파일

- `frontend/src/router.jsx`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/DashboardRouteContext.js`
- `frontend/src/features/dashboard/pages/BoardPage.jsx`
- `frontend/src/features/dashboard/pages/DocumentsPage.jsx`
- `frontend/src/features/dashboard/pages/MessagesPage.jsx`
- `frontend/src/features/dashboard/pages/LinksPage.jsx`
- `frontend/src/features/dashboard/pages/SettingsPage.jsx`
- `docs/screen-design.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 주요 변경

- `/`에서 `/board`로 redirect
- `/board`, `/documents`, `/messages`, `/links`, `/settings` nested route 추가
- 현재 URL을 기준으로 활성 탭, sidebar 내용, 상단 제목 계산
- 탭별 본문 JSX를 route page 컴포넌트로 이동
- 공통 workspace 상태와 action을 `Outlet` context로 제공
- 메시지 route 직접 접근 시에도 해당 프로젝트의 unread 상태 초기화

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 router의 workspace child routes와 route page 파일을 제거하고, `DashboardPage.jsx`의 local tab state 및 조건부 본문 렌더링을 복원한다.

---

# STEP-62 Activity Route And Unified Sidebar Headers

## 목적

모든 탭에 반복 노출되던 최근 활동을 독립 탭으로 이동하고, 확장 사이드바 상단을 문서 탭 기준의 공통 표현으로 통일했다.

## 주요 변경

- 탭 순서를 대시보드, 문서, 메시지, 형상 관리, 최근 활동, 설정으로 재구성
- `/activities`와 `ActivitiesPage` 추가
- `/version-control`과 `VersionControlPage` 적용, 기존 `/links`는 새 경로로 redirect
- 모든 main 하단의 공통 최근 활동 영역 제거
- 최근 활동 sidebar에 프로젝트 선택기 추가
- 모든 탭 sidebar에 공통 아이콘/eyebrow/화면명 헤더 적용
- 대시보드 상단 제목을 `대시보드`로 변경

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 최근 활동 route와 page를 제거하고 공통 활동 패널, 기존 연결 탭 명칭, 이전 sidebar 헤더 분기를 복원한다.

---

# STEP-63 Account Settings And Shared Project Selection

## 목적

프로젝트 선택 기준을 대시보드로 단일화하고 프로젝트 설정과 구분되는 전역 설정 화면을 추가했다.

## 주요 변경

- 대시보드 외 sidebar의 프로젝트 선택 input 제거
- 프로필 메뉴에서 `/account-settings/general` 연결
- 고정 sidebar 기반 전역 설정 레이아웃 추가
- 일반/회원정보 설정 탭 추가
- 테마 전환을 일반 설정으로 이동
- 인증 화면과 대시보드 topbar 테마 버튼 제거
- Bell을 통합 알림 UI로 변경하고 새로고침 버튼 제거
- GitHub 문서 연동, 회원정보 관리, 알림 고도화 roadmap 반영

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 account settings route와 컴포넌트를 제거하고 프로필 메뉴, 테마 버튼, 프로젝트 선택기, Bell 메뉴를 이전 상태로 복원한다.

---

# STEP-64 Document Search And Collaboration UI Refinement

## 주요 변경

- 문서 트리 항목 케밥 hover/focus 표시
- 검색 중 문서 전용 평면 결과 목록 출력
- Bell 메뉴의 초대 전용 UI 제거와 통합 알림 roadmap 보강
- 프로젝트 overview header 내부 초소형 지표 배치
- 멤버 modal 좌우 분할과 현재 멤버 목록/수 이동

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

---

# STEP-65 Inline Document Editor And Scroll Restoration

## 주요 변경

- 문서 metadata 우측 상단 label 배치
- 문서 검색 X 초기화
- 문서/디렉토리 main 인라인 편집기 전환
- 문서 form modal과 유형 선택 제거
- modal backdrop pointer 시작/종료 공통 판정
- textarea resize 비활성화
- 탭별 scrollTop 저장/복원
- 상단 탭/프로젝트 breadcrumb 형식 적용

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

---

# STEP-66 Direct Member Messaging

## 목적

프로젝트 전체 공개 메시지 화면을 승인 멤버 선택 기반 1:1 실시간 대화 화면으로 변경한다.

## 주요 변경

- `project_messages.recipient_id` 수신자 관계 추가
- 1:1 대화 조회 API `GET /api/projects/{projectId}/messages/{memberUserId}` 적용
- 메시지 작성 request를 `content`, `recipientUserId`로 변경
- 메시지 카드 연결 제거
- 메시지 삭제를 작성자 전용으로 변경
- 개인 message topic `/topic/users/{userId}/messages` 추가 및 본인 구독 검증
- 작성자/수신자 양쪽에 MESSAGE_CREATED/MESSAGE_DELETED 이벤트 발행
- 메시지 sidebar에 승인 멤버 목록과 대화별 unread badge 표시
- 상대/내 메시지 좌우 정렬과 서로 다른 배경색 적용
- 자동 높이 textarea와 고정 크기 전송 버튼 적용
- 이미지/파일 첨부 선택 modal 추가
- 업로드 실제 구현을 roadmap의 파일 첨부 범위에 추가
- README, API, DB, WebSocket, 화면, 요구사항, 배포 문서 동기화

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/message/*`
- `backend/src/main/java/com/example/collaboration/config/WebSocketAuthChannelInterceptor.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/collaborationApi.js`
- `frontend/src/features/dashboard/pages/MessagesPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/requirements.md`
- `docs/architecture.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/screen-design.md`
- `docs/websocket-spec.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## DB 적용 기준

```sql
alter table project_messages
  add column if not exists recipient_id bigint references users(id) on delete cascade;

create index if not exists idx_project_messages_conversation_created_at
  on project_messages(project_id, author_id, recipient_id, created_at asc);
```

기존 공개 메시지는 수신자를 자동 결정할 수 없어 레거시 row로 유지하며 새 1:1 대화 조회에서는 제외한다.

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 메시지 Entity/DTO/API를 프로젝트 공개 메시지와 카드 연결 구조로 복원하고, 개인 message topic 및 멤버 sidebar/1:1 채팅 UI, 관련 DB와 문서 변경을 이전 상태로 복원한다.

---

# STEP-67 Unified Notification Invitation Restore

## 목적

통합 Bell 메뉴에서 기존 프로젝트 초대 알림을 다시 표시하고 실시간 수신과 수락/거절 흐름을 복원한다.

## 주요 변경

- Bell 버튼에 대기 초대 수 badge 표시
- 통합 알림 메뉴에 `프로젝트 초대` 유형 섹션 추가
- 프로젝트명과 초대 권한 표시
- 일회성 비밀번호 입력과 수락/거절 action 연결
- Bell 메뉴 open 시 초대 REST 재조회
- 초대 loading, empty, error 상태 표시
- 긴 초대 목록 내부 스크롤 적용
- 화면 설계, 로드맵, 테스트, AI/prompt 기록 업데이트

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 복구 기준

이 step만 되돌리려면 Bell의 초대 badge와 프로젝트 초대 섹션, 메뉴 open 시 재조회, 관련 스타일과 문서 기록을 이전 고정 빈 상태로 복원한다.

# STEP-68 Realtime Membership And Document Sync

## 목적

프로젝트 접근 상태와 문서 변경을 새로고침 없이 동기화하고 메시지/문서 작업 UX를 요구사항에 맞춘다.

## 주요 변경

- 사용자별 project-memberships topic과 commit 이후 이벤트 발행
- 초대 수락/거절, 권한 변경, 멤버 제거, 프로젝트 삭제 즉시 동기화
- REJECTED 멤버 목록 제외
- 프로젝트별 documents topic과 문서 CRUD 실시간 반영
- 문서 레일/트리 계층형 미확인 붉은 점
- 디렉토리 modal과 문서 인라인 편집 분리
- 메시지 Ctrl+Enter 전송, Enter 계열 개행
- 프로젝트별 최근 대화 상대 복원
- 최근 활동의 메시지 제외 및 카드/문서 생성·수정 필터

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar`
- `npm.cmd run lint`
- `npm.cmd run build`

---

# STEP-69 Multi Invitation And Access Revocation Sync

## 목적

복수 초대 처리에서 오래된 멤버 목록이 최신 수락 상태를 덮는 문제와 제거 사용자의 프로젝트 화면이 남는 문제를 수정한다.

## 주요 변경

- project-memberships 이벤트에 memberId/member payload 추가
- 멤버별 수락/권한 변경 upsert와 거절/제거 삭제
- 멤버 조회 request ID 기반 stale response 차단
- 제거 대상의 선택 프로젝트와 탭별 상태 즉시 초기화
- OWNER 화면에서는 제거된 멤버만 즉시 목록에서 제거

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar`
- `npm.cmd run lint`
- `npm.cmd run build`

---

# STEP-70 Project Delete Constraint Cleanup

## 목적

승인 멤버가 있는 프로젝트 삭제 시 FK 제약으로 503이 발생하는 문제를 수정한다.

## 주요 변경

- 프로젝트 연관 데이터 명시적 bulk delete
- activity/message/document/task/member/project 삭제 순서 보장
- DataIntegrityViolationException을 409 DATA_CONFLICT로 분리
- 일반 API 오류와 WebSocket 연결 상태 신호 분리

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar`
- `npm.cmd run lint`
- `npm.cmd run build`
- `.\gradlew.bat --no-daemon test`는 기존 테스트 런타임의 테스트 클래스 ClassNotFoundException으로 실패

---

# STEP-71 S3 Message Image Attachment

## 목적

비공개 S3 버킷을 이용해 1:1 메시지 이미지 업로드, 실시간 표시와 다운로드를 구현한다.

## 주요 변경

- AWS SDK Java v2 S3 client/presigner 설정
- 이미지 Presigned PUT 발급과 HeadObject 검증
- project_messages 이미지 첨부 메타데이터 확장
- 이미지 메시지 생성/조회/다운로드 API
- WebSocket 이미지 메시지 전달
- 프론트 이미지 선택, S3 PUT, 미리보기와 다운로드
- 메시지/프로젝트 삭제 후 S3 객체 정리
- Render 환경변수, IAM, S3 CORS, Supabase SQL 문서화

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar`
- `npm.cmd run lint`
- `npm.cmd run build`
- 실제 S3/운영 DB 통합 테스트는 환경 설정과 SQL 적용 후 수동 확인 필요

---

# STEP-72 Narrow Viewport Sidebar Navigation

## 목적

확장 사이드바가 열린 상태에서 브라우저 폭을 줄여도 주요 탭 이동 아이콘을 계속 사용할 수 있게 한다.

## 주요 변경

- 900px 이하 아이콘 레일 숨김 규칙 제거
- 760px 이하에서 52px 고정 아이콘 레일과 우측 사이드바/작업 영역 그리드 적용
- 기존 사이드바 접기/펼치기와 route 이동 동작 유지
- 모바일 디바이스 UI 개선을 roadmap 후속 작업으로 추가

## 수정한 파일

- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됨

## 복구 기준

이 step만 되돌리려면 900px 이하 아이콘 레일 표시와 760px 이하 그리드 배치 규칙, 관련 문서 기록을 제거한다.

---

# STEP-73 Environment Split

## 목적

로컬 개발 환경과 Vercel/Render/Supabase 배포 환경을 명시적인 플래그로 분리한다.

## 주요 변경

- 프론트엔드 `VITE_PROJECT_ENVIRONMENT=DEV|PROD` 추가
- DEV 프론트 기본값: `http://localhost:8080`, `ws://localhost:8080/ws`
- PROD 프론트 필수값: `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`
- 백엔드 `project_environment=DEV|PROD` 추가
- DEV 백엔드 profile: `dev`
- PROD 백엔드 profile: `prod`
- 기존 `SPRING_PROFILES_ACTIVE` 우선순위 유지
- `application.properties`의 `project_environment` 기준으로 profile 선택
- `application-dev.properties`, `application-prod.properties`, 앱별 env example 파일 추가
- 중복된 `application-local.properties` 제거
- README와 docs 최신화

## 수정한 파일

- `backend/.env.example`
- `backend/build.gradle`
- `backend/src/main/java/com/example/collaboration/CollaborationApplication.java`
- `backend/src/main/resources/application-dev.properties`
- `backend/src/main/resources/application-prod.properties`
- `frontend/.env.example`
- `frontend/src/config/env.js`
- `README.md`
- `docs/architecture.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/troubleshooting.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됨

## 복구 기준

이 step만 되돌리려면 `project_environment`/`VITE_PROJECT_ENVIRONMENT` 기반 설정 선택, 새 profile properties, env example, 관련 문서 기록을 이전 단일 환경변수 기준으로 되돌린다.

---

# STEP-74 Redux Toolkit And Dashboard Refactor

## 목적

대형화된 `DashboardPage.jsx`의 책임을 줄이고, 여러 탭이 공유하는 워크스페이스 UI 상태를 Redux Toolkit으로 관리한다.

## 주요 변경

- Redux Toolkit과 React Redux 의존성 추가
- `frontend/src/app/store.js`, `frontend/src/app/hooks.js` 추가
- `main.jsx`에 Redux Provider 연결
- `dashboardUiSlice` 추가
- 선택 프로젝트와 보드 UI 공유 상태를 Redux로 이동
- `DashboardPage.jsx`의 순수 상수/계산 helper를 `dashboardUtils.js`로 분리
- route context 계약은 유지해 탭 페이지 회귀를 최소화

## 수정한 파일

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/src/app/store.js`
- `frontend/src/app/hooks.js`
- `frontend/src/main.jsx`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/dashboardUiSlice.js`
- `frontend/src/features/dashboard/dashboardUtils.js`
- `README.md`
- `docs/architecture.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- `.\gradlew.bat --no-daemon bootJar` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨
- `npm.cmd install @reduxjs/toolkit react-redux` 후 npm audit high severity 3건이 표시됐지만 자동 수정은 수행하지 않음

## 복구 기준

이 step만 되돌리려면 Redux Provider, store/hooks, `dashboardUiSlice`, `dashboardUtils` 분리, `DashboardPage.jsx`의 Redux selector/action 연결과 package 의존성 추가분을 이전 React state 중심 구조로 되돌린다.

---

# STEP-75 Dashboard Component Responsibility Split

## 목적

`DashboardPage.jsx`에 남아 있던 화면 렌더링 책임을 도메인/기능별 컴포넌트로 추가 분리한다.

## 주요 변경

- 사이드바, 아이콘 레일, 문서 트리 렌더링을 `DashboardSidebar`로 분리
- 알림 Bell, 프로젝트 초대 메뉴, 프로필 메뉴를 `DashboardTopbar`로 분리
- 프로젝트 상세, 도움말, 삭제 확인 모달을 `DashboardSupportModals`로 분리
- `DashboardPage.jsx`는 공통 shell, route context, 서버 상태, 폼 상태, WebSocket orchestration 중심으로 유지
- `DashboardPage.jsx` 라인 수를 약 3284줄에서 2596줄로 축소

## 수정한 파일

- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/components/sidebar/DashboardSidebar.jsx`
- `frontend/src/features/dashboard/components/layout/DashboardTopbar.jsx`
- `frontend/src/features/dashboard/components/modals/DashboardSupportModals.jsx`
- `docs/architecture.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 새 dashboard `components/*` 파일을 제거하고 `DashboardPage.jsx`의 사이드바, 상단바, 지원 모달 JSX를 이전 인라인 구조로 복원한다.

---

# STEP-76 GitHub Repository Connection MVP

## 목적

저장소 연결 탭에서 OAuth 없이 GitHub 저장소를 프로젝트에 연결하고, 브랜치와 개발 파일을 조회할 수 있는 MVP를 구현한다.

## 주요 변경

- `github_repository_connections` Entity와 Repository 추가
- GitHub 저장소 연결 저장/조회 API 추가
- GitHub 브랜치 목록, 파일 트리, 파일 내용 조회 API 추가
- private 저장소 접근용 Personal access token 저장 지원
- Personal token은 응답에 포함하지 않고 설정 여부만 반환
- OWNER만 저장소 연결 정보를 수정하고 OWNER/EDITOR/VIEWER는 조회 가능
- 프로젝트 삭제 시 저장소 연결 row도 함께 삭제
- 형상 관리 탭에 저장소 연결 폼, 브랜치 선택 modal, 파일 미리보기 추가
- 확장 sidebar에 GitHub 파일 트리 표시
- GitHub 실시간 webhook 대신 수동 새로고침 적용

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/github/GithubRepositoryConnection.java`
- `backend/src/main/java/com/example/collaboration/github/GithubRepositoryConnectionRepository.java`
- `backend/src/main/java/com/example/collaboration/github/GithubRepositoryController.java`
- `backend/src/main/java/com/example/collaboration/github/GithubRepositoryService.java`
- `backend/src/main/java/com/example/collaboration/github/dto/GithubRepositoryConnectionRequest.java`
- `backend/src/main/java/com/example/collaboration/github/dto/GithubRepositoryConnectionResponse.java`
- `backend/src/main/java/com/example/collaboration/github/dto/GithubBranchResponse.java`
- `backend/src/main/java/com/example/collaboration/github/dto/GithubFileNodeResponse.java`
- `backend/src/main/java/com/example/collaboration/github/dto/GithubFileContentResponse.java`
- `frontend/src/features/dashboard/githubApi.js`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/ProjectService.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/components/sidebar/DashboardSidebar.jsx`
- `frontend/src/features/dashboard/pages/VersionControlPage.jsx`
- `frontend/src/styles.css`
- `README.md`
- `docs/requirements.md`
- `docs/architecture.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/screen-design.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## DB 적용 기준

```sql
create table if not exists github_repository_connections (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  repository_url varchar(500) not null,
  repository_owner varchar(100) not null,
  repository_name varchar(100) not null,
  default_branch varchar(100),
  selected_branch varchar(100),
  personal_access_token varchar(500),
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp,
  constraint uk_github_repository_connections_project
    unique (project_id)
);

create index if not exists idx_github_repository_connections_project
  on github_repository_connections(project_id);
```

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 `github` 백엔드 패키지와 `githubApi.js`를 제거하고, `DashboardPage`, `DashboardSidebar`, `VersionControlPage`, CSS, 문서의 저장소 연결 반영분을 이전 빈 형상 관리 탭 상태로 복원한다.

---

# STEP-77 GitHub Repository UI And Switch Fix

## 목적

저장소 연결 탭의 연결 폼을 modal로 이동하고, 기존 저장소에서 다른 저장소로 전환할 때 오류와 상태 섞임이 발생하는 문제를 수정한다.

## 주요 변경

- `GitHub repository` 연결 카드를 main에서 제거
- 저장소 연결/수정 modal 추가
- modal 버튼을 브랜치 선택 버튼 오른쪽에 배치
- 새로고침 버튼과 GitHub 원본 열기 버튼을 tooltip 아이콘 버튼으로 변경
- 파일 미리보기 영역이 main 폭을 넓게 사용하도록 레이아웃 정리
- GitHub 오류 문구를 확장 sidebar에서는 표시하지 않도록 제거
- 저장소 URL 변경 시 이전 브랜치 입력 초기화
- 저장소 저장/트리 새로고침/파일 조회 시작 시 이전 파일 선택과 트리 상태 초기화
- 백엔드 저장소 접근 검증은 public 접근을 먼저 시도하고 실패 시 token으로 재시도
- Python, Go, Rust, Ruby, PHP, C#, C/C++, Kotlin, Swift, shell 등 개발용 텍스트 확장자 추가

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/github/GithubRepositoryService.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/components/sidebar/DashboardSidebar.jsx`
- `frontend/src/features/dashboard/pages/VersionControlPage.jsx`
- `frontend/src/styles.css`
- `docs/api-spec.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 저장소 연결 modal, tooltip 아이콘 버튼, 저장소 전환 상태 초기화, public-first GitHub 접근 검증, 확장자 추가분을 STEP-76 상태로 복원한다.

---

# STEP-78 GitHub Repository Tree UX And Settings Ideas

## 목적

저장소 연결 탭의 GitHub 파일 트리 탐색 UX를 수정하고, Markdown Preview와 설정 화면 확장 아이디어를 후속 작업 기준으로 기록한다.

## 주요 변경

- GitHub 파일 트리의 디렉토리 초기 상태를 모두 접힘으로 변경
- 디렉토리 `>` 토글 버튼 외에 디렉토리 아이콘/이름 영역 클릭으로도 확장/축소 가능하도록 변경
- `.md` 파일 Preview 기능을 roadmap의 P1 후속 구현 항목으로 추가
- 프로젝트 설정 탭의 추가 아이디어 기록
- 회원 메뉴의 설정 화면 추가 아이디어 기록
- 화면 설계서에 GitHub 파일 트리 접힘/토글 동작과 Markdown Preview 후속 계획 반영

## 수정한 파일

- `frontend/src/features/dashboard/components/sidebar/DashboardSidebar.jsx`
- `docs/roadmap.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 `RepositoryTreeItem`의 초기 확장 상태와 디렉토리 선택 버튼 동작을 이전 상태로 복원하고, Markdown Preview 및 설정 아이디어 관련 문서 기록을 제거한다.

---

# STEP-79 Settings Surface Expansion

## 목적

프로젝트 설정과 회원 메뉴 설정의 추가 아이디어를 실제 화면 구조로 확장하고, 서버 저장이 필요한 항목은 후속 작업으로 분리한다.

## 주요 변경

- 프로젝트 설정 탭에 협업 정책, 기본 작업 규칙, 외부 리소스, 알림 범위 카드를 추가
- 계정 설정 sidebar에 로그인/보안, 알림, 데이터 탭 추가
- 일반 설정에 화면 밀도와 언어 선호 추가
- 개인 알림 수신 항목을 localStorage 기반으로 저장
- 로그인/보안 화면에 현재 토큰 보관 정책과 비밀번호 변경/GitHub 연결 후속 진입점 추가
- 데이터 화면에 export 범위와 회원 탈퇴 후속 진입점 추가
- DB/API가 필요한 실제 저장 작업은 `prompt/prompt.md` 6번에 기록

## 수정한 파일

- `frontend/src/features/dashboard/pages/SettingsPage.jsx`
- `frontend/src/features/settings/AccountSettingsLayout.jsx`
- `frontend/src/features/settings/GeneralSettingsPage.jsx`
- `frontend/src/features/settings/SecuritySettingsPage.jsx`
- `frontend/src/features/settings/NotificationSettingsPage.jsx`
- `frontend/src/features/settings/DataSettingsPage.jsx`
- `frontend/src/features/settings/settingsPreferences.js`
- `frontend/src/router.jsx`
- `frontend/src/styles.css`
- `docs/screen-design.md`
- `docs/test-result.md`
- `prompt/prompt.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 새 계정 설정 탭/페이지와 localStorage 선호 설정, 프로젝트 설정 카드 확장, 관련 문서 기록을 제거한다.

---

# STEP-80 Settings Persistence API

## 목적

프로젝트 설정과 회원 설정의 UI-only 상태를 서버 DB/API 기반 저장 흐름으로 연결한다.

## 주요 변경

- `projects`에 프로젝트 상태, 목표, 일정, 기본 초대 권한, 초대 만료 시간, 기본 카드 상태, 마감 경고일, DONE 완료일 자동 입력 여부, 프로젝트 알림 범위 컬럼 추가
- `PATCH /api/projects/{id}/settings` 추가
- `project_links` Entity/Repository/Service/Controller 추가
- 프로젝트 링크 조회/생성/수정/삭제 API 추가
- 프로젝트 삭제 시 `project_links`도 명시적으로 삭제
- `users`에 `display_name`, `avatar_url` 추가
- `PATCH /api/users/me/profile` 추가
- `POST /api/users/me/password` 추가
- `user_settings` Entity/Repository 추가
- `GET/PATCH /api/users/me/settings` 추가
- 프론트 프로젝트 설정 저장, 외부 링크 추가/삭제 연결
- 프론트 프로필 수정, 비밀번호 변경, 서버 저장 기반 일반/알림 설정 연결

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/project/dto/ProjectSettingsRequest.java`
- `backend/src/main/java/com/example/collaboration/project/link/*`
- `backend/src/main/java/com/example/collaboration/user/UserAccountController.java`
- `backend/src/main/java/com/example/collaboration/user/UserAccountService.java`
- `backend/src/main/java/com/example/collaboration/user/UserSettings.java`
- `backend/src/main/java/com/example/collaboration/user/UserSettingsRepository.java`
- `backend/src/main/java/com/example/collaboration/user/dto/*`
- `frontend/src/features/settings/accountSettingsApi.js`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/Project.java`
- `backend/src/main/java/com/example/collaboration/project/ProjectController.java`
- `backend/src/main/java/com/example/collaboration/project/ProjectService.java`
- `backend/src/main/java/com/example/collaboration/project/dto/ProjectResponse.java`
- `backend/src/main/java/com/example/collaboration/user/User.java`
- `backend/src/main/java/com/example/collaboration/auth/dto/UserResponse.java`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/pages/SettingsPage.jsx`
- `frontend/src/features/dashboard/projectApi.js`
- `frontend/src/features/settings/GeneralSettingsPage.jsx`
- `frontend/src/features/settings/ProfileSettingsPage.jsx`
- `frontend/src/features/settings/SecuritySettingsPage.jsx`
- `frontend/src/features/settings/settingsPreferences.js`
- `frontend/src/styles.css`
- `docs/db-design.md`
- `docs/api-spec.md`
- `docs/deployment.md`
- `docs/screen-design.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 설정 저장 API, `project_links`, `user_settings`, users/projects 추가 컬럼, 프론트 저장 연결과 관련 문서 기록을 제거한다.

---

# STEP-81 Project Settings Boolean DDL Compatibility

## 목적

기존 프로젝트 row가 있는 로컬 DB에서 프로젝트 설정 boolean 컬럼 추가 DDL이 실패하는 문제를 수정한다.

## 원인

`Project` Entity의 새 boolean 설정 필드가 primitive `boolean`과 `nullable=false`로 정의되어 Hibernate `ddl-auto=update`가 기본값 없이 `not null` 컬럼을 추가하려고 했다. PostgreSQL은 기존 row에 들어갈 값이 없어 `column ... contains null values` 오류를 반환했고, 이후 프로젝트 목록 조회에서 해당 컬럼이 없어 SQL 오류가 발생했다.

## 주요 변경

- `Project` Entity의 프로젝트 설정 boolean 필드를 nullable `Boolean`으로 변경
- `ProjectResponse`에서 NULL boolean 설정값을 `true` 기본값으로 해석
- Supabase SQL을 컬럼 추가, NULL 보정, DEFAULT/NOT NULL 설정 순서로 변경
- DB 설계서에 로컬 `ddl-auto=update` 호환 메모 추가

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/project/Project.java`
- `backend/src/main/java/com/example/collaboration/project/dto/ProjectResponse.java`
- `docs/deployment.md`
- `docs/db-design.md`
- `docs/test-result.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- `.\gradlew.bat --no-daemon bootRun`은 서버 실행형 명령이라 제한 시간에 도달했다. 이후 8080 포트 점유는 확인되지 않았다.

## 복구 기준

이 step만 되돌리려면 `Project` boolean 설정 필드를 primitive/not-null로 되돌리고, `ProjectResponse` 기본값 처리와 문서의 안전 마이그레이션 SQL을 이전 상태로 복원한다.

---

# STEP-82 S3 Image Upload Demo Limits

## 목적

포트폴리오 시연 운영 비용을 줄이기 위해 메시지 이미지 업로드에 계정별 횟수, 크기, MIME 타입 제한을 적용한다.

## 주요 변경

- 사용자별 이미지 업로드 완료 이력을 저장하는 `user_image_upload_usages` 테이블과 Entity/Repository 추가
- 업로드 URL 발급 전 계정별 이미지 업로드 사용 여부 확인
- 이미지 메시지 확정 전 한 번 더 사용 여부 확인 후 사용량 기록
- `AWS_S3_MAX_IMAGE_SIZE_BYTES` 기본값을 `3145728`로 변경
- 허용 MIME 타입을 `image/jpeg`, `image/png`, `image/webp`로 제한
- 프론트 이미지 선택 input에서 GIF 제거
- 프론트에서 3MB/type 제한을 API 호출 전에 안내
- README와 요구사항/API/DB/배포/화면/아키텍처/로드맵 문서 갱신

## 추가한 파일

- `backend/src/main/java/com/example/collaboration/message/UserImageUploadUsage.java`
- `backend/src/main/java/com/example/collaboration/message/UserImageUploadUsageRepository.java`

## 수정한 파일

- `backend/src/main/java/com/example/collaboration/message/ProjectMessageImageStorage.java`
- `backend/src/main/java/com/example/collaboration/message/ProjectMessageService.java`
- `backend/src/main/resources/application.properties`
- `backend/.env.example`
- `frontend/src/features/dashboard/DashboardPage.jsx`
- `frontend/src/features/dashboard/pages/MessagesPage.jsx`
- `README.md`
- `docs/requirements.md`
- `docs/api-spec.md`
- `docs/db-design.md`
- `docs/deployment.md`
- `docs/screen-design.md`
- `docs/architecture.md`
- `docs/roadmap.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `.\gradlew.bat --no-daemon bootJar` 성공
- `npm.cmd run lint` 성공
- `npm.cmd run build` 성공
- Vite build의 기존 500 kB 초과 chunk 경고는 유지됨

## 복구 기준

이 step만 되돌리려면 `UserImageUploadUsage`와 Repository, 서비스의 사용량 검사/저장, S3 허용 타입/크기 변경, 프론트 3MB/type 제한, 관련 문서와 SQL 기록을 제거한다.

---

# STEP-83 Backend Configuration Example Relocation

## 목적

백엔드 환경변수 예제 파일을 `.env.example` 대신 Spring resource의 properties 예제 파일로 정리한다.

## 주요 변경

- `backend/.env.example` 삭제
- `backend/src/main/resources/application.properties.example` 추가
- 예제 값을 Spring properties 형식으로 정리
- 실제 비밀번호, JWT Secret, AWS Access Key는 placeholder로만 표기
- 배포 문서의 백엔드 예제 파일 경로 갱신

## 추가한 파일

- `backend/src/main/resources/application.properties.example`

## 삭제한 파일

- `backend/.env.example`

## 수정한 파일

- `docs/deployment.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- 설정 예제 파일과 문서 경로만 변경해 빌드 검증은 생략했다.

## 복구 기준

이 step만 되돌리려면 `application.properties.example`을 제거하고 `backend/.env.example`을 이전 환경변수 예제 형식으로 복원한다.

---

# STEP-84 Development Environment Ignore And Deploy Env Cleanup

## 목적

개발용 실제 환경값을 저장소에서 제외하고, 배포용 값은 Vercel/Render 환경변수 주입 기준으로 정리한다.

## 주요 변경

- `.gitignore`에 백엔드 개발용 `application-dev.properties`, `.yml`, `.yaml` 추가
- `.gitignore`에 프론트 개발용 `frontend/.env.local`, `frontend/.env.development`, `frontend/.env.development.local` 추가
- 추적 중이던 `backend/src/main/resources/application-dev.properties` 삭제
- 공개 가능한 로컬 datasource 기본값을 `application.properties`에 추가
- `application-dev.properties.example` 추가
- README, 배포 문서, 아키텍처 문서에 개인 개발값은 환경변수 또는 ignored dev properties로만 관리한다고 기록

## 추가한 파일

- `backend/src/main/resources/application-dev.properties.example`

## 삭제한 파일

- `backend/src/main/resources/application-dev.properties`

## 수정한 파일

- `.gitignore`
- `backend/src/main/resources/application.properties`
- `README.md`
- `docs/deployment.md`
- `docs/architecture.md`
- `docs/test-result.md`
- `docs/ai-usage.md`
- `prompt/additional_prompt.md`
- `prompt/step_report.md`

## 검증 결과

- `git check-ignore -v --no-index backend\src\main\resources\application-dev.properties ...` 성공
- `.\gradlew.bat --no-daemon bootJar` 성공

## 복구 기준

이 step만 되돌리려면 `.gitignore`의 개발 설정 패턴과 `application-dev.properties.example`, `application.properties`의 로컬 datasource 기본값을 제거하고, 추적 대상 `application-dev.properties`를 복원한다.

---
