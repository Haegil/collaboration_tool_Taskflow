# TaskFlow

TaskFlow는 실시간 칸반 협업툴 MVP입니다. 사용자는 회원가입과 로그인을 한 뒤 언제든지 자기 프로젝트를 만들고, TODO / DOING / DONE 컬럼에서 업무 카드를 관리할 수 있습니다. 카드는 Drag & Drop으로 이동할 수 있고, 같은 프로젝트 화면을 보고 있는 클라이언트는 WebSocket 이벤트로 카드 변경 사항을 받을 수 있습니다.

현재 MVP는 인증된 모든 사용자가 프로젝트를 생성할 수 있고, 프로젝트 생성자를 해당 프로젝트의 OWNER로 둡니다. OWNER는 이미 가입된 다른 사용자를 이메일과 일회성 비밀번호로 초대하고 EDITOR/VIEWER 권한을 관리할 수 있습니다. 초대받은 사용자는 상단 Bell 초대함에서 수락/거절할 수 있으며, 수락 시 일회성 비밀번호 검증을 통과해야 프로젝트에 참여합니다. 승인된 멤버는 OWNER / EDITOR / VIEWER 권한에 따라 접근 범위가 나뉩니다. 프로젝트별 문서, 메시지, 활동 로그도 같은 권한 정책 안에서 사용할 수 있습니다.

## 주요 기능

### 현재 사용 가능

- 이메일/비밀번호 회원가입과 로그인
- 로그아웃과 현재 사용자 조회
- JWT Access Token 인증
- Refresh Token rotation, HttpOnly Cookie 전달, DB 해시 저장
- 프론트엔드와 백엔드 양쪽 이메일/비밀번호 유효성 검사
- 프로젝트 생성, 조회, 수정, 삭제
- 모달 기반 프로젝트 생성/수정
- 모달 기반 업무 카드 생성, 조회, 수정, 삭제
- 카드 시작일, 마감일, 완료일 입력과 표시
- 보드 툴바 카드 제목/설명 검색과 오버플로우 메뉴 TODO/DOING/DONE 상태 필터
- 모달 기반 카드 상세 확인/편집
- 문서 탭의 프로젝트 문서 작성/수정/삭제, 고정 문서, 카드 연결, 문서 검색
- 메시지 탭의 프로젝트 승인 멤버 기반 1:1 대화, 개인 WebSocket 실시간 수신
- 비공개 S3 Presigned URL 기반 메시지 이미지 업로드, 미리보기와 다운로드, 계정당 1회/3MB 제한
- 형상 관리 탭의 GitHub 저장소 연결, 브랜치 선택, 개발 파일 트리와 파일 미리보기
- 카드/문서 생성·수정 최근 활동 로그
- 프로젝트/카드 삭제 확인 모달
- TODO / DOING / DONE 칸반 보드
- 7일/30일 전환 가능한 카드 타임라인
- 검색, 날짜 필터, 정렬 중심 카드 리스트
- 완료율, 지연 카드, 7일 내 마감, 상태별 분포 리포트
- Drag & Drop 카드 이동, 드롭 위치 프리뷰, position 재계산
- WebSocket/STOMP 기반 카드 이벤트 동기화
- WebSocket CONNECT 단계 JWT 검증
- WebSocket SUBSCRIBE 단계 프로젝트 조회 권한 검증
- OWNER / EDITOR / VIEWER 기준 REST API와 화면 버튼 권한 제어
- 모달 기반 이메일 프로젝트 초대, Bell 초대 수락/거절, 권한 변경, 멤버 제거
- Motion 기반 사이드바/헤더/모달 전환 애니메이션
- 라이트/다크 모드 전환과 UI 설정 유지
- 제공된 청사진 이미지를 기준으로 한 반응형 대시보드 UI

### UI는 있으나 아직 기능이 없는 영역

- 알림
- 초대 메일 발송과 초대 만료 시간
- 댓글

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| Frontend | React JavaScript, Vite, React Router, Redux Toolkit, Tailwind CSS, Axios, Motion |
| Drag & Drop | dnd-kit |
| Realtime | STOMP WebSocket, `@stomp/stompjs` |
| Backend | Spring Boot, Spring Security, Spring Data JPA, WebSocket/STOMP |
| Auth | JWT Access Token, Refresh Token HttpOnly Cookie |
| Database | PostgreSQL, Supabase |
| Deploy | Vercel frontend, Render backend |

## 포트폴리오와 시연

- 배포 주소: 제출 시 실제 Vercel 프론트엔드 URL과 Render 백엔드 URL을 기입합니다.
- 화면 캡처: `assets/screenshots/` 폴더를 만들어 로그인, 대시보드, 카드 상세, 멤버 초대, 타임라인/리스트/리포트 화면을 저장하면 README와 발표 자료에 바로 사용할 수 있습니다.
- 권장 시연 흐름: 회원가입 또는 로그인 -> 프로젝트 생성 -> 카드 생성/수정 -> Drag & Drop 이동 -> 두 브라우저 WebSocket 동기화 -> OWNER가 다른 사용자 초대 -> Bell 초대함에서 수락 -> VIEWER/EDITOR 권한 차이 확인.
- 핵심 설명 포인트: Access Token 메모리 저장, Refresh Token HttpOnly Cookie rotation, OWNER/EDITOR/VIEWER 권한, REST 검증 후 WebSocket 이벤트 발행, Supabase/Render 배포 이슈 대응입니다.

## 프로젝트 구조

```text
collaboration-tool-example/
├─ backend/
│  ├─ Dockerfile
│  ├─ build.gradle
│  └─ src/main/java/com/example/collaboration/
├─ frontend/
│  ├─ package.json
│  └─ src/
├─ docs/
│  ├─ requirements.md
│  ├─ screen-design.md
│  ├─ db-design.md
│  ├─ api-spec.md
│  ├─ architecture.md
│  ├─ websocket-spec.md
│  ├─ deployment.md
│  ├─ ai-usage.md
│  ├─ test-result.md
│  └─ troubleshooting.md
├─ prompt/
│  ├─ AGENTS.md
│  ├─ additional_prompt.md
│  ├─ step_report.md
│  └─ reference-docs/
└─ README.md
```

## 환경변수

환경 분리는 `DEV`와 `PROD` 두 값으로 관리합니다.

| 영역 | 환경 플래그 | DEV 기준 | PROD 기준 |
| --- | --- | --- | --- |
| Frontend | `VITE_PROJECT_ENVIRONMENT=DEV|PROD` | 로컬 Vite -> 로컬 백엔드 | Vercel -> Render 백엔드 |
| Backend | `application.properties`의 `project_environment=DEV|PROD` | 로컬 Spring Boot -> 로컬 PostgreSQL | Render -> Supabase PostgreSQL |

백엔드는 `backend/src/main/resources/application.properties`의 `project_environment` 값을 읽어 `DEV`이면 `dev` Spring profile을, `PROD`이면 `prod` Spring profile을 자동 활성화합니다. 기존 `SPRING_PROFILES_ACTIVE`가 명시되어 있으면 그 값을 우선합니다. `project_environment=${PROJECT_ENVIRONMENT:DEV}` 형식이므로 Render에서는 `PROJECT_ENVIRONMENT=PROD` 환경변수로 덮어쓸 수 있습니다.

### Frontend

`frontend/.env.example`을 기준으로 `frontend/.env`를 생성합니다.

```env
VITE_PROJECT_ENVIRONMENT=DEV
VITE_DEV_API_BASE_URL=http://localhost:8080
VITE_DEV_WS_BASE_URL=ws://localhost:8080/ws
```

운영 환경에서는 `VITE_PROJECT_ENVIRONMENT=PROD`와 Render 백엔드 주소를 사용합니다.

```env
VITE_PROJECT_ENVIRONMENT=PROD
VITE_API_BASE_URL=https://your-render-api.onrender.com
VITE_WS_BASE_URL=wss://your-render-api.onrender.com/ws
```

### Backend

로컬 개발 환경은 `backend/src/main/resources/application.properties`의 `project_environment=DEV`를 사용합니다. 기본값은 로컬 PostgreSQL `taskflow` 데이터베이스와 `taskflow` 스키마입니다. 로컬 DB 계정이 다르면 `DEV_*` 값을 실행 환경에 등록하거나, `backend/src/main/resources/application-dev.properties.example`을 `application-dev.properties`로 복사해 개인 로컬 값으로 수정합니다. `application-dev.properties`는 `.gitignore`에 포함되어 커밋하지 않습니다.

```env
project_environment=${PROJECT_ENVIRONMENT:DEV}
DEV_SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/taskflow?currentSchema=taskflow
DEV_SPRING_DATASOURCE_USERNAME=postgres
DEV_SPRING_DATASOURCE_PASSWORD=postgres
DEV_DB_SCHEMA=taskflow
DEV_JPA_DDL_AUTO=update
DEV_FRONTEND_ORIGIN=http://localhost:5173
DEV_REFRESH_COOKIE_SECURE=false
DEV_REFRESH_COOKIE_SAME_SITE=Lax
```

Render 배포 환경은 `PROJECT_ENVIRONMENT=PROD`를 등록해 `application.properties`의 `project_environment`를 덮어씁니다.

```env
PROJECT_ENVIRONMENT=PROD
SPRING_DATASOURCE_URL=jdbc:postgresql://db.example.supabase.co:5432/postgres
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your-database-password
FRONTEND_ORIGIN=https://your-vercel-app.vercel.app
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
JPA_DDL_AUTO=none
JWT_SECRET=replace-with-at-least-32-byte-random-secret
JWT_EXPIRATION_MS=900000
REFRESH_TOKEN_EXPIRATION_MS=1209600000
DB_POOL_MAX_SIZE=5
DB_POOL_MIN_IDLE=0
DB_CONNECTION_TIMEOUT_MS=30000
DB_VALIDATION_TIMEOUT_MS=5000
DB_IDLE_TIMEOUT_MS=600000
DB_MAX_LIFETIME_MS=840000
DB_KEEPALIVE_TIME_MS=300000
DB_PREPARE_THRESHOLD=0
AWS_REGION=ap-southeast-2
AWS_S3_BUCKET=your-private-bucket
AWS_ACCESS_KEY_ID=your-iam-access-key
AWS_SECRET_ACCESS_KEY=your-iam-secret-key
AWS_S3_UPLOAD_URL_EXPIRATION_SECONDS=300
AWS_S3_DOWNLOAD_URL_EXPIRATION_SECONDS=600
AWS_S3_MAX_IMAGE_SIZE_BYTES=3145728
```

AWS 자격 증명은 백엔드 환경에만 등록하고 Vercel 또는 프론트 `.env`에는 넣지 않습니다.

Vercel 배포 전 로컬 Vite 프론트엔드에서 Render 백엔드를 연결해 테스트한다면 Render 환경변수는 아래처럼 둡니다.

```env
REFRESH_COOKIE_SECURE=true
REFRESH_COOKIE_SAME_SITE=None
FRONTEND_ORIGIN=http://localhost:5173
```

로컬과 Vercel을 함께 허용해야 하면 쉼표로 구분합니다.

```env
FRONTEND_ORIGIN=http://localhost:5173,https://your-vercel-app.vercel.app
```

새로고침 후 로그아웃되거나 `/api/auth/refresh`가 401을 반환하면 Render의 `FRONTEND_ORIGIN`에 현재 접속 중인 프론트엔드 origin이 포함되어 있는지, `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`인지 먼저 확인합니다.

로그인 시 간헐적으로 서버 오류가 나면 Supabase/PostgreSQL connection이 유휴 상태에서 끊긴 뒤 오래된 pool connection을 재사용하는 상황일 수 있습니다. 이때는 위 `DB_POOL_*` 값을 Render 환경변수에 등록하고, Supabase 플랜의 connection 제한을 넘지 않도록 `DB_POOL_MAX_SIZE`를 작게 유지합니다.

Render 로그에 `ERROR: prepared statement "S_..." already exists`가 보이면 Supabase pooler와 PostgreSQL JDBC server-side prepared statement가 충돌한 상황일 수 있습니다. 이 프로젝트는 기본값으로 `DB_PREPARE_THRESHOLD=0`을 사용해 server-side prepared statement를 비활성화합니다. Render 환경변수에도 같은 값을 등록합니다.

실제 비밀번호, DB 접속 정보, JWT Secret은 저장소에 커밋하지 않습니다. `JWT_SECRET`은 최소 32바이트 이상인 랜덤 문자열을 사용합니다.

## Supabase 스키마

새 Supabase 프로젝트를 처음 준비한다면 SQL Editor에서 아래 초기화 SQL을 실행합니다. 이 SQL은 기존 테이블을 삭제하고 다시 만들기 때문에 운영 데이터가 있는 DB에는 사용하지 않습니다. 현재 Spring Boot 백엔드는 애플리케이션 레벨에서 인증과 권한 검증을 처리하므로, 별도 DB 레벨 정책을 설계하지 않는 한 RLS는 비활성 상태로 둡니다.

```sql
drop table if exists activity_logs cascade;
drop table if exists project_messages cascade;
drop table if exists user_image_upload_usages cascade;
drop table if exists project_documents cascade;
drop table if exists project_members cascade;
drop table if exists tasks cascade;
drop table if exists projects cascade;
drop table if exists users cascade;

create table users (
  id bigserial primary key,
  email varchar(255) not null,
  password varchar(255) not null,
  nickname varchar(30) not null,
  refresh_token varchar(500),
  refresh_token_expires_at timestamp,
  created_at timestamp not null default current_timestamp,
  constraint uk_users_email
    unique (email)
);

create table projects (
  id bigserial primary key,
  name varchar(100) not null,
  description varchar(500),
  owner_id bigint not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_projects_owner
    foreign key (owner_id)
    references users(id)
    on delete cascade
);

create table tasks (
  id bigserial primary key,
  project_id bigint not null,
  title varchar(120) not null,
  description varchar(1000),
  status varchar(20) not null,
  position integer not null,
  start_date date,
  due_date date,
  completed_date date,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp,
  constraint fk_tasks_project
    foreign key (project_id)
    references projects(id)
    on delete cascade,
  constraint chk_tasks_status
    check (status in ('TODO', 'DOING', 'DONE'))
);

create table project_documents (
  id bigserial primary key,
  project_id bigint not null,
  author_id bigint not null,
  task_id bigint,
  parent_id bigint,
  type varchar(20) not null default 'DOCUMENT',
  title varchar(120) not null,
  content varchar(5000),
  pinned boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp,
  constraint fk_project_documents_project
    foreign key (project_id)
    references projects(id)
    on delete cascade,
  constraint fk_project_documents_author
    foreign key (author_id)
    references users(id)
    on delete cascade,
  constraint fk_project_documents_task
    foreign key (task_id)
    references tasks(id)
    on delete set null,
  constraint fk_project_documents_parent
    foreign key (parent_id)
    references project_documents(id)
    on delete cascade,
  constraint chk_project_documents_type
    check (type in ('FOLDER', 'DOCUMENT')),
  constraint chk_project_documents_content
    check (
      (type = 'FOLDER' and content is null)
      or
      (type = 'DOCUMENT' and content is not null)
    ),
  constraint chk_project_documents_sort_order
    check (sort_order >= 0)
);

create table project_messages (
  id bigserial primary key,
  project_id bigint not null,
  author_id bigint not null,
  recipient_id bigint not null,
  content varchar(1000),
  attachment_type varchar(20),
  attachment_object_key varchar(500),
  attachment_file_name varchar(255),
  attachment_content_type varchar(100),
  attachment_size bigint,
  created_at timestamp not null default current_timestamp,
  constraint fk_project_messages_project
    foreign key (project_id)
    references projects(id)
    on delete cascade,
  constraint fk_project_messages_author
    foreign key (author_id)
    references users(id)
    on delete cascade,
  constraint fk_project_messages_recipient
    foreign key (recipient_id)
    references users(id)
    on delete cascade
);

create table user_image_upload_usages (
  id bigserial primary key,
  user_id bigint not null,
  uploaded_count integer not null default 1,
  last_uploaded_at timestamp not null default current_timestamp,
  last_object_key varchar(500) not null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp,
  constraint fk_user_image_upload_usages_user
    foreign key (user_id)
    references users(id)
    on delete cascade,
  constraint uk_user_image_upload_usages_user
    unique (user_id),
  constraint chk_user_image_upload_usages_count
    check (uploaded_count >= 1)
);

create table activity_logs (
  id bigserial primary key,
  project_id bigint not null,
  actor_id bigint not null,
  type varchar(40) not null,
  summary varchar(200) not null,
  task_id bigint,
  document_id bigint,
  message_id bigint,
  created_at timestamp not null default current_timestamp,
  constraint fk_activity_logs_project
    foreign key (project_id)
    references projects(id)
    on delete cascade,
  constraint fk_activity_logs_actor
    foreign key (actor_id)
    references users(id)
    on delete cascade,
  constraint fk_activity_logs_task
    foreign key (task_id)
    references tasks(id)
    on delete set null
);

create table project_members (
  id bigserial primary key,
  project_id bigint not null,
  user_id bigint not null,
  role varchar(20) not null,
  status varchar(20) not null,
  invite_password_hash varchar(255),
  requested_at timestamp not null default current_timestamp,
  joined_at timestamp,
  constraint fk_project_members_project
    foreign key (project_id)
    references projects(id)
    on delete cascade,
  constraint fk_project_members_user
    foreign key (user_id)
    references users(id)
    on delete cascade,
  constraint uk_project_members_project_user
    unique (project_id, user_id),
  constraint chk_project_members_role
    check (role in ('OWNER', 'EDITOR', 'VIEWER')),
  constraint chk_project_members_status
    check (status in ('PENDING', 'APPROVED', 'REJECTED'))
);

create index idx_projects_owner_created_at
  on projects(owner_id, created_at desc);

create index idx_tasks_project_status_position
  on tasks(project_id, status, position);

create index idx_project_members_user_status
  on project_members(user_id, status, requested_at desc);

create index idx_project_members_project_requested_at
  on project_members(project_id, requested_at asc);

create index idx_project_documents_project_updated_at
  on project_documents(project_id, pinned desc, updated_at desc);

create index idx_project_documents_tree_order
  on project_documents(project_id, parent_id, type, sort_order);

create index idx_project_messages_conversation_created_at
  on project_messages(project_id, author_id, recipient_id, created_at asc);

create index idx_activity_logs_project_created_at
  on activity_logs(project_id, created_at desc);
```

이미 배포된 DB를 최신 사양으로 보강할 때는 테이블을 재생성하지 말고 아래 SQL을 먼저 적용합니다.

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
  updated_at timestamp not null default current_timestamp,
  constraint chk_project_documents_type
    check (type in ('FOLDER', 'DOCUMENT')),
  constraint chk_project_documents_content
    check (
      (type = 'FOLDER' and content is null)
      or
      (type = 'DOCUMENT' and content is not null)
    ),
  constraint chk_project_documents_sort_order
    check (sort_order >= 0)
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

create index if not exists idx_project_documents_project_updated_at
  on project_documents(project_id, pinned desc, updated_at desc);

create index if not exists idx_project_documents_tree_order
  on project_documents(project_id, parent_id, type, sort_order);

create index if not exists idx_project_messages_conversation_created_at
  on project_messages(project_id, author_id, recipient_id, created_at asc);

create index if not exists idx_activity_logs_project_created_at
  on activity_logs(project_id, created_at desc);
```

기존 공개 프로젝트 메시지는 수신자를 자동으로 결정할 수 없으므로 `recipient_id`가 비어 있는 레거시 row로 남고 새 1:1 대화 조회에서는 제외됩니다. 신규 메시지는 애플리케이션에서 수신자를 필수로 저장합니다.

운영 DB 반영 후에는 Render 환경변수의 `DB_PREPARE_THRESHOLD=0`, `DB_POOL_MAX_SIZE`, `FRONTEND_ORIGIN`, Refresh Cookie 설정을 함께 확인합니다.

## 로컬 개발

### Backend

```bash
cd backend
./gradlew.bat bootRun
```

Spring Boot 앱은 IDE 또는 Gradle로 실행합니다. 기본 포트는 `8080`입니다. 로컬 실행은 기본 `project_environment=DEV`로 동작합니다.

로컬 PostgreSQL 기본 연결은 `jdbc:postgresql://localhost:5432/taskflow?currentSchema=taskflow`입니다. 계정 또는 데이터베이스가 다르면 `DEV_SPRING_DATASOURCE_URL`, `DEV_SPRING_DATASOURCE_USERNAME`, `DEV_SPRING_DATASOURCE_PASSWORD`를 실행 환경에 등록하거나 ignored `application-dev.properties`를 사용합니다.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite 앱은 기본적으로 `http://localhost:5173`에서 실행됩니다. `frontend/.env`에는 `VITE_PROJECT_ENVIRONMENT=DEV`와 로컬 백엔드 주소를 둡니다.

## 검증 방법

### Frontend

```bash
cd frontend
npm.cmd run lint
npm.cmd run build
```

Windows PowerShell에서 `npm.ps1` 실행이 차단되면 `npm.cmd`를 사용합니다.

### Backend

```bash
cd backend
./gradlew.bat --no-daemon bootJar
```

현재 `./gradlew.bat test`는 Gradle/JUnit 런타임 class loading 이슈가 있습니다. 상세 내용은 `docs/test-result.md`, `docs/troubleshooting.md`에 기록되어 있습니다. 현재 백엔드 컴파일/패키징 검증은 `bootJar`를 기준으로 합니다.

## API 요약

Base URL: `/api`

| 영역 | Method | Path |
| --- | --- | --- |
| Auth | POST | `/api/auth/signup` |
| Auth | POST | `/api/auth/login` |
| Auth | POST | `/api/auth/refresh` |
| Auth | POST | `/api/auth/logout` |
| Auth | GET | `/api/auth/me` |
| Project | GET | `/api/projects` |
| Project | POST | `/api/projects` |
| Project | PUT | `/api/projects/{id}` |
| Project | DELETE | `/api/projects/{id}` |
| Task | GET | `/api/projects/{projectId}/tasks` |
| Task | POST | `/api/projects/{projectId}/tasks` |
| Task | PUT | `/api/tasks/{id}` |
| Task | DELETE | `/api/tasks/{id}` |
| Task | PATCH | `/api/tasks/{id}/status` |
| Task | PATCH | `/api/projects/{projectId}/tasks/reorder` |
| Document | GET | `/api/projects/{projectId}/documents` |
| Document | POST | `/api/projects/{projectId}/documents` |
| Document | PUT | `/api/projects/{projectId}/documents/{documentId}` |
| Document | DELETE | `/api/projects/{projectId}/documents/{documentId}` |
| Message | GET | `/api/projects/{projectId}/messages/{memberUserId}` |
| Message | POST | `/api/projects/{projectId}/messages` |
| Message | DELETE | `/api/projects/{projectId}/messages/{messageId}` |
| Activity | GET | `/api/projects/{projectId}/activities` |
| Repository | GET | `/api/projects/{projectId}/repository` |
| Repository | PUT | `/api/projects/{projectId}/repository` |
| Repository | GET | `/api/projects/{projectId}/repository/branches` |
| Repository | GET | `/api/projects/{projectId}/repository/tree` |
| Repository | GET | `/api/projects/{projectId}/repository/files` |

WebSocket endpoint:

```text
/ws
```

Task topic:

```text
/topic/projects/{projectId}/tasks
```

Message topic:

```text
/topic/users/{userId}/messages
```

## 배포

### Render Backend

- Root Directory: `backend`
- Runtime: Docker
- Dockerfile Path: `./Dockerfile`
- Render에 `PROJECT_ENVIRONMENT=PROD`와 백엔드 환경변수 등록
- Supabase PostgreSQL connection string 사용

### Vercel Frontend

- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- `VITE_PROJECT_ENVIRONMENT=PROD`, `VITE_API_BASE_URL`, `VITE_WS_BASE_URL` 등록

## 문서

상세 문서는 `docs/`에 있습니다.

- 요구사항: `docs/requirements.md`
- 아키텍처: `docs/architecture.md`
- DB 설계: `docs/db-design.md`
- API 명세: `docs/api-spec.md`
- WebSocket 명세: `docs/websocket-spec.md`
- 화면 설계: `docs/screen-design.md`
- 배포 방법: `docs/deployment.md`
- 테스트 결과: `docs/test-result.md`
- 트러블슈팅: `docs/troubleshooting.md`
- AI 활용 기록: `docs/ai-usage.md`
- 다음 구현 목록: `docs/roadmap.md`

## 알려진 이슈

- 배포 환경에서 회원가입/로그인, 새로고침 후 로그인 유지, 프로젝트/카드 CRUD, Drag & Drop, WebSocket 2브라우저 동기화, OWNER/EDITOR/VIEWER 권한별 동작을 수동 확인했습니다.
- WebSocket은 연결 직전 Access Token이 없으면 Refresh Token Cookie로 새 Access Token을 복구한 뒤 CONNECT를 시도합니다. 재연결 성공 시 프로젝트 목록, 현재 카드 목록, 초대 목록을 다시 조회합니다.
- 카드 검색/필터, 카드 상세 모달, 멤버 관리 모달, 삭제 확인 모달, 문서/메시지/활동 탭은 구현되어 있으며 세부 UI 회귀 확인은 계속 보강할 수 있습니다.
- 초대 메일 발송, 초대 만료 시간, 댓글 기능은 아직 구현되어 있지 않습니다.
- 백엔드 자동 테스트는 Gradle/JUnit 테스트 런타임 이슈를 해결한 뒤 보강해야 합니다.

## 향후 계획

- 자세한 우선순위와 작업 범위는 `docs/roadmap.md`에 정리되어 있습니다.
- 연결 탭을 GitHub, 배포 URL, 디자인 링크 관리 기능으로 연결합니다.
- 댓글과 멘션
- 알림
- 카드 상세 UX 고도화와 저장 상태 세분화
- WebSocket 재연결과 만료 토큰 복구 개선
- 백엔드 자동 테스트
### 실시간 협업 상태

- 초대 수락/거절, 멤버 제거, 프로젝트 삭제를 개인 WebSocket topic으로 즉시 동기화한다.
- 문서/디렉토리 변경을 프로젝트 WebSocket topic으로 동기화하고 문서 탭과 트리에 미확인 붉은 점을 표시한다.
- 메시지는 프로젝트별 최근 대화 상대를 복원하며 `Ctrl+Enter`로 전송하고 Enter 계열은 개행한다.
- 최근 활동에는 카드와 문서의 생성/수정만 표시한다.
