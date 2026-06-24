# API 명세서

## 공통 규칙

- Base URL: `/api`
- 인증 방식: `Authorization: Bearer {accessToken}`
- 요청/응답 형식: JSON
- 날짜 형식: ISO 8601 문자열
- 현재 접근 범위: 프로젝트 owner fallback 또는 승인된 `project_members` 멤버십 기준으로 접근 가능
- 카드 변경은 REST API에서만 처리하고, WebSocket은 변경 성공 이벤트 수신에 사용
- Access Token은 프론트엔드 전역 상태에서 관리한다.
- Refresh Token은 `users` 테이블에서 사용자별로 관리하고, 클라이언트 JavaScript 전역 상태에는 저장하지 않는다.
- Refresh Token 전달은 HttpOnly Cookie 방식을 우선한다.
- Refresh Token은 DB에 원문 저장하지 않고 해시로 저장한다.
- Refresh Token 재발급 성공 시 새 Refresh Token으로 rotation한다.

## 공통 에러 응답

```json
{
  "message": "요청을 처리할 수 없습니다.",
  "code": "BAD_REQUEST"
}
```

| 상태 코드 | 의미 |
| --- | --- |
| 400 | 잘못된 요청 |
| 401 | 인증 필요 또는 인증 실패 |
| 403 | 접근 권한 없음 |
| 404 | 리소스 없음 |
| 409 | 중복 리소스 |
| 500 | 서버 오류 |

## 현재 협업 권한 기준

현재 REST API 접근 권한은 프로젝트 owner fallback 또는 승인된 `project_members` 멤버십을 기준으로 아래 정책을 따른다.

| 권한 | 조회 API | 카드 변경 API | 프로젝트 수정/삭제 | 멤버 권한 관리 |
| --- | --- | --- | --- | --- |
| OWNER | 가능 | 가능 | 가능 | 가능 |
| EDITOR | 가능 | 가능 | 불가 | 불가 |
| VIEWER | 가능 | 불가 | 불가 | 불가 |

## Auth

### 회원가입

```http
POST /api/auth/signup
```

Request:

```json
{
  "email": "demo@example.com",
  "password": "Password123!",
  "nickname": "Demo User"
}
```

비밀번호는 8자 이상이며 영문 대소문자, 숫자, `!@#$%^&*` 특수문자만 사용할 수 있다.

Response 201:

```json
{
  "id": 1,
  "email": "demo@example.com",
  "nickname": "Demo User",
  "createdAt": "2026-06-03T12:00:00Z"
}
```

### 로그인

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "demo@example.com",
  "password": "Password123!"
}
```

Response 200:

```json
{
  "accessToken": "jwt-token",
  "user": {
    "id": 1,
    "email": "demo@example.com",
    "nickname": "Demo User"
  }
}
```

로그인 성공 시 서버는 Refresh Token을 발급하고 해시한 값을 `users.refresh_token`, 만료 시각을 `users.refresh_token_expires_at`에 저장한다. Refresh Token 원본은 HttpOnly Cookie로 내려준다. 프론트엔드는 응답 body의 Access Token만 전역 상태에 저장해 API 요청과 WebSocket CONNECT에 사용한다.

### 토큰 재발급

```http
POST /api/auth/refresh
```

Request:

HttpOnly Cookie의 Refresh Token을 사용한다. Request body는 없다.

Response 200:

```json
{
  "accessToken": "new-jwt-token"
}
```

서버는 Cookie로 전달된 Refresh Token을 해시해 `users.refresh_token`과 일치하는지 확인하고, 만료되지 않았으면 새 Access Token을 발급한다. 이때 새 Refresh Token도 함께 발급해 DB 해시와 Cookie를 rotation한다. 유효하지 않으면 401을 반환한다.

### 로그아웃

```http
POST /api/auth/logout
```

Request:

HttpOnly Cookie의 Refresh Token을 사용한다. Request body는 없다.

Response 204: Body 없음

로그아웃 시 서버는 해당 사용자의 `refresh_token`, `refresh_token_expires_at`을 비우고 Refresh Token Cookie를 만료시킨다. 프론트엔드는 전역 상태의 Access Token을 제거한다.

Refresh Token Cookie를 사용하는 `/api/auth/refresh`, `/api/auth/logout`은 허용된 프론트엔드 Origin에서 온 요청만 처리한다. 배포 환경에서는 HTTPS, HttpOnly, Secure, SameSite=None, CORS credentials 설정을 함께 적용한다.

### 내 정보 조회

```http
GET /api/auth/me
```

Response 200:

```json
{
  "id": 1,
  "email": "demo@example.com",
  "nickname": "Demo User",
  "displayName": "Demo",
  "avatarUrl": "https://example.com/avatar.png"
}
```

## Account Settings

### 내 프로필 수정

```http
PATCH /api/users/me/profile
```

Request:

```json
{
  "nickname": "Demo User",
  "displayName": "Demo",
  "avatarUrl": "https://example.com/avatar.png"
}
```

Response 200: `GET /api/auth/me`와 같은 사용자 응답.

### 내 비밀번호 변경

```http
POST /api/users/me/password
```

Request:

```json
{
  "currentPassword": "Password123!",
  "newPassword": "NewPassword123!"
}
```

Response 204: Body 없음. 현재 비밀번호를 확인한 뒤 새 비밀번호를 해시 저장하고 기존 Refresh Token을 만료시킨다.

### 내 설정 조회/수정

```http
GET /api/users/me/settings
PATCH /api/users/me/settings
```

Request:

```json
{
  "density": "comfortable",
  "language": "ko",
  "notifyInvitations": true,
  "notifyMessages": true,
  "notifyDocuments": true,
  "notifyCards": true,
  "notifyMentions": true
}
```

Response 200: 요청과 같은 설정 객체.

## Project

### 프로젝트 목록 조회

```http
GET /api/projects
```

Response 200:

```json
[
  {
    "id": 1,
    "name": "TaskFlow MVP",
    "description": "칸반 협업툴 MVP 개발",
    "ownerId": 1,
    "currentUserRole": "OWNER",
    "createdAt": "2026-06-03T12:00:00Z"
  }
]
```

### 프로젝트 생성

```http
POST /api/projects
```

인증된 모든 사용자가 호출할 수 있다. 생성된 프로젝트의 `ownerId`는 현재 로그인 사용자 ID이며, 생성자는 자동으로 `OWNER` 멤버십을 가진다.

Request:

```json
{
  "name": "TaskFlow MVP",
  "description": "칸반 협업툴 MVP 개발"
}
```

Response 201:

```json
{
  "id": 1,
  "name": "TaskFlow MVP",
  "description": "칸반 협업툴 MVP 개발",
  "ownerId": 1,
  "currentUserRole": "OWNER",
  "createdAt": "2026-06-03T12:00:00Z"
}
```

### 프로젝트 수정

```http
PUT /api/projects/{id}
```

Request:

```json
{
  "name": "TaskFlow v1",
  "description": "MVP 개발 프로젝트"
}
```

Response 200: 생성 응답과 동일한 프로젝트 객체

프로젝트 응답의 `currentUserRole`은 현재 로그인 사용자의 해당 프로젝트 권한이다. 값은 `OWNER`, `EDITOR`, `VIEWER` 중 하나다. 프로젝트 생성자는 자동으로 `OWNER` 멤버십을 가진다.

### 프로젝트 설정 수정

```http
PATCH /api/projects/{id}/settings
```

OWNER만 수정할 수 있다.

Request:

```json
{
  "status": "ACTIVE",
  "goal": "MVP 안정화",
  "startDate": "2026-06-19",
  "dueDate": "2026-07-31",
  "defaultInviteRole": "EDITOR",
  "inviteExpirationHours": 72,
  "defaultTaskStatus": "TODO",
  "deadlineWarningDays": 3,
  "autoCompleteOnDone": true,
  "notifyCardChanges": true,
  "notifyDocumentChanges": true,
  "notifyMessages": true,
  "notifyMentions": true
}
```

Response 200: 프로젝트 응답. 기본 초대 권한은 `EDITOR` 또는 `VIEWER`, 기본 카드 상태는 `TODO`, `DOING`, `DONE` 중 하나다.

### 프로젝트 삭제

```http
DELETE /api/projects/{id}
```

Response 204: Body 없음

### 프로젝트 링크 조회/생성/수정/삭제

```http
GET /api/projects/{projectId}/links
POST /api/projects/{projectId}/links
PUT /api/projects/{projectId}/links/{linkId}
DELETE /api/projects/{projectId}/links/{linkId}
```

OWNER, EDITOR, VIEWER는 링크를 조회할 수 있고 OWNER만 생성/수정/삭제할 수 있다. `type`은 `DEPLOYMENT`, `DESIGN`, `DOCUMENT`, `OTHER` 중 하나다.

Request:

```json
{
  "type": "DEPLOYMENT",
  "title": "Production",
  "url": "https://taskflow.example.com",
  "description": "운영 배포 주소"
}
```

Response 200/201:

```json
{
  "id": 1,
  "projectId": 1,
  "type": "DEPLOYMENT",
  "title": "Production",
  "url": "https://taskflow.example.com",
  "description": "운영 배포 주소",
  "createdAt": "2026-06-19T12:00:00Z",
  "updatedAt": "2026-06-19T12:00:00Z"
}
```

## Project Member

### 멤버 목록 조회

```http
GET /api/projects/{projectId}/members
```

OWNER, EDITOR, VIEWER 모두 조회할 수 있다.

Response 200:

```json
[
  {
    "id": 1,
    "projectId": 1,
    "userId": 1,
    "email": "owner@example.com",
    "nickname": "Owner",
    "role": "OWNER",
    "status": "APPROVED",
    "requestedAt": "2026-06-03T12:00:00Z",
    "joinedAt": "2026-06-03T12:00:00Z"
  }
]
```

### 멤버 초대

```http
POST /api/projects/{projectId}/members
```

OWNER만 호출할 수 있다. 이미 가입된 사용자의 이메일, 부여할 권한, 초대마다 사용할 일회성 비밀번호를 입력하면 `PENDING` 멤버십을 생성한다. 초대받은 사용자는 상단 Bell 초대함에서 수락/거절할 수 있고, 수락 시 일회성 비밀번호 검증을 통과해야 `APPROVED` 멤버가 된다. 추가 가능한 role은 `EDITOR`, `VIEWER`이다.

Request:

```json
{
  "email": "member@example.com",
  "role": "EDITOR",
  "invitePassword": "invite-1234"
}
```

Response 201: 멤버 객체

### 내 초대 목록 조회

```http
GET /api/member-invitations
```

현재 로그인 사용자의 `PENDING` 프로젝트 초대 목록을 조회한다.

Response 200:

```json
[
  {
    "id": 10,
    "projectId": 1,
    "projectName": "TaskFlow",
    "projectDescription": "협업 보드",
    "role": "VIEWER",
    "status": "PENDING",
    "requestedAt": "2026-06-11T12:00:00Z"
  }
]
```

### 초대 수락

```http
POST /api/member-invitations/{memberId}/accept
```

초대받은 사용자만 호출할 수 있다. 일회성 비밀번호가 일치하면 멤버십 상태를 `APPROVED`로 변경하고 프로젝트 접근을 허용한다.

Request:

```json
{
  "invitePassword": "invite-1234"
}
```

Response 200: 멤버 객체

### 초대 거절

```http
POST /api/member-invitations/{memberId}/reject
```

초대받은 사용자만 호출할 수 있다. 멤버십 상태를 `REJECTED`로 변경한다.

Response 204: Body 없음

### 멤버 권한 변경

```http
PATCH /api/projects/{projectId}/members/{memberId}/role
```

OWNER만 호출할 수 있다. OWNER 멤버십은 이 endpoint로 변경할 수 없다.

Request:

```json
{
  "role": "VIEWER"
}
```

Response 200: 멤버 객체

### 멤버 제거

```http
DELETE /api/projects/{projectId}/members/{memberId}
```

OWNER만 호출할 수 있다. OWNER 멤버십은 이 endpoint로 제거할 수 없다.

Response 204: Body 없음

## Task

### 카드 목록 조회

```http
GET /api/projects/{projectId}/tasks
```

Response 200:

```json
[
  {
    "id": 1,
    "projectId": 1,
    "title": "칸반 보드 UI 작성",
    "description": "TODO/DOING/DONE 컬럼 구성",
    "status": "DOING",
    "position": 0,
    "startDate": "2026-06-03",
    "dueDate": "2026-06-17",
    "completedDate": null,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:00:00Z"
  }
]
```

## Project Document

### 문서 목록 조회

```http
GET /api/projects/{projectId}/documents
```

OWNER, EDITOR, VIEWER 모두 조회할 수 있다.

Response 200:

```json
[
  {
    "id": 1,
    "projectId": 1,
    "authorUserId": 1,
    "authorNickname": "Owner",
    "taskId": 10,
    "taskTitle": "카드 생성 API 구현",
    "title": "회의록",
    "content": "오늘 논의한 내용",
    "pinned": true,
    "createdAt": "2026-06-11T12:00:00Z",
    "updatedAt": "2026-06-11T12:10:00Z"
  }
]
```

### 문서 생성

```http
POST /api/projects/{projectId}/documents
```

OWNER와 EDITOR만 호출할 수 있다.

Request:

```json
{
  "title": "회의록",
  "content": "오늘 논의한 내용",
  "pinned": false,
  "taskId": 10
}
```

Response 201: 문서 객체

### 문서 수정

```http
PUT /api/projects/{projectId}/documents/{documentId}
```

OWNER와 EDITOR만 호출할 수 있다.

Request: 문서 생성 요청과 동일

Response 200: 문서 객체

### 문서 삭제

```http
DELETE /api/projects/{projectId}/documents/{documentId}
```

OWNER와 EDITOR만 호출할 수 있다.

Response 204: Body 없음

## Project Message

### 1:1 대화 조회

```http
GET /api/projects/{projectId}/messages/{memberUserId}
```

현재 사용자와 `memberUserId`가 모두 프로젝트에 접근 가능한 사용자여야 한다. 두 사용자 사이의 메시지만 시간순으로 반환한다.

Response 200:

```json
[
  {
    "id": 1,
    "projectId": 1,
    "authorUserId": 1,
    "authorNickname": "Owner",
    "recipientUserId": 2,
    "recipientNickname": "Member",
    "content": "오늘 진행 상황은 어떤가요?",
    "createdAt": "2026-06-11T12:00:00Z"
  }
]
```

### 메시지 작성

```http
POST /api/projects/{projectId}/messages
```

OWNER, EDITOR, VIEWER 모두 작성할 수 있다.

Request:

```json
{
  "content": "오늘 진행 상황은 어떤가요?",
  "recipientUserId": 2
}
```

Response 201: 메시지 객체

### 메시지 이미지 업로드 URL 발급

```http
POST /api/projects/{projectId}/messages/image-upload-url
```

Request:

```json
{
  "recipientUserId": 2,
  "fileName": "design.png",
  "contentType": "image/png",
  "size": 245760
}
```

프로젝트 접근 권한, 대화 상대, 계정별 업로드 사용 여부, MIME 타입, 최대 크기를 확인한 뒤 S3 Presigned PUT URL과 `objectKey`를 반환한다. 포트폴리오 시연 정책상 이미지 업로드는 사용자 계정당 1회만 가능하고, 허용 형식은 JPEG, PNG, WebP이며 최대 크기는 3MB다. 제한을 초과하면 400 또는 409를 반환한다.

### 이미지 메시지 생성

```http
POST /api/projects/{projectId}/messages/images
```

S3 업로드 완료 후 호출한다. 서버는 객체 키 prefix와 S3의 실제 MIME/크기를 다시 검증한 뒤 이미지 메시지를 저장하고 WebSocket 이벤트를 발행한다.

### 이미지 다운로드 URL 발급

```http
GET /api/projects/{projectId}/messages/{messageId}/attachment-url
```

대화 참여자에게만 짧은 만료 시간의 Presigned GET URL을 반환한다.

### 메시지 삭제

```http
DELETE /api/projects/{projectId}/messages/{messageId}
```

작성자만 삭제할 수 있다.

Response 204: Body 없음

## GitHub Repository

### 저장소 연결 조회

```http
GET /api/projects/{projectId}/repository
```

OWNER, EDITOR, VIEWER 모두 조회할 수 있다. 연결된 저장소가 없으면 204를 반환한다. Personal token은 응답에 포함하지 않고 설정 여부만 반환한다.

### 저장소 연결 저장

```http
PUT /api/projects/{projectId}/repository
```

OWNER만 호출할 수 있다. Public 저장소는 토큰 없이 연결할 수 있고, private 저장소는 GitHub Personal access token(classic) 또는 저장소 Contents read 권한이 있는 토큰을 입력한다.

Request:

```json
{
  "repositoryUrl": "https://github.com/owner/repository",
  "selectedBranch": "main",
  "personalAccessToken": "github-token"
}
```

Response 200:

```json
{
  "id": 1,
  "projectId": 1,
  "repositoryUrl": "https://github.com/owner/repository",
  "repositoryOwner": "owner",
  "repositoryName": "repository",
  "defaultBranch": "main",
  "selectedBranch": "main",
  "tokenConfigured": true,
  "updatedAt": "2026-06-19T12:00:00Z"
}
```

### 브랜치 목록

```http
GET /api/projects/{projectId}/repository/branches
```

### 저장소 파일 트리

```http
GET /api/projects/{projectId}/repository/tree?branch=main
```

MVP에서는 `.js`, `.jsx`, `.ts`, `.tsx`, `.md`, `.css`, `.html`, `.json`, `.gradle`, `.java`, `.properties`, `.py`, `.go`, `.rs`, `.rb`, `.php`, `.cs`, `.cpp`, `.kt`, `.swift`, `.sh`, `.yml`, `.yaml`, `.xml`, `.sql`, `.txt` 등 개발용 텍스트 파일만 표시한다.

### 저장소 파일 내용

```http
GET /api/projects/{projectId}/repository/files?path=README.md&branch=main
```

1MB 이하의 지원 확장자 파일만 UTF-8 텍스트로 미리보기한다.

## Activity

### 최근 활동 조회

```http
GET /api/projects/{projectId}/activities
```

OWNER, EDITOR, VIEWER 모두 조회할 수 있다. 최근 50개 활동을 최신순으로 반환한다.

Response 200:

```json
[
  {
    "id": 1,
    "projectId": 1,
    "actorUserId": 1,
    "actorNickname": "Owner",
    "type": "TASK_CREATED",
    "summary": "카드 \"카드 생성 API 구현\" 생성",
    "taskId": 10,
    "documentId": null,
    "messageId": null,
    "createdAt": "2026-06-11T12:00:00Z"
  }
]
```

### 카드 생성

```http
POST /api/projects/{projectId}/tasks
```

Request:

```json
{
  "title": "카드 생성 API 구현",
  "description": "Task create endpoint 작성",
  "status": "TODO",
  "startDate": "2026-06-10",
  "dueDate": "2026-06-17",
  "completedDate": null
}
```

Response 201: 카드 객체

### 카드 수정

```http
PUT /api/tasks/{id}
```

Request:

```json
{
  "title": "카드 수정 API 구현",
  "description": "Task update endpoint 작성",
  "startDate": "2026-06-10",
  "dueDate": "2026-06-18",
  "completedDate": null
}
```

Response 200: 카드 객체

`startDate`, `dueDate`, `completedDate`는 `YYYY-MM-DD` 형식이며 선택값이다. 시작일은 마감일 또는 완료일보다 늦을 수 없다. 카드가 DONE으로 이동될 때 완료일이 비어 있으면 서버가 현재 날짜를 자동 입력한다.

### 카드 삭제

```http
DELETE /api/tasks/{id}
```

Response 204: Body 없음

### 카드 상태/순서 변경

```http
PATCH /api/tasks/{id}/status
```

Request:

```json
{
  "status": "DONE",
  "position": 1,
  "orderedTaskIds": [3, 10, 7]
}
```

Response 200: 카드 객체

MVP에서는 드롭 완료 후 클라이언트가 대상 컬럼의 카드 순서를 계산하고, `orderedTaskIds`를 화면 순서대로 전달한다. 서버는 전달받은 카드 ID 배열을 기준으로 해당 컬럼의 status와 position을 0, 1, 2...로 재계산해 저장한다.

다른 컬럼으로 이동한 경우 출발 컬럼의 position도 다시 맞춰야 한다. 이때 아래 endpoint를 함께 사용할 수 있다.

```http
PATCH /api/projects/{projectId}/tasks/reorder
```

Request:

```json
{
  "columns": {
    "TODO": [1, 2],
    "DOING": [3, 10, 7],
    "DONE": [4]
  }
}
```

Response 200:

```json
[
  {
    "id": 3,
    "projectId": 1,
    "title": "칸반 보드 UI 작성",
    "description": "TODO/DOING/DONE 컬럼 구성",
    "status": "DOING",
    "position": 0,
    "startDate": "2026-06-03",
    "dueDate": "2026-06-17",
    "completedDate": null,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:20:00Z"
  }
]
```
