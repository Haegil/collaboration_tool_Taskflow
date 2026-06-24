# DB 설계서

## 개요

TaskFlow MVP는 단일 PostgreSQL 데이터베이스를 사용한다. 인증된 사용자는 여러 프로젝트를 생성하고 소유할 수 있으며, 프로젝트 생성 시 해당 프로젝트의 OWNER 멤버십을 가진다. 사용자는 승인된 멤버십을 통해 다른 사용자의 프로젝트에도 참여할 수 있다. 프로젝트는 여러 업무 카드를 가지며, 접근 제어는 `projects.owner_id` fallback과 `project_members`의 OWNER/EDITOR/VIEWER 권한을 함께 사용한다.

## ERD 요약

```text
users 1 ── N projects 1 ── N tasks
users 1 ── 0..1 user_settings
users 1 ── 0..1 user_image_upload_usages
users 1 ── N project_members N ── 1 projects
projects 1 ── N project_documents
projects 1 ── N project_messages
projects 1 ── N activity_logs
projects 1 ── N project_links
projects 1 ── 0..1 github_repository_connections
```

## users 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 사용자 ID | PK |
| email | VARCHAR(255) | 로그인 이메일 | NOT NULL, UNIQUE |
| password | VARCHAR(255) | 해시된 비밀번호 | NOT NULL |
| nickname | VARCHAR(30) | 사용자 닉네임 | NOT NULL |
| display_name | VARCHAR(60) | 협업 화면 표시 이름 | NULL |
| avatar_url | VARCHAR(500) | 아바타 이미지 URL | NULL |
| refresh_token | VARCHAR(500) | 현재 유효한 Refresh Token 해시 | NULL |
| refresh_token_expires_at | TIMESTAMP | Refresh Token 만료일 | NULL |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## projects 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 프로젝트 ID | PK |
| name | VARCHAR(100) | 프로젝트 이름 | NOT NULL |
| description | VARCHAR(500) | 프로젝트 설명 | NULL |
| status | VARCHAR(30) | 프로젝트 상태 | NULL |
| goal | VARCHAR(500) | 프로젝트 목표 | NULL |
| start_date | DATE | 프로젝트 시작일 | NULL |
| due_date | DATE | 프로젝트 마감일 | NULL |
| default_invite_role | VARCHAR(20) | 기본 초대 권한 | NULL, EDITOR/VIEWER |
| invite_expiration_hours | INTEGER | 초대 비밀번호 만료 시간 | NULL |
| default_task_status | VARCHAR(20) | 새 카드 기본 상태 | NULL, TODO/DOING/DONE |
| deadline_warning_days | INTEGER | 마감 경고 기준일 | NULL |
| auto_complete_on_done | BOOLEAN | DONE 이동 시 완료일 자동 입력 여부 | NOT NULL, DEFAULT TRUE |
| notify_card_changes | BOOLEAN | 카드 변경 알림 여부 | NOT NULL, DEFAULT TRUE |
| notify_document_changes | BOOLEAN | 문서 변경 알림 여부 | NOT NULL, DEFAULT TRUE |
| notify_messages | BOOLEAN | 메시지 알림 여부 | NOT NULL, DEFAULT TRUE |
| notify_mentions | BOOLEAN | 멘션 알림 여부 | NOT NULL, DEFAULT TRUE |
| owner_id | BIGINT | 소유자 ID | NOT NULL, FK users(id) |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

기존 데이터가 있는 개발 DB에서 Hibernate `ddl-auto=update`가 기본값 없이 컬럼을 추가할 수 있으므로, 애플리케이션 응답은 위 boolean 설정값이 DB에서 NULL일 때도 `true`로 해석한다. 운영/Supabase에는 `docs/deployment.md`의 SQL처럼 컬럼 추가, NULL 보정, DEFAULT/NOT NULL 설정 순서로 적용한다.

## user_settings 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 설정 ID | PK |
| user_id | BIGINT | 사용자 ID | NOT NULL, UNIQUE, FK users(id) |
| density | VARCHAR(20) | 화면 밀도 | NOT NULL, DEFAULT 'comfortable' |
| language | VARCHAR(10) | UI 언어 | NOT NULL, DEFAULT 'ko' |
| notify_invitations | BOOLEAN | 초대 알림 수신 | NOT NULL, DEFAULT TRUE |
| notify_messages | BOOLEAN | 메시지 알림 수신 | NOT NULL, DEFAULT TRUE |
| notify_documents | BOOLEAN | 문서 알림 수신 | NOT NULL, DEFAULT TRUE |
| notify_cards | BOOLEAN | 카드 알림 수신 | NOT NULL, DEFAULT TRUE |
| notify_mentions | BOOLEAN | 멘션 알림 수신 | NOT NULL, DEFAULT TRUE |

## project_links 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 링크 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| type | VARCHAR(30) | 링크 유형 | NOT NULL, DEPLOYMENT/DESIGN/DOCUMENT/OTHER |
| title | VARCHAR(100) | 링크 제목 | NOT NULL |
| url | VARCHAR(500) | 링크 URL | NOT NULL |
| description | VARCHAR(300) | 링크 설명 | NULL |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 수정일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## tasks 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 카드 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| title | VARCHAR(120) | 카드 제목 | NOT NULL |
| description | VARCHAR(1000) | 카드 설명 | NULL |
| status | VARCHAR(20) | 카드 상태 | NOT NULL |
| position | INTEGER | 컬럼 내 정렬 순서 | NOT NULL |
| start_date | DATE | 카드 시작일 | NULL |
| due_date | DATE | 카드 마감일 | NULL |
| completed_date | DATE | 카드 완료일 | NULL |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 수정일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## project_members 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 멤버십 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| user_id | BIGINT | 사용자 ID | NOT NULL, FK users(id) |
| role | VARCHAR(20) | 권한 | NOT NULL, OWNER/EDITOR/VIEWER |
| status | VARCHAR(20) | 인가 상태 | NOT NULL, PENDING/APPROVED/REJECTED |
| invite_password_hash | VARCHAR(255) | 초대 수락용 일회성 비밀번호 해시 | NULL, PENDING 초대에 사용 |
| requested_at | TIMESTAMP | 인가 요청일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| joined_at | TIMESTAMP | 승인일 | NULL |

## project_documents 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 문서 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| author_id | BIGINT | 작성자 ID | NOT NULL, FK users(id) |
| task_id | BIGINT | 연결 카드 ID | NULL, FK tasks(id) |
| parent_id | BIGINT | 상위 디렉토리 ID | NULL, FK project_documents(id) |
| type | VARCHAR(20) | 항목 유형 | NOT NULL, FOLDER/DOCUMENT |
| title | VARCHAR(120) | 문서 제목 | NOT NULL |
| content | VARCHAR(5000) | 문서 본문 | DOCUMENT는 NOT NULL, FOLDER는 NULL |
| pinned | BOOLEAN | 상단 고정 여부 | NOT NULL, DEFAULT FALSE |
| sort_order | INTEGER | 같은 디렉토리 내 정렬 순서 | NOT NULL, DEFAULT 0 |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 수정일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## project_messages 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 메시지 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| author_id | BIGINT | 작성자 ID | NOT NULL, FK users(id) |
| recipient_id | BIGINT | 수신자 ID | NOT NULL, FK users(id) |
| content | VARCHAR(1000) | 메시지 내용 | 텍스트 메시지는 필수, 이미지 메시지는 NULL 가능 |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## activity_logs 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 활동 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| actor_id | BIGINT | 활동 사용자 ID | NOT NULL, FK users(id) |
| type | VARCHAR(40) | 활동 유형 | NOT NULL |
| summary | VARCHAR(200) | 활동 요약 | NOT NULL |
| task_id | BIGINT | 관련 카드 ID | NULL, FK tasks(id) |
| document_id | BIGINT | 관련 문서 ID | NULL |
| message_id | BIGINT | 관련 메시지 ID | NULL |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## user_image_upload_usages 테이블

포트폴리오 시연 비용 방지를 위해 사용자 계정별 메시지 이미지 업로드 사용 여부를 기록한다. 업로드 URL 발급 전 이 테이블에 사용자 row가 있으면 추가 업로드를 차단한다. 메시지 삭제 후에도 사용량 row는 유지해 계정당 1회 제한을 유지한다.

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 사용량 ID | PK |
| user_id | BIGINT | 사용자 ID | NOT NULL, UNIQUE, FK users(id) |
| uploaded_count | INTEGER | 완료된 이미지 업로드 횟수 | NOT NULL, DEFAULT 1 |
| last_uploaded_at | TIMESTAMP | 마지막 업로드 완료 시각 | NOT NULL |
| last_object_key | VARCHAR(500) | 마지막 업로드 S3 객체 키 | NOT NULL |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 수정일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## github_repository_connections 테이블

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 저장소 연결 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, UNIQUE, FK projects(id) |
| repository_url | VARCHAR(500) | GitHub 저장소 URL | NOT NULL |
| repository_owner | VARCHAR(100) | GitHub owner | NOT NULL |
| repository_name | VARCHAR(100) | GitHub repository 이름 | NOT NULL |
| default_branch | VARCHAR(100) | GitHub 기본 브랜치 | NULL |
| selected_branch | VARCHAR(100) | 프로젝트에서 선택한 브랜치 | NULL |
| personal_access_token | VARCHAR(500) | private 저장소 조회용 Personal access token | NULL, 응답 미노출 |
| created_at | TIMESTAMP | 생성일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 수정일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

## 제약조건

```sql
ALTER TABLE users
  ADD CONSTRAINT uk_users_email
  UNIQUE (email);

ALTER TABLE projects
  ADD CONSTRAINT fk_projects_owner
  FOREIGN KEY (owner_id) REFERENCES users(id)
  ON DELETE CASCADE;

ALTER TABLE tasks
  ADD CONSTRAINT fk_tasks_project
  FOREIGN KEY (project_id) REFERENCES projects(id)
  ON DELETE CASCADE;

ALTER TABLE tasks
  ADD CONSTRAINT chk_tasks_status
  CHECK (status IN ('TODO', 'DOING', 'DONE'));

ALTER TABLE project_members
  ADD CONSTRAINT fk_project_members_project
  FOREIGN KEY (project_id) REFERENCES projects(id)
  ON DELETE CASCADE;

ALTER TABLE project_members
  ADD CONSTRAINT fk_project_members_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE CASCADE;

ALTER TABLE project_members
  ADD CONSTRAINT uk_project_members_project_user
  UNIQUE (project_id, user_id);

ALTER TABLE project_members
  ADD CONSTRAINT chk_project_members_role
  CHECK (role IN ('OWNER', 'EDITOR', 'VIEWER'));

ALTER TABLE project_members
  ADD CONSTRAINT chk_project_members_status
  CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));
```

## 인덱스

| 인덱스 | 대상 | 목적 |
| --- | --- | --- |
| uk_users_email | users(email) | 로그인 이메일 중복 방지 |
| idx_projects_owner_created_at | projects(owner_id, created_at DESC) | 사용자별 프로젝트 최신순 조회 |
| idx_tasks_project_status_position | tasks(project_id, status, position) | 보드 카드 조회와 정렬 |
| uk_project_members_project_user | project_members(project_id, user_id) | 프로젝트별 사용자 멤버십 중복 방지 |
| idx_project_members_user_status | project_members(user_id, status, requested_at DESC) | 사용자별 승인 멤버십 최신순 조회 |
| idx_project_members_project_requested_at | project_members(project_id, requested_at ASC) | 프로젝트 멤버 목록 조회와 정렬 |
| idx_project_documents_project_updated_at | project_documents(project_id, pinned DESC, updated_at DESC) | 프로젝트 문서 고정/최신순 조회 |
| idx_project_documents_tree_order | project_documents(project_id, parent_id, type, sort_order) | 프로젝트 문서 트리 조회 |
| idx_project_messages_conversation_created_at | project_messages(project_id, author_id, recipient_id, created_at ASC) | 프로젝트 내 1:1 대화 조회 |
| uk_user_image_upload_usages_user | user_image_upload_usages(user_id) | 사용자별 이미지 업로드 1회 제한 |
| idx_activity_logs_project_created_at | activity_logs(project_id, created_at DESC) | 최근 활동 조회 |
| idx_github_repository_connections_project | github_repository_connections(project_id) | 프로젝트별 저장소 연결 조회 |

## 샘플 데이터

```sql
INSERT INTO users (email, password, nickname)
VALUES ('demo@example.com', '$2a$10$hashed-password', 'Demo User');

INSERT INTO projects (name, description, owner_id)
VALUES ('TaskFlow MVP', '칸반 협업툴 MVP 개발', 1);

INSERT INTO tasks (project_id, title, description, status, position, start_date, due_date, completed_date)
VALUES
  (1, '프로젝트 생성 API 구현', 'Project CRUD 구현', 'TODO', 0, current_date, current_date + 7, NULL),
  (1, '칸반 보드 UI 작성', 'TODO/DOING/DONE 컬럼 구성', 'DOING', 0, current_date, current_date + 14, NULL),
  (1, '배포 문서 작성', 'Vercel, Render, Supabase 정리', 'DONE', 0, current_date - 7, current_date, current_date);

INSERT INTO project_members (project_id, user_id, role, status, joined_at)
VALUES (1, 1, 'OWNER', 'APPROVED', current_timestamp);
```

## Entity 매핑 기준

| 테이블 | Entity | 관계 |
| --- | --- | --- |
| users | User | User 1:N Project |
| projects | Project | Project N:1 User, Project 1:N Task |
| tasks | Task | Task N:1 Project |
| project_members | ProjectMember | ProjectMember N:1 Project, ProjectMember N:1 User |
| project_documents | ProjectDocument | ProjectDocument N:1 Project, ProjectDocument N:1 User, ProjectDocument N:1 Task |
| project_messages | ProjectMessage | ProjectMessage N:1 Project, 작성자/수신자 각각 N:1 User |
| user_image_upload_usages | UserImageUploadUsage | UserImageUploadUsage 1:1 User |
| activity_logs | ActivityLog | ActivityLog N:1 Project, ActivityLog N:1 User, ActivityLog N:1 Task |
| github_repository_connections | GithubRepositoryConnection | GithubRepositoryConnection 1:1 Project |

Entity 구현에서는 Lombok `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`를 사용한다. JPA 기본 생성자는 protected로 제한하고, 상태 변경은 setter 남발 대신 명시적인 도메인 메서드로 처리한다.

## 현재 접근 제어

REST API와 WebSocket SUBSCRIBE 권한은 `projects.owner_id == currentUser.id` fallback 또는 승인된 `project_members` 멤버십을 기준으로 판단한다.

| 권한 | 프로젝트 조회 | 카드 작업 | 프로젝트 수정/삭제 | 멤버 관리 | WebSocket 구독 |
| --- | --- | --- | --- | --- | --- |
| OWNER | 가능 | 가능 | 가능 | 가능 | 가능 |
| EDITOR | 가능 | 가능 | 불가 | 불가 | 가능 |
| VIEWER | 가능 | 불가 | 불가 | 불가 | 가능 |

기존 소유자 전용 데이터에 OWNER 멤버십 row가 없더라도 `projects.owner_id == currentUser.id`이면 계속 접근할 수 있다. 새 프로젝트 생성 시에는 생성자인 현재 로그인 사용자의 OWNER 멤버십을 함께 생성한다.

## JWT 토큰 저장 정책

MVP에서는 Access Token과 Refresh Token을 분리한다.

| 토큰 | 저장 위치 | 용도 |
| --- | --- | --- |
| Access Token | 프론트엔드 전역 상태 | REST API Authorization 헤더와 WebSocket CONNECT 인증에 사용 |
| Refresh Token | `users.refresh_token` + HttpOnly Cookie | Access Token 재발급에 사용, 프론트 JavaScript 상태에는 저장하지 않음 |

Refresh Token은 사용자별로 하나만 유효하게 관리한다. 로그인 시 새 Refresh Token을 발급하고 해시한 값을 `users.refresh_token`에 저장하며, 만료 시각을 `users.refresh_token_expires_at`에 저장한다. 원본 Refresh Token은 HttpOnly Cookie로 내려준다. 로그아웃 시 해당 필드를 `NULL`로 변경하고 Cookie를 만료시킨다.

Refresh Token 재발급 요청이 성공하면 기존 Refresh Token을 폐기하고 새 Refresh Token을 발급해 DB 해시와 Cookie를 함께 rotation한다. DB에는 Refresh Token 원문을 저장하지 않는다.

## 카드 position 정책

MVP에서는 각 상태 컬럼을 세로 단일 리스트로 보고, 드래그가 끝날 때 해당 컬럼의 카드 position을 화면 순서대로 재계산한다.

```text
TODO
  card A -> position 0
  card B -> position 1
  card C -> position 2
```

다른 컬럼으로 이동한 경우에는 출발 컬럼과 도착 컬럼의 position을 모두 0, 1, 2 순서로 다시 맞춘다. 한 줄에 여러 카드를 배치하는 grid형 보드, 좌표 기반 drop 계산, 충돌 영역 보정은 추후 확장으로 둔다.

## 카드 일정 필드

카드는 선택 입력 일정 필드로 `start_date`, `due_date`, `completed_date`를 가진다. 시작일은 마감일 또는 완료일보다 늦을 수 없다. 카드가 DONE으로 이동될 때 완료일이 비어 있으면 서버가 현재 날짜를 자동으로 채우고, DONE이 아닌 상태로 이동되면 완료일을 비운다. 프론트엔드는 이 필드를 타임라인, 리스트 날짜 필터, 리포트 지표에 사용한다.

## 협업 확장 모델

사용자 협업 권한 관리를 위해 `project_members` 테이블을 사용한다. 현재 구현은 인증된 모든 사용자가 자기 프로젝트를 생성하고 OWNER가 되는 구조이며, OWNER가 이미 가입된 사용자를 이메일로 찾아 `PENDING` 초대를 생성한다. 초대받은 사용자는 상단 Bell 초대함에서 수락/거절할 수 있고, 수락 시 초대마다 설정된 일회성 비밀번호를 입력해 검증을 통과해야 `APPROVED` 멤버가 된다.

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| id | BIGSERIAL | 멤버십 ID | PK |
| project_id | BIGINT | 프로젝트 ID | NOT NULL, FK projects(id) |
| user_id | BIGINT | 사용자 ID | NOT NULL, FK users(id) |
| role | VARCHAR(20) | 권한 | NOT NULL, OWNER/EDITOR/VIEWER |
| status | VARCHAR(20) | 인가 상태 | NOT NULL, PENDING/APPROVED/REJECTED |
| invite_password_hash | VARCHAR(255) | 초대 수락용 일회성 비밀번호 해시 | NULL |
| requested_at | TIMESTAMP | 인가 요청일 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| joined_at | TIMESTAMP | 승인일 | NULL |

권한 기준은 다음과 같다.

| 권한 | 설명 |
| --- | --- |
| OWNER | 프로젝트 생성자이며 프로젝트 수정/삭제, 멤버 관리, 카드 작업이 가능한 사용자 |
| EDITOR | 카드 생성, 수정, 이동, 삭제가 가능한 협업 사용자 |
| VIEWER | 프로젝트와 카드 조회, WebSocket 구독만 가능한 사용자 |

현재 API는 `projects.owner_id` fallback과 `project_members.status == APPROVED`, `role` 기준을 함께 사용한다. OWNER 멤버십은 멤버 관리 화면에서 변경하거나 제거할 수 없고, 추가/변경 가능한 협업 권한은 EDITOR와 VIEWER다.

기존 운영 DB를 최신 카드 일정, 초대 비밀번호, 조회 인덱스 사양으로 보강하는 경우에는 아래 SQL을 먼저 적용한다.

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
  title varchar(120) not null,
  content varchar(5000) not null,
  pinned boolean not null default false,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp
);

create table if not exists project_messages (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  author_id bigint not null references users(id) on delete cascade,
  recipient_id bigint not null references users(id) on delete cascade,
  content varchar(1000),
  attachment_type varchar(20),
  attachment_object_key varchar(500),
  attachment_file_name varchar(255),
  attachment_content_type varchar(100),
  attachment_size bigint,
  created_at timestamp not null default current_timestamp
);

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

create index if not exists idx_project_documents_project_updated_at
  on project_documents(project_id, pinned desc, updated_at desc);

alter table project_messages
  add column if not exists recipient_id bigint references users(id) on delete cascade;

create index if not exists idx_project_messages_conversation_created_at
  on project_messages(project_id, author_id, recipient_id, created_at asc);

create index if not exists idx_activity_logs_project_created_at
  on activity_logs(project_id, created_at desc);
```

기존 공개 프로젝트 메시지는 수신자를 판별할 수 없으므로 `recipient_id`가 `NULL`인 레거시 row로 남는다. 새 1:1 대화 조회에서는 이 row를 제외하며, 운영 확인 후 별도 보관 또는 삭제 정책을 결정한다. 신규 메시지는 애플리케이션에서 `recipient_id`를 필수로 저장한다.

## 메시지 이미지 첨부

이미지는 비공개 S3 객체로 저장하고 DB에는 만료되는 URL 대신 객체 키와 파일 메타데이터를 저장한다. 포트폴리오 시연 비용 방지를 위해 사용자 계정당 1회, 3MB 이하의 JPEG, PNG, WebP만 허용한다.

| 컬럼명 | 타입 | 설명 | 제약조건 |
| --- | --- | --- | --- |
| attachment_type | VARCHAR(20) | 첨부 유형 | NULL 또는 IMAGE |
| attachment_object_key | VARCHAR(500) | S3 객체 키 | 이미지 메시지에서 필수 |
| attachment_file_name | VARCHAR(255) | 원본 파일명 | 이미지 메시지에서 필수 |
| attachment_content_type | VARCHAR(100) | MIME 타입 | 이미지 메시지에서 필수 |
| attachment_size | BIGINT | 바이트 크기 | 이미지 메시지에서 필수 |

운영 DB에는 아래 SQL을 적용한다.

```sql
alter table project_messages
  alter column content drop not null,
  add column if not exists attachment_type varchar(20),
  add column if not exists attachment_object_key varchar(500),
  add column if not exists attachment_file_name varchar(255),
  add column if not exists attachment_content_type varchar(100),
  add column if not exists attachment_size bigint;

alter table project_messages
  drop constraint if exists chk_project_messages_attachment_type;

alter table project_messages
  add constraint chk_project_messages_attachment_type
  check (attachment_type is null or attachment_type in ('IMAGE'));
```

## GitHub 저장소 연결

프로젝트별 GitHub 저장소 연결은 MVP에서 OAuth 없이 Personal access token(classic)을 선택 입력받아 처리한다. Public 저장소는 토큰 없이 조회할 수 있고, private 저장소는 최소 repository contents read 권한이 필요하다. 토큰은 프론트 응답으로 반환하지 않고 `tokenConfigured` 여부만 전달한다. 추후 OAuth2.0 로그인 또는 GitHub App 연동을 도입할 때 별도 provider/account 연결 테이블로 확장한다.

운영 DB에는 아래 SQL을 적용한다.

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
