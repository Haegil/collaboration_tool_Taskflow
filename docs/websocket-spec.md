# WebSocket 명세서

## 목적

TaskFlow는 같은 프로젝트 화면에 접속한 클라이언트가 업무 카드 변경 사항을 즉시 확인할 수 있어야 한다. WebSocket은 카드 생성, 수정, 이동, 삭제 이벤트를 프로젝트 단위로 브로드캐스트하는 데 사용한다.

## 기술

- Spring Boot WebSocket
- STOMP
- SockJS 사용 여부는 배포 환경 검증 후 결정
- 프론트엔드 STOMP 클라이언트 사용

## 연결 경로

```text
WebSocket Endpoint: /ws
```

현재 구현 상태:

- `/ws` STOMP endpoint를 제공한다.
- HTTP handshake endpoint `/ws`는 Security에서 permitAll로 둔다.
- simple broker는 `/topic` prefix를 사용한다.
- application destination prefix는 `/app`이다.
- Task 변경 이벤트는 `/topic/projects/{projectId}/tasks`로 발행한다.
- 1:1 Message 변경 이벤트는 작성자와 수신자의 `/topic/users/{userId}/messages`로 발행한다.
- CONNECT JWT 검증과 SUBSCRIBE projectId 조회 권한 검증을 적용한다.

프론트엔드는 STOMP CONNECT 시 JWT를 헤더에 포함한다. 서버는 CONNECT 단계에서 JWT를 검증하고, 검증된 사용자 정보를 WebSocket 세션에 연결한다.

```text
Authorization: Bearer {accessToken}
```

인증되지 않은 사용자는 WebSocket 연결을 허용하지 않는다.

Access Token은 프론트엔드 전역 상태에서 가져온다. 프론트엔드 STOMP client는 최초 연결과 자동 재연결 직전에 메모리 Access Token을 확인하고, 값이 없으면 HttpOnly Cookie 기반 refresh 요청으로 새 Access Token을 발급받은 뒤 CONNECT header를 다시 구성한다. 재연결이 성공하면 프로젝트 목록, 현재 선택 프로젝트의 카드 목록, Bell 초대함을 다시 조회해 끊긴 동안 놓친 REST 기준 최신 상태를 맞춘다.

## 구독 경로

```text
/topic/projects/{projectId}/tasks
/topic/users/{userId}/messages
/topic/users/{userId}/invitations
```

프론트엔드는 사이드바의 미확인 변경 수를 실시간으로 표시하기 위해 현재 사용자가 접근 가능한 프로젝트 목록의 task topic을 모두 구독한다. OWNER, EDITOR, VIEWER는 모두 프로젝트 조회 권한이 있으므로 task topic을 구독할 수 있다. 현재 선택된 프로젝트의 이벤트는 카드 목록에 즉시 반영하고, 선택되지 않은 프로젝트의 이벤트는 사이드바 unread count에 반영한다.

프론트엔드는 현재 로그인 사용자의 message topic과 invitation topic을 구독한다. 두 개인 topic은 본인 userId와 일치하는 destination만 구독할 수 있다.

서버는 SUBSCRIBE 단계에서 project task topic의 `projectId` 조회 권한과 message/invitation topic의 `userId` 본인 여부를 확인한다.

```text
1. WebSocket 세션의 인증 사용자 확인
2. 구독 destination에서 projectId 또는 userId 추출
3. project task topic이면 project owner fallback 또는 승인된 project_members 권한 확인
4. message/invitation topic이면 destination userId와 인증 사용자 id 일치 확인
5. 권한이 있으면 구독 허용
6. 권한이 없으면 구독 거부
```

## MVP 인증/인가 정책

| 단계 | 정책 |
| --- | --- |
| CONNECT | JWT를 검증하고 인증된 사용자만 WebSocket 연결을 허용한다. |
| SUBSCRIBE | `/topic/projects/{projectId}/tasks` 구독 시 projectId 조회 권한을 확인하고, `/topic/users/{userId}/messages`, `/topic/users/{userId}/invitations` 구독 시 본인 userId인지 확인한다. |
| SEND | MVP에서는 클라이언트가 WebSocket SEND로 카드 변경을 요청하지 않는다. |
| EVENT 발행 | 카드 변경 REST API가 성공한 후 서버가 검증된 결과만 WebSocket으로 발행한다. |

카드 생성, 수정, 이동, 삭제는 REST API로만 처리한다. REST API에서 JWT와 프로젝트/카드 접근 권한을 검증하고, DB 저장이 성공한 경우에만 WebSocket 이벤트를 발행한다.

현재 서버는 inbound channel interceptor에서 CONNECT/SUBSCRIBE를 검증한다. SUBSCRIBE 권한 검증 대상 destination은 `/topic/projects/{projectId}/tasks`, `/topic/users/{userId}/messages`, `/topic/users/{userId}/invitations`이다. 프로젝트 task topic은 조회 권한이 필요하고, 개인 message/invitation topic은 본인만 구독할 수 있다.

WebSocket handshake는 인증 없이 통과시키고, STOMP CONNECT에서 Access Token을 필수로 검증한다.

## 서버 발행 조건

| 이벤트 | 발행 시점 |
| --- | --- |
| TASK_CREATED | 카드 생성 API 성공 후 |
| TASK_UPDATED | 카드 수정 API 성공 후 |
| TASK_MOVED | 카드 상태 또는 position 변경 API 성공 후 |
| TASK_DELETED | 카드 삭제 API 성공 후 |
| MESSAGE_CREATED | 메시지 작성 API 성공 후 |
| MESSAGE_DELETED | 메시지 삭제 API 성공 후 |
| INVITATION_CREATED | OWNER가 멤버 초대 API 성공 후 |
| INVITATION_UPDATED | 초대 수락/거절 API 성공 후 |

현재 서버는 Task REST API 성공 후 `SimpMessagingTemplate`으로 이벤트를 발행한다.

서버는 클라이언트가 보낸 임의의 WebSocket 메시지를 신뢰하지 않는다. MVP의 WebSocket은 변경 명령 채널이 아니라 서버 검증 완료 이벤트를 전달하는 채널이다.

## 이벤트 공통 형식

```json
{
  "type": "TASK_CREATED",
  "projectId": 1,
  "task": {
    "id": 10,
    "projectId": 1,
    "title": "카드 생성 API 구현",
    "description": "Task create endpoint 작성",
    "status": "TODO",
    "position": 0,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:00:00Z"
  },
  "taskId": 10,
  "actorUserId": 1,
  "occurredAt": "2026-06-03T12:00:00Z"
}
```

`TASK_DELETED`는 삭제된 카드의 전체 정보를 보장하지 않아도 되며, `taskId`를 기준으로 클라이언트 상태에서 제거한다.
`actorUserId`는 해당 변경을 발생시킨 사용자 ID이다. 클라이언트는 현재 사용자와 `actorUserId`가 같으면 미확인 변경 수에 포함하지 않는다.

메시지 이벤트는 작성자와 수신자의 `/topic/users/{userId}/messages`로 각각 발행한다.

```json
{
  "type": "MESSAGE_CREATED",
  "projectId": 1,
  "message": {
    "id": 20,
    "projectId": 1,
    "authorUserId": 2,
    "authorNickname": "Member",
    "recipientUserId": 1,
    "recipientNickname": "Owner",
    "content": "진행 상황 공유합니다.",
    "createdAt": "2026-06-11T12:00:00Z"
  },
  "messageId": 20,
  "actorUserId": 2,
  "recipientUserId": 1,
  "occurredAt": "2026-06-11T12:00:00Z"
}
```

초대 이벤트는 `/topic/users/{userId}/invitations`로 발행하며, 클라이언트는 이벤트 수신 시 `GET /api/member-invitations`로 초대 목록을 재조회한다.

## 이벤트 타입

### TASK_CREATED

```json
{
  "type": "TASK_CREATED",
  "projectId": 1,
  "task": {
    "id": 10,
    "projectId": 1,
    "title": "새 카드",
    "description": "",
    "status": "TODO",
    "position": 0,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:00:00Z"
  },
  "taskId": 10,
  "actorUserId": 1,
  "occurredAt": "2026-06-03T12:00:00Z"
}
```

### TASK_UPDATED

```json
{
  "type": "TASK_UPDATED",
  "projectId": 1,
  "task": {
    "id": 10,
    "projectId": 1,
    "title": "수정된 카드",
    "description": "설명 수정",
    "status": "TODO",
    "position": 0,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:10:00Z"
  },
  "taskId": 10,
  "actorUserId": 1,
  "occurredAt": "2026-06-03T12:10:00Z"
}
```

### TASK_MOVED

```json
{
  "type": "TASK_MOVED",
  "projectId": 1,
  "task": {
    "id": 10,
    "projectId": 1,
    "title": "수정된 카드",
    "description": "설명 수정",
    "status": "DONE",
    "position": 1,
    "createdAt": "2026-06-03T12:00:00Z",
    "updatedAt": "2026-06-03T12:15:00Z"
  },
  "taskId": 10,
  "actorUserId": 1,
  "occurredAt": "2026-06-03T12:15:00Z"
}
```

### TASK_DELETED

```json
{
  "type": "TASK_DELETED",
  "projectId": 1,
  "task": null,
  "taskId": 10,
  "actorUserId": 1,
  "occurredAt": "2026-06-03T12:20:00Z"
}
```

## 클라이언트 처리 규칙

| 이벤트 | 처리 |
| --- | --- |
| TASK_CREATED | 현재 목록에 없는 taskId이면 추가한다. |
| TASK_UPDATED | 같은 taskId의 카드 내용을 교체한다. |
| TASK_MOVED | 같은 taskId의 status와 position을 갱신하고 컬럼별 정렬을 다시 적용한다. position 재계산 후의 최신 카드 목록이 필요하면 REST API로 재조회한다. |
| TASK_DELETED | 같은 taskId의 카드를 목록에서 제거한다. |
| MESSAGE_CREATED | 이벤트의 작성자/수신자로 대화 상대를 계산하고, 현재 선택 대화이면 messageId 기준으로 추가한다. 다른 대화이면 해당 멤버의 unread count에 반영한다. |
| MESSAGE_DELETED | 같은 messageId의 메시지를 목록에서 제거한다. |

이미지 `MESSAGE_CREATED`의 `message`에는 `attachmentType`, 파일 메타데이터와 짧은 만료 시간의 `attachmentUrl`이 포함된다. DB와 WebSocket에는 AWS 자격 증명이나 Presigned PUT URL을 저장하거나 전달하지 않는다.
| DOCUMENT_CREATED / DOCUMENT_UPDATED | 현재 프로젝트 문서 트리를 갱신하고 원격 변경이면 문서 탭과 해당 트리 항목에 붉은 점을 표시한다. |
| DOCUMENT_DELETED | 삭제 문서와 하위 트리를 제거하고 관련 미확인 상태를 제거한다. |
| MEMBERS_CHANGED | 프로젝트와 현재 멤버 목록을 재조회해 수락, 거절, 권한 변경을 반영한다. |
| PROJECT_ACCESS_REMOVED | 제거된 프로젝트를 프로젝트/메시지/문서 화면에서 즉시 제거한다. |
| PROJECT_DELETED | 모든 수신자의 프로젝트 목록에서 삭제된 프로젝트를 즉시 제거한다. |

`project-memberships` 이벤트는 `projectId`, `affectedUserId`와 함께 변경 대상 `memberId`를 전달한다. 수락 또는 권한 변경 이벤트는 최신 `member` 응답도 포함하며, 거절 또는 제거 이벤트는 `memberId` 기준으로 목록에서 즉시 제거한다. 클라이언트는 이벤트 도착 전에 시작된 멤버 목록 요청을 무효화해 오래된 PENDING 응답이 최신 상태를 덮지 못하게 한다.

## 예외 처리

| 상황 | 처리 |
| --- | --- |
| WebSocket 연결 실패 | REST API로 카드 목록을 조회하고 연결 실패 상태를 표시한다. |
| WebSocket 재연결 성공 | 프로젝트 목록, 현재 카드/문서/메시지/활동 목록, 초대 목록을 다시 조회하고 상태 신호를 정상으로 되돌린다. |
| 중복 이벤트 수신 | taskId 기준으로 idempotent하게 처리한다. |
| 다른 프로젝트 이벤트 수신 | projectId가 현재 선택된 프로젝트와 다르면 카드 목록에는 반영하지 않고 사이드바 unread count에 반영한다. |
| 자기 이벤트 수신 | `actorUserId`가 현재 사용자와 같으면 카드 목록 동기화만 수행하고 unread count에는 포함하지 않는다. |
| REST 요청 실패 | 낙관적 업데이트를 이전 상태로 되돌리고 에러 메시지를 표시한다. |

## 협업 권한

현재 권한 모델은 OWNER, EDITOR, VIEWER를 사용한다. 프로젝트 owner fallback과 승인된 `project_members`를 기준으로 WebSocket 구독과 REST API 작업 범위가 달라진다.

| 권한 | WebSocket 구독 | 카드/문서/메시지/활동 조회 | 카드/문서 변경 | 메시지 작성 | 프로젝트 설정/권한 관리 |
| --- | --- | --- | --- | --- | --- |
| OWNER | 가능 | 가능 | 가능 | 가능 | 가능 |
| EDITOR | 가능 | 가능 | 가능 | 가능 | 불가 |
| VIEWER | 가능 | 가능 | 불가 | 가능 | 불가 |

SUBSCRIBE 권한 확인은 `project.owner_id == user.id` fallback 또는 `project_members`에 승인된 멤버십이 있는지 확인하는 방식으로 처리한다.
