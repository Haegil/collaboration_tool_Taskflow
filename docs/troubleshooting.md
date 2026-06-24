# 트러블슈팅 기록

## 목적

개발 중 발생한 문제와 해결 과정을 기록한다. 단순 오류 목록이 아니라 원인 분석, 수정 내용, 배운 점을 함께 남긴다.

## 기록 형식

```markdown
## 문제 제목

### 상황

무엇을 하던 중 어떤 문제가 발생했는지 작성한다.

### 원인

확인한 원인 또는 추정 원인을 작성한다.

### 해결

적용한 수정 내용을 작성한다.

### 결과

수정 후 어떻게 검증했는지 작성한다.

### 배운 점

다음에 같은 문제를 피하기 위한 기준을 작성한다.
```

## 예상 이슈 목록

| 영역 | 예상 문제 | 대응 방향 |
| --- | --- | --- |
| CORS | Vercel 프론트에서 Render API 호출 차단 | 백엔드 CORS allowed origin 설정 |
| JWT | 토큰 만료 후 API 401 반복 | 401 수신 시 로그아웃 처리 및 로그인 유도 |
| Refresh Token | Access Token 재발급 실패 | Cookie 전달, `users.refresh_token` 해시 일치 여부, 만료 시간 확인 |
| Login 500 | 로그인 시 간헐적인 서버 오류 | Render/Supabase DB connection pool, JWT Secret 길이, DB 스키마 확인 |
| Token Storage | Access Token이 브라우저 저장소에 남음 | localStorage/sessionStorage 저장 제거, 메모리 전역 상태만 사용 |
| Gradle Test | 테스트 class 파일은 생성되지만 `ClassNotFoundException` 발생 | Gradle/JUnit 6 test runtime classpath 설정 점검 |
| WebSocket | 배포 환경에서 연결 실패 | endpoint, CORS, wss 주소, proxy 설정 확인 |
| WebSocket Auth | JWT 없이 실시간 채널 구독 가능 | CONNECT에서 JWT 검증, SUBSCRIBE에서 projectId 권한 검증 |
| Drag & Drop | 카드 이동 후 서버 저장 실패 | 낙관적 업데이트 복구 처리 |
| Position | 카드 이동 후 순서가 중복됨 | 드롭 후 컬럼별 position을 0, 1, 2 순서로 재계산 |
| DB | Supabase 연결 실패 | 환경변수, SSL, connection URL 확인 |
| DB Prepared Statement | Render 로그에 `prepared statement "S_..." already exists` | Supabase pooler와 PostgreSQL JDBC server-side prepared statement 충돌 가능성, `DB_PREPARE_THRESHOLD=0` 설정 |
| 환경 분리 | 로컬 실행이 Supabase를 보거나 배포가 localhost를 참조함 | 백엔드 `project_environment`, 프론트 `VITE_PROJECT_ENVIRONMENT`, `SPRING_PROFILES_ACTIVE` 우선순위 확인 |
| JPA | 순환 참조 JSON 응답 오류 | Entity를 직접 반환하지 않고 DTO 반환 |
| 배포 | Render 콜드 스타트 | 첫 요청 지연 안내, 헬스 체크 검토 |

## 기록

## 2026-06-03 Gradle 테스트 클래스 로딩 실패

### 상황

Auth 구현 후 `./gradlew.bat test`를 실행했을 때 `com.example.collaboration.CollaborationApplicationTests`를 실행하지 못했다.

### 원인

테스트 class 파일은 `build/classes/java/test`에 생성되었고 `javap`로도 조회되었다. `./gradlew.bat test --info`에서도 컴파일 이후 Gradle Test Executor 런타임에서 같은 `ClassNotFoundException`이 발생했다. 따라서 컴파일 실패가 아니라 Gradle/JUnit 6 테스트 런타임에서 classpath를 해석하는 단계의 문제로 보인다.

### 해결

이번 단계에서는 `./gradlew.bat compileJava`와 `./gradlew.bat bootJar`로 구현 코드 컴파일과 jar 생성을 검증했다.

### 결과

`compileJava`와 `bootJar`는 성공했다. `test`는 후속 작업에서 Gradle/JUnit 실행 구성을 별도로 점검해야 한다.

### 배운 점

OpenJDK 21은 Gradle Java toolchain과 일치하므로 직접 원인으로 보이지 않는다. Spring Boot 4, Gradle 9, JUnit 6 조합에서는 기본 생성 테스트라도 테스트 런타임 구성을 별도로 확인해야 한다.

## 2026-06-09 새로고침 후 로그아웃과 Task 조회 500

### 상황

배포 환경에서 새로고침할 때 로그인 상태가 유지되지 않고, 브라우저 콘솔에 `/api/auth/refresh` 401과 `/api/projects/{projectId}/tasks` 500이 표시되었다.

### 원인

`/api/auth/refresh` 401은 Refresh Token Cookie가 요청에 포함되지 않거나, `FRONTEND_ORIGIN` 검증에 실패할 때 발생할 수 있다. Vercel 또는 로컬 Vite 프론트엔드와 Render 백엔드가 서로 다른 origin이므로 Render 환경에서는 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, 현재 접속 중인 프론트엔드 origin을 포함한 `FRONTEND_ORIGIN` 설정이 필요하다.

`/api/projects/{projectId}/tasks` 500은 TaskRepository의 owner 관계 경로 파생 쿼리를 더 명확하게 지정해 방지하도록 수정했다.

### 해결

프론트엔드 `refreshAccessToken()` 호출을 공유 promise로 묶어 동시에 여러 refresh 요청이 발생하지 않게 했다. 백엔드 TaskRepository 메서드는 `Project_Owner_Id` 형태의 명시적 property traversal로 변경했다.

운영 환경에서는 Render 환경변수를 아래처럼 맞춘다.

```env
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
FRONTEND_ORIGIN=http://localhost:5173
```

Vercel 배포 후에는 쉼표로 여러 origin을 허용할 수 있다.

```env
FRONTEND_ORIGIN=http://localhost:5173,https://실제-프론트엔드-도메인
```

### 결과

`npm.cmd run lint`, `npm.cmd run build`, `./gradlew.bat --no-daemon bootJar` 검증에 성공했다.

### 배운 점

배포 환경의 쿠키 기반 인증은 코드만으로 판단하지 않고 브라우저 Application 탭의 Cookie 저장 여부, Network 탭의 Cookie 전송 여부, Render 환경변수의 실제 프론트 도메인 일치 여부를 함께 확인해야 한다.

## 2026-06-09 로그인 시 간헐적 서버 오류

### 상황

테스트를 위해 로그인할 때 프론트엔드에 “서버 오류가 발생했습니다.”가 자주 표시되었다.

### 원인

백엔드가 500을 반환하면 `GlobalExceptionHandler`의 기본 예외 처리로 인해 프론트엔드에 해당 메시지가 표시된다. 로그인은 사용자 조회, 비밀번호 검증, JWT 생성, Refresh Token 해시 저장을 모두 수행하므로 배포 환경에서는 DB connection 문제나 환경변수 문제가 원인이 될 수 있다.

Render와 Supabase 조합에서는 서버가 유휴 상태였다가 다시 요청을 받을 때 pool에 남아 있던 오래된 PostgreSQL connection을 재사용하면서 간헐적인 DB 예외가 발생할 수 있다. `JWT_SECRET`이 너무 짧아도 JWT 생성 단계에서 문제가 될 수 있으므로 최소 32바이트 이상인지 확인해야 한다.

### 해결

`application.properties`에 Hikari connection pool 설정을 추가했다. 오래된 connection을 오래 들고 있지 않도록 `minimum-idle=0`, `max-lifetime=840000`, `keepalive-time=300000` 기준을 둔다. DB 예외는 일반 500 대신 `DATABASE_UNAVAILABLE` 코드와 503 응답으로 분리했다.

데이터 무결성 제약 위반은 DB 연결 장애가 아니므로 409 `DATA_CONFLICT`로 별도 처리한다. 프로젝트 삭제는 운영 DB별 FK cascade 차이를 보완하기 위해 연관 테이블을 서버에서 명시적 순서로 정리한다.

Render 환경변수에는 아래 값을 등록한다.

```env
DB_POOL_MAX_SIZE=5
DB_POOL_MIN_IDLE=0
DB_CONNECTION_TIMEOUT_MS=30000
DB_VALIDATION_TIMEOUT_MS=5000
DB_IDLE_TIMEOUT_MS=600000
DB_MAX_LIFETIME_MS=840000
DB_KEEPALIVE_TIME_MS=300000
JWT_SECRET=최소-32바이트-이상-랜덤-문자열
```

### 결과

`./gradlew.bat --no-daemon bootJar`로 백엔드 빌드 검증에 성공했다.

### 배운 점

간헐적인 로그인 500은 로그인 로직 자체보다 배포 환경의 DB connection lifecycle에서 발생할 수 있다. Render 로그에서 `Connection is closed`, `JDBCConnectionException`, `Communications link failure`, `too many connections` 같은 메시지를 확인하면 DB pool 설정을 먼저 점검한다.

## 2026-06-10 Supabase prepared statement 이름 충돌

### 상황

Render 로그에 SQLState `42P05`와 함께 `ERROR: prepared statement "S_9" already exists`, `S_10`, `S_11` 같은 메시지가 반복되었다. 프론트엔드에서는 데이터베이스 연결 오류로 표시되었다.

### 원인

PostgreSQL JDBC 드라이버는 같은 SQL이 반복 실행되면 server-side prepared statement를 만들 수 있다. Supabase pooler 또는 재사용된 DB 연결과 함께 사용할 때 이미 존재하는 prepared statement 이름을 다시 만들려고 하면서 `prepared statement already exists` 오류가 발생할 수 있다.

### 해결

`application.properties`에 Hikari data source property를 추가해 PostgreSQL JDBC server-side prepared statement를 비활성화했다.

```properties
spring.datasource.hikari.data-source-properties.prepareThreshold=${DB_PREPARE_THRESHOLD:0}
```

Render 환경변수에도 아래 값을 등록한다.

```env
DB_PREPARE_THRESHOLD=0
```

### 결과

`./gradlew.bat --no-daemon bootJar`로 백엔드 빌드 검증을 수행한다.

### 배운 점

Supabase pooler를 사용할 때는 connection lifecycle뿐 아니라 JDBC prepared statement 동작도 고려해야 한다. `prepared statement "S_..." already exists`는 스키마나 SQL 문법 오류가 아니라 연결 풀/드라이버 prepared statement 설정 문제로 보는 것이 맞다.

## 2026-06-16 개발/배포 환경 분리

### 상황

로컬 개발에서는 프론트, 백엔드, DB가 모두 localhost 기준으로 동작하고, 배포에서는 Vercel, Render, Supabase 기준으로 동작하도록 명시적인 환경 플래그가 필요했다.

### 원인

기존 프론트엔드는 `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`만 직접 읽었고, 백엔드는 `SPRING_PROFILES_ACTIVE=local` 또는 개별 datasource 환경변수에 의존했다. 그래서 로컬과 배포 설정이 문서와 실행 환경마다 흩어질 수 있었다.

### 해결

프론트엔드는 `VITE_PROJECT_ENVIRONMENT=DEV|PROD`, 백엔드는 `application.properties`의 `project_environment=DEV|PROD`를 기준으로 삼았다. 백엔드는 `DEV`를 `dev` Spring profile, `PROD`를 `prod` Spring profile로 변환한다. 기존 `SPRING_PROFILES_ACTIVE`가 있으면 명시 profile을 우선한다.

### 결과

DEV에서는 로컬 Vite, 로컬 Spring Boot, 로컬 PostgreSQL 기본값을 사용하고, PROD에서는 Vercel, Render, Supabase용 환경변수를 사용한다.

### 배운 점

Vite는 브라우저 번들에 `VITE_` 접두사 변수만 노출하므로 프론트 플래그는 `VITE_PROJECT_ENVIRONMENT`로 따로 둔다. 백엔드는 `.properties`의 `project_environment`를 기준으로 삼아 파일에서 실행 환경을 확인할 수 있게 한다.
