# 배포 방법

## 배포 구성

| 영역 | 플랫폼 | 설명 |
| --- | --- | --- |
| Frontend | Vercel | React JavaScript/Vite 정적 빌드 배포 |
| Backend | Render | Spring Boot API 서버 배포 |
| Database | Supabase | PostgreSQL 데이터베이스 |

## 환경변수

환경 분리 기준은 `DEV`와 `PROD`다. 프론트엔드는 `VITE_PROJECT_ENVIRONMENT`, 백엔드는 `application.properties`의 `project_environment`를 사용한다. 백엔드는 이 값으로 Spring profile을 자동 선택하며, `SPRING_PROFILES_ACTIVE`가 이미 있으면 그 값을 우선한다.

### Frontend

```env
VITE_PROJECT_ENVIRONMENT=PROD
VITE_API_BASE_URL=https://taskflow-api.example.com
VITE_WS_BASE_URL=wss://taskflow-api.example.com/ws
```

프론트엔드는 Vite 규칙 때문에 `PROJECT_ENVIRONMENT`가 아니라 `VITE_PROJECT_ENVIRONMENT`를 사용한다. `VITE_PROJECT_ENVIRONMENT=DEV`일 때는 `VITE_DEV_API_BASE_URL`, `VITE_DEV_WS_BASE_URL` 또는 기본 localhost 값을 사용한다.

### Backend

```env
PROJECT_ENVIRONMENT=PROD
SPRING_DATASOURCE_URL=jdbc:postgresql://db.example.supabase.co:5432/postgres
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your-database-password
JWT_SECRET=replace-with-at-least-32-byte-random-secret
JWT_EXPIRATION_MS=86400000
REFRESH_TOKEN_EXPIRATION_MS=1209600000
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
FRONTEND_ORIGIN=https://taskflow.example.vercel.app
DB_POOL_MAX_SIZE=5
DB_POOL_MIN_IDLE=0
DB_CONNECTION_TIMEOUT_MS=30000
DB_VALIDATION_TIMEOUT_MS=5000
DB_IDLE_TIMEOUT_MS=600000
DB_MAX_LIFETIME_MS=840000
DB_KEEPALIVE_TIME_MS=300000
DB_PREPARE_THRESHOLD=0
```

`project_environment=DEV`에서는 백엔드가 공개 가능한 로컬 PostgreSQL 기본값을 사용한다. 로컬 DB 계정이 다르면 `DEV_SPRING_DATASOURCE_URL`, `DEV_SPRING_DATASOURCE_USERNAME`, `DEV_SPRING_DATASOURCE_PASSWORD`를 실행 환경에 등록하거나 `backend/src/main/resources/application-dev.properties.example`을 ignored `application-dev.properties`로 복사해 사용한다. Render 배포에서는 `PROJECT_ENVIRONMENT=PROD` 환경변수를 등록해 `project_environment=${PROJECT_ENVIRONMENT:DEV}`를 덮어쓴다.

실제 비밀번호, API 키, JWT Secret은 저장소에 커밋하지 않는다. 프론트엔드는 `frontend/.env.example`, 백엔드는 `backend/src/main/resources/application.properties.example`과 `backend/src/main/resources/application-dev.properties.example`만 예시로 제공한다. `JWT_SECRET`은 HS256 서명을 위해 최소 32바이트 이상인 랜덤 문자열을 사용한다.

## Supabase 설정

1. Supabase 프로젝트를 생성한다.
2. PostgreSQL 연결 정보를 확인한다.
3. 새 DB라면 README의 `Supabase 스키마` 초기화 SQL로 전체 애플리케이션 테이블을 생성한다.
4. 백엔드 환경변수에 DB 연결 정보를 등록한다.
5. 운영 DB에는 샘플 비밀번호나 테스트 토큰을 저장하지 않는다.

초기화 SQL은 `drop table`을 포함하므로 기존 데이터가 있는 운영 DB에는 사용하지 않는다. 기존 운영 DB에 카드 일정 기능, 초대 비밀번호 기능, 조회 인덱스를 보강하는 경우에는 전체 테이블을 재생성하지 말고 아래 SQL을 먼저 적용한다.

```sql
alter table tasks
  add column if not exists start_date date,
  add column if not exists due_date date,
  add column if not exists completed_date date;

alter table project_members
  add column if not exists invite_password_hash varchar(255);

create index if not exists idx_projects_owner_created_at
  on projects(owner_id, created_at desc);

create index if not exists idx_tasks_project_status_position
  on tasks(project_id, status, position);

create index if not exists idx_project_members_user_status
  on project_members(user_id, status, requested_at desc);

create index if not exists idx_project_members_project_requested_at
  on project_members(project_id, requested_at asc);

create table if not exists project_documents (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  task_id bigint references tasks(id) on delete set null,
  parent_id bigint references project_documents(id) on delete cascade,
  type varchar(20) not null default 'DOCUMENT',
  title varchar(120) not null,
  content varchar(5000),
  pinned boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp
);

alter table project_documents
  add column if not exists parent_id bigint,
  add column if not exists type varchar(20) not null default 'DOCUMENT',
  add column if not exists sort_order integer not null default 0;

alter table project_documents
  alter column content drop not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'fk_project_documents_parent'
  ) then
    alter table project_documents
      add constraint fk_project_documents_parent
      foreign key (parent_id)
      references project_documents(id)
      on delete cascade;
  end if;
end
$$;

create table if not exists project_messages (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  recipient_id bigint references users(id) on delete cascade,
  content varchar(1000),
  attachment_type varchar(20),
  attachment_object_key varchar(500),
  attachment_file_name varchar(255),
  attachment_content_type varchar(100),
  attachment_size bigint,
  created_at timestamp not null default current_timestamp
);

create table if not exists user_image_upload_usages (
  id bigserial primary key,
  user_id bigint not null unique references users(id) on delete cascade,
  uploaded_count integer not null default 1,
  last_uploaded_at timestamp not null default current_timestamp,
  last_object_key varchar(500) not null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp,
  constraint chk_user_image_upload_usages_count
    check (uploaded_count >= 1)
);

alter table project_messages
  alter column content drop not null,
  add column if not exists recipient_id bigint references users(id) on delete cascade,
  add column if not exists attachment_type varchar(20),
  add column if not exists attachment_object_key varchar(500),
  add column if not exists attachment_file_name varchar(255),
  add column if not exists attachment_content_type varchar(100),
  add column if not exists attachment_size bigint;

create table if not exists activity_logs (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  actor_id bigint not null references users(id) on delete cascade,
  type varchar(40) not null,
  summary varchar(200) not null,
  task_id bigint references tasks(id) on delete set null,
  document_id bigint,
  message_id bigint,
  created_at timestamp not null default current_timestamp
);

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

alter table users
  add column if not exists display_name varchar(60),
  add column if not exists avatar_url varchar(500);

alter table projects
  add column if not exists status varchar(30),
  add column if not exists goal varchar(500),
  add column if not exists start_date date,
  add column if not exists due_date date,
  add column if not exists default_invite_role varchar(20),
  add column if not exists invite_expiration_hours integer,
  add column if not exists default_task_status varchar(20),
  add column if not exists deadline_warning_days integer,
  add column if not exists auto_complete_on_done boolean,
  add column if not exists notify_card_changes boolean,
  add column if not exists notify_document_changes boolean,
  add column if not exists notify_messages boolean,
  add column if not exists notify_mentions boolean;

update projects
set
  auto_complete_on_done = coalesce(auto_complete_on_done, true),
  notify_card_changes = coalesce(notify_card_changes, true),
  notify_document_changes = coalesce(notify_document_changes, true),
  notify_messages = coalesce(notify_messages, true),
  notify_mentions = coalesce(notify_mentions, true);

alter table projects
  alter column auto_complete_on_done set default true,
  alter column auto_complete_on_done set not null,
  alter column notify_card_changes set default true,
  alter column notify_card_changes set not null,
  alter column notify_document_changes set default true,
  alter column notify_document_changes set not null,
  alter column notify_messages set default true,
  alter column notify_messages set not null,
  alter column notify_mentions set default true,
  alter column notify_mentions set not null;

create table if not exists user_settings (
  id bigserial primary key,
  user_id bigint not null unique references users(id) on delete cascade,
  density varchar(20) not null default 'comfortable',
  language varchar(10) not null default 'ko',
  notify_invitations boolean not null default true,
  notify_messages boolean not null default true,
  notify_documents boolean not null default true,
  notify_cards boolean not null default true,
  notify_mentions boolean not null default true
);

create table if not exists project_links (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  type varchar(30) not null,
  title varchar(100) not null,
  url varchar(500) not null,
  description varchar(300),
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp
);

create index if not exists idx_project_documents_project_updated_at
  on project_documents(project_id, pinned desc, updated_at desc);

create index if not exists idx_project_documents_tree_order
  on project_documents(project_id, parent_id, type, sort_order);

create index if not exists idx_project_messages_conversation_created_at
  on project_messages(project_id, author_id, recipient_id, created_at asc);

create index if not exists idx_activity_logs_project_created_at
  on activity_logs(project_id, created_at desc);

create index if not exists idx_github_repository_connections_project
  on github_repository_connections(project_id);

create index if not exists idx_project_links_project_type
  on project_links(project_id, type);
```

기존 공개 메시지는 대화 상대를 자동 결정할 수 없어 `recipient_id`가 비어 있는 레거시 데이터로 유지된다. 새 1:1 메시지에는 반드시 수신자가 저장되며 레거시 row는 새 대화 조회 결과에 포함되지 않는다.

Supabase SQL 적용 후에는 Render 로그에서 `column does not exist`, `relation does not exist`, `prepared statement "S_..." already exists`, `Connection is closed` 같은 메시지가 없는지 확인한다. prepared statement 충돌은 `DB_PREPARE_THRESHOLD=0`, 오래된 connection 재사용은 `DB_POOL_*` 환경변수를 우선 점검한다.

## Render 백엔드 배포

1. GitHub 저장소를 Render와 연결한다.
2. Root Directory를 `backend`로 설정한다.
3. Runtime은 `Docker`를 선택한다.
4. Dockerfile Path를 `./Dockerfile`로 설정한다.
5. Backend 환경변수를 등록한다.
6. `PROJECT_ENVIRONMENT=PROD`인지 확인한다.
6. 배포 후 기본 API로 서버 상태를 확인한다.

현재 백엔드는 `backend/Dockerfile`을 사용한다. Dockerfile은 Java 21 JDK 이미지에서 `./gradlew --no-daemon bootJar`로 jar를 만들고, Java 21 JRE 이미지에서 `java -jar app.jar`로 실행한다. Gradle 테스트 실행 이슈가 남아 있으므로 Render Docker build에서는 `test`가 아니라 `bootJar`만 수행한다.

### S3 이미지 메시지 환경변수

```env
AWS_REGION=ap-southeast-2
AWS_S3_BUCKET=실제-버킷명
AWS_ACCESS_KEY_ID=실제-IAM-액세스-키
AWS_SECRET_ACCESS_KEY=실제-IAM-시크릿-키
AWS_S3_UPLOAD_URL_EXPIRATION_SECONDS=300
AWS_S3_DOWNLOAD_URL_EXPIRATION_SECONDS=600
AWS_S3_MAX_IMAGE_SIZE_BYTES=3145728
```

AWS 키는 Render와 로컬 백엔드 환경에만 둔다. Vercel과 프론트 환경변수에는 등록하지 않는다.

포트폴리오 시연 비용 방지를 위해 메시지 이미지 업로드는 사용자 계정당 1회, 3MB 이하의 JPEG, PNG, WebP만 허용한다. S3 버킷은 비공개로 유지하고 아래 CORS 예시에서 실제 로컬/Vercel origin을 사용한다.

```json
[
  {
    "AllowedHeaders": ["Content-Type"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://실제-프론트엔드.vercel.app"
    ],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

IAM 사용자에는 대상 버킷의 메시지 객체에 필요한 최소 권한만 부여한다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::실제-버킷명/projects/*"
    }
  ]
}
```

Render와 Supabase처럼 외부 PostgreSQL을 연결할 때 로그인이나 첫 API 요청에서 간헐적인 DB 오류가 보이면 Hikari pool의 오래된 connection 재사용을 의심한다. 기본 설정은 `DB_POOL_MIN_IDLE=0`, `DB_MAX_LIFETIME_MS=840000`, `DB_KEEPALIVE_TIME_MS=300000` 기준으로 두며, Supabase 플랜의 connection 제한을 넘지 않도록 `DB_POOL_MAX_SIZE`를 작게 유지한다.

Render 로그에 `ERROR: prepared statement "S_..." already exists`와 SQLState `42P05`가 보이면 Supabase pooler와 PostgreSQL JDBC server-side prepared statement가 충돌한 상황일 수 있다. `DB_PREPARE_THRESHOLD=0`을 등록해 JDBC server-side prepared statement를 비활성화한다. Supabase direct connection이나 session pooler를 명확히 사용하는 경우에도 이 값은 안전한 기본값으로 유지할 수 있다.

## Vercel 프론트엔드 배포

1. GitHub 저장소를 Vercel과 연결한다.
2. Root Directory를 `frontend`로 설정한다.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Frontend 환경변수를 등록한다.
   - `VITE_PROJECT_ENVIRONMENT=PROD`
   - `VITE_API_BASE_URL=https://실제-Render-백엔드`
   - `VITE_WS_BASE_URL=wss://실제-Render-백엔드/ws`
6. 배포 후 로그인, 프로젝트 조회, WebSocket 연결을 확인한다.

## CORS 설정

백엔드는 Vercel 프론트엔드 주소를 허용해야 한다.

```text
Allowed Origin: https://taskflow.example.vercel.app
Allowed Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Allowed Headers: Authorization, Content-Type
```

WebSocket 연결도 동일한 origin 정책을 고려한다.

Refresh Token을 HttpOnly Cookie로 전달하므로 배포 환경에서는 HTTPS, `Secure`, `SameSite=None`, CORS credentials 허용 여부를 함께 확인한다. `/api/auth/refresh`, `/api/auth/logout`은 허용된 `FRONTEND_ORIGIN`의 Origin/Referer 요청만 처리한다. `FRONTEND_ORIGIN`은 쉼표로 여러 origin을 지정할 수 있으며 REST CORS, refresh/logout Origin 검증, WebSocket allowed origin에 공통 적용된다.

새로고침 후 로그아웃되거나 `/api/auth/refresh`가 401을 반환하면 아래 값을 먼저 확인한다.

```env
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
FRONTEND_ORIGIN=https://실제-프론트엔드-도메인
```

Vercel 배포 전 로컬 Vite 프론트엔드에서 Render 백엔드를 테스트하는 경우에는 아래처럼 설정한다.

```env
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
FRONTEND_ORIGIN=http://localhost:5173
```

로컬과 Vercel을 동시에 허용해야 하면 아래처럼 쉼표로 나열한다.

```env
FRONTEND_ORIGIN=http://localhost:5173,https://taskflow.example.vercel.app
```

`FRONTEND_ORIGIN`은 실제 접속 URL의 origin과 정확히 같아야 한다. 예를 들어 사용자가 접속하는 주소가 `https://taskflow.vercel.app`이면 Render 환경변수에도 같은 origin이 포함되어야 한다. 프론트엔드와 백엔드가 서로 다른 도메인일 때 `SameSite=Lax` 또는 `Secure=false`이면 브라우저가 Refresh Token Cookie를 `/api/auth/refresh` 요청에 보내지 않아 새로고침 복구가 실패할 수 있다.

## 배포 후 점검

| 번호 | 항목 | 기대 결과 |
| --- | --- | --- |
| D-01 | 프론트 접속 | Vercel URL에서 화면이 열린다. |
| D-02 | 회원가입 | 새 계정이 생성된다. |
| D-03 | 로그인 | Access Token과 Refresh Token이 발급되고 보호 화면으로 이동한다. |
| D-04 | 프로젝트 생성 | Supabase DB에 프로젝트가 저장된다. |
| D-05 | 카드 생성 | 보드에 카드가 표시된다. |
| D-06 | 카드 이동 | 상태와 position이 저장된다. |
| D-07 | WebSocket | 다른 브라우저에 변경 사항이 반영된다. |
| D-08 | 토큰 재발급 | Refresh Token으로 Access Token이 재발급된다. |
| D-09 | WebSocket 재연결 | Access Token 복구 후 STOMP가 다시 연결되고 현재 프로젝트 카드와 초대 목록이 재조회된다. |
| D-10 | 문서/메시지/활동 | 문서 CRUD, 메시지 실시간 수신, 최근 활동 조회가 동작한다. |

## 운영 주의사항

- `.env` 파일을 GitHub에 올리지 않는다.
- Render 무료 플랜 사용 시 콜드 스타트가 발생할 수 있다.
- Supabase 연결 제한을 고려해 커넥션 풀 설정을 과도하게 잡지 않는다.
- WebSocket이 배포 환경에서 정상 upgrade되는지 별도 확인한다.
