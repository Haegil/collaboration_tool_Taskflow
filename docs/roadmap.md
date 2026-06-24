# 다음 구현 목록

## 목적

이 문서는 TaskFlow의 현재 MVP 이후 어떤 기능과 개선을 어떤 순서로 구현할지 정리한다. 현재 서비스 가능한 핵심은 OWNER/EDITOR/VIEWER 권한 기반 프로젝트 칸반 보드, Drag & Drop, WebSocket 카드 동기화, 일회성 비밀번호 기반 프로젝트 초대, 타임라인/리스트/리포트 뷰이다.

다음 구현 방향은 좌측 sidebar에 이미 배치된 기능들을 실제 기능으로 연결하는 것이다. 이후에는 OAuth2.0 기반 소셜 로그인을 도입하고, 장기적으로는 로컬 이메일/비밀번호 로그인 폐기 또는 소셜 계정/실존 이메일 인증을 필수로 하는 방향을 검토한다.

## 우선순위 기준

| 우선순위 | 기준 |
| --- | --- |
| P0 | 실제 서비스 운영과 제출 완성도에 바로 필요한 작업 |
| P1 | 현재 화면에 노출된 sidebar 기능을 실제 기능으로 연결하는 작업 |
| P2 | 협업툴로 확장하기 위한 신규 도메인과 프로젝트 내부 협업 기능 |
| P3 | 인증/계정 신뢰도, 소셜 로그인, 운영 안정성 고도화 |
| P4 | 장기 고도화, 파일/관리자/테스트/마이그레이션 등 운영 편의 기능 |

## P0: 운영/제출 완성도

| 번호 | 작업 | 상태 | 주요 범위 | 관련 문서 |
| --- | --- | --- | --- | --- |
| P0-01 | 수동 테스트 결과 채우기 | 완료 | 회원가입/로그인, 새로고침 유지, 프로젝트 CRUD, 카드 CRUD, Drag & Drop, WebSocket 동기화, OWNER/EDITOR/VIEWER 권한별 동작 확인 | `docs/test-result.md` |
| P0-02 | Supabase 초기화 절차 보강 | 완료 | 최신 DB SQL, 운영 DB 컬럼/인덱스 추가 SQL, Render/Supabase 연결 오류 대응 절차 정리 | `README.md`, `docs/deployment.md`, `docs/db-design.md` |
| P0-03 | 배포 후 점검 체크리스트 완료 | 완료 | Vercel/Render/Supabase 조합에서 로그인, 프로젝트/카드 저장, WebSocket 동기화 확인 | `docs/deployment.md`, `docs/test-result.md` |
| P0-04 | WebSocket 재연결 보강 | 완료 | Access Token 만료나 일시적 연결 끊김 후 refresh, STOMP 재연결, 현재 프로젝트/초대 REST 재조회 | `docs/websocket-spec.md`, `docs/architecture.md` |
| P0-05 | 삭제 확인 UI 개선 | 완료 | 프로젝트/카드 삭제 확인 모달, 삭제 중 상태, 취소/삭제 버튼 | `docs/screen-design.md` |
| P0-06 | README 포트폴리오 보강 | 기본 보강 완료 | 배포 주소/화면 캡처 기입 위치, 시연 흐름, 최신 초대/권한 정책 설명 | `README.md` |
| P0-07 | 개발/배포 환경 분리 | 완료 | 백엔드 `project_environment`, 프론트 `VITE_PROJECT_ENVIRONMENT` 기준으로 DEV는 로컬 프론트/백엔드/DB, PROD는 Vercel/Render/Supabase 설정 사용 | `README.md`, `docs/deployment.md`, `docs/architecture.md` |

## P1: Sidebar 기능 연결

| 번호 | 작업 | 목적 | 주요 범위 | 관련 문서 |
| --- | --- | --- | --- | --- |
| P1-01 | 보드 탭 | 완료 | 칸반 보드, 카드 CRUD, Drag & Drop, 검색/필터, 타임라인/리스트/리포트 | `docs/screen-design.md`, `docs/api-spec.md` |
| P1-02 | 문서 탭 | 완료 | 프로젝트 문서 CRUD, plain text 편집, 문서 검색, 고정 문서, 카드 연결, 권한별 편집 제한 | `docs/requirements.md`, `docs/api-spec.md`, `docs/db-design.md` |
| P1-03 | 메시지 탭 | 완료 | 프로젝트 승인 멤버 기반 1:1 대화, 개인 WebSocket 실시간 수신, 상대/내 메시지 정렬, 자동 높이 입력창, 첨부 선택 UI | `docs/websocket-spec.md`, `docs/db-design.md` |
| P1-04 | 형상 관리 탭 | 일부 완료 | GitHub 저장소 연결, 브랜치 선택, 개발 파일 트리, 파일 미리보기 완료. 배포 URL, 문서 링크, 디자인 링크 등 project links CRUD는 후속 구현 | `docs/requirements.md`, `docs/api-spec.md` |
| P1-05 | 설정 탭 | 완료 | 프로젝트 이름/설명 수정, 삭제, 멤버 관리 진입, 위험 작업 영역 | `docs/screen-design.md`, `docs/api-spec.md` |
| P1-06 | Sidebar UX 정리 | 일부 완료 | 보드/문서/메시지/연결/설정 active tab 상태, 탭별 빈 상태, 접근 권한별 disabled/hidden 처리 | `frontend/src/features/dashboard/DashboardPage.jsx`, `docs/screen-design.md` |
| P1-07 | GitHub 문서 연동 | 일부 완료 | 저장소 연결과 파일 조회 기반 완료. 문서 탭에서 외부 GitHub 문서를 내부 문서와 구분해 탐색/읽기 하는 UX는 후속 구현 | `docs/requirements.md`, `docs/api-spec.md`, `docs/screen-design.md` |
| P1-08 | 전역 설정 화면 | 일부 완료 | 고정 sidebar, 일반/회원정보 탭, 테마 설정 완료. 회원정보 수정/회원 삭제는 후속 구현 | `docs/screen-design.md`, `docs/api-spec.md` |
| P1-09 | Markdown Preview | 진행 필요 | GitHub 저장소 또는 문서 탭에서 `.md` 파일을 읽을 때 원문 코드와 렌더링된 Preview를 전환해 볼 수 있는 UI 구현 | `docs/screen-design.md`, `docs/api-spec.md` |

## P2: 협업 기능 확장

| 번호 | 작업 | 상태 | 주요 범위 | 관련 문서 |
| --- | --- | --- | --- | --- |
| P2-01 | `project_members` 모델 추가 | 완료 | ProjectMember Entity, role/status enum, Repository, Supabase SQL | `docs/db-design.md`, `docs/architecture.md` |
| P2-02 | 멤버 권한 정책 구현 | 완료 | REST 권한 검증, WebSocket SUBSCRIBE 권한 검증, 프론트 권한별 UI 제어 | `docs/requirements.md`, `docs/api-spec.md`, `docs/websocket-spec.md` |
| P2-03 | 일회성 비밀번호 기반 초대 | 완료 | PENDING 초대, Bell 초대함, 수락/거절, 초대 비밀번호 해시 저장 | `docs/screen-design.md`, `docs/api-spec.md`, `docs/db-design.md` |
| P2-04 | 활동 로그 | 일부 완료 | 최근 활동은 카드/문서 생성·수정만 노출. GitHub 연동 활동과 멤버 변경 감사 이력은 후속 보강 | `docs/db-design.md`, `docs/api-spec.md` |
| P2-05 | 카드 댓글 | 진행 필요 | 댓글 생성/조회/삭제, 카드 상세 UI, 작성자 표시, 알림 연계 | `docs/requirements.md`, `docs/db-design.md` |
| P2-06 | 알림 고도화 | 일부 완료 | 초대와 멤버십 실시간 동기화, 문서 탭/트리 미확인 점 완료. Bell의 메시지, 카드, 댓글, 멘션 알림과 서버 영속 읽음 처리는 후속 구현 | `docs/requirements.md`, `docs/db-design.md`, `docs/websocket-spec.md` |
| P2-07 | 초대 정책 보강 | 진행 필요 | 초대 만료 시간, 초대 취소, 재초대, 비밀번호 재설정, 초대 내역 표시 | `docs/api-spec.md`, `docs/db-design.md` |

## P3: 인증/계정 신뢰도 고도화

| 번호 | 작업 | 목적 | 주요 범위 | 관련 문서 |
| --- | --- | --- | --- | --- |
| P3-01 | OAuth2.0 소셜 로그인 도입 | Google/GitHub 계정으로 가입과 로그인을 지원한다. | Spring Security OAuth2 Client, Google/GitHub provider 설정, OAuth callback, 프론트 로그인 버튼, 배포 환경변수 | `docs/requirements.md`, `docs/api-spec.md`, `docs/deployment.md` |
| P3-02 | 계정 연결 모델 | 로컬 계정과 소셜 계정 연결 여부를 안전하게 관리한다. | user_auth_providers 또는 social_accounts 테이블, provider/providerUserId, 이메일 중복 정책, 계정 병합 정책 | `docs/db-design.md`, `docs/architecture.md` |
| P3-03 | 이메일 실존성 검증 | 초대와 협업 신뢰도를 높인다. | 이메일 인증 토큰, 인증 메일 발송, 인증 완료 전 제한 정책, 재발송 | `docs/requirements.md`, `docs/deployment.md` |
| P3-04 | 로컬 로그인 폐기 여부 결정 | 장기 인증 정책을 단순화한다. | 선택지 A: 로컬 로그인 폐기 후 소셜 로그인만 허용, 선택지 B: 로컬 계정은 실존 이메일 인증 필수 + 소셜 연동 권장/필수, 마이그레이션 정책 | `docs/requirements.md`, `docs/architecture.md` |
| P3-05 | 기존 계정 마이그레이션 | 현재 로컬 가입 사용자의 전환 경로를 제공한다. | 소셜 계정 연결 안내, 이메일 인증 요구, 미전환 계정 제한 정책, 데이터 보존 정책 | `docs/deployment.md`, `docs/troubleshooting.md` |

## P4: 장기 운영 고도화

| 번호 | 작업 | 목적 | 주요 범위 | 관련 문서 |
| --- | --- | --- | --- | --- |
| P4-01 | 파일 첨부 | 일부 완료 | S3 기반 1:1 메시지 이미지 업로드/미리보기/다운로드/삭제와 계정당 1회/3MB 시연 제한 완료. 일반 파일, 카드, 문서 첨부는 후속 구현 | `docs/deployment.md`, `docs/db-design.md` |
| P4-02 | 자동 테스트 보강 | 회귀를 줄이고 배포 안정성을 높인다. | Gradle/JUnit test runtime 이슈 해결, Auth/Project/Task/WebSocket 테스트, 프론트 컴포넌트 테스트 | `docs/test-result.md`, `docs/troubleshooting.md` |
| P4-03 | 마이그레이션 도구 도입 | 운영 DB 스키마 변경을 안전하게 관리한다. | Flyway 또는 Liquibase 검토, 초기 schema migration 작성, 운영 적용 순서 | `docs/deployment.md`, `docs/db-design.md` |
| P4-04 | 관리자/운영 도구 | 운영 중 사용자와 프로젝트 상태를 확인한다. | 운영 통계, 사용자 검색, 프로젝트 상태 점검, 초대/권한 감사 | 신규 문서 필요 |
| P4-05 | 접근성/반응형 QA | 사용성을 안정화한다. | 키보드 조작, focus trap, aria 속성, 모바일 레이아웃, 고대비 확인 | `docs/ui-design-guide.md`, `docs/test-result.md` |
| P4-06 | 모바일 디바이스 UI 개선 | 휴대전화와 태블릿의 실제 터치 환경에서 핵심 작업 흐름을 최적화한다. | 모바일 전용 내비게이션, 터치 영역, 사이드바/모달/보드 레이아웃, 가상 키보드와 안전 영역 대응 | `docs/ui-design-guide.md`, `docs/screen-design.md`, `docs/test-result.md` |

## 추천 구현 순서

1. P1-07 GitHub 문서 탭 통합
2. P1-09 Markdown Preview
3. P1-04 배포 URL/디자인 링크 등 외부 리소스 CRUD
4. P1-08 회원정보 수정/회원 삭제
5. P2-04 활동 로그 보강
6. P2-05 카드 댓글
7. P2-07 초대 정책 보강
8. P2-06 알림 고도화
9. P3-01 OAuth2.0 소셜 로그인 도입
10. P4-02 자동 테스트 보강
11. P4-05 접근성/반응형 QA
12. P4-06 모바일 디바이스 UI 개선

## 설정 화면 아이디어

### 프로젝트 설정 탭

| 아이디어 | 목적 |
| --- | --- |
| 프로젝트 기본 정보 고도화 | 프로젝트 이름/설명 외에 상태, 목표, 시작일/마감일을 관리해 overview와 리포트에 연결한다. |
| 협업 정책 설정 | 초대 가능 권한, 기본 초대 역할, 일회성 비밀번호 만료 시간, 재초대 정책을 OWNER가 조정한다. |
| 기본 작업 규칙 | 새 카드 기본 상태, 마감일 경고 기준, DONE 이동 시 완료일 자동 입력 여부 같은 프로젝트별 규칙을 설정한다. |
| 외부 리소스 연결 | GitHub 저장소, 배포 URL, 디자인 링크, 문서 링크를 한 곳에서 연결하고 형상 관리 탭과 공유한다. |
| 알림 범위 | 카드 변경, 문서 변경, 메시지, 댓글, 멘션 중 프로젝트 단위로 알림을 받을 항목을 설정한다. |
| 데이터 관리 | 프로젝트 내보내기, 보관, 삭제 전 영향 범위 확인과 복구 안내를 제공한다. |

### 회원 메뉴의 설정

| 아이디어 | 목적 |
| --- | --- |
| 프로필 수정 | 닉네임, 표시 이름, 아바타를 수정하고 협업 화면의 사용자 표시와 연결한다. |
| 로그인/보안 | 비밀번호 변경, 소셜 계정 연결, 활성 세션 목록, Refresh Token 전체 만료를 제공한다. |
| 알림 설정 | 프로젝트 초대, 메시지, 멘션, 문서 변경 등 개인별 알림 수신 방식을 설정한다. |
| 화면 환경 | 테마, 언어, 밀도, 접근성 옵션을 사용자 단위로 저장한다. |
| GitHub 계정 연결 | 저장소 Personal token 입력 반복을 줄이기 위해 계정 단위 GitHub OAuth 또는 token vault 연동을 검토한다. |
| 계정 데이터 관리 | 내 프로젝트/참여 프로젝트 목록, 데이터 내보내기, 회원 탈퇴와 소유 프로젝트 처리 정책을 제공한다. |

## 인증 방향 메모

장기적으로는 아래 두 방향 중 하나를 선택한다.

| 방향 | 설명 | 장점 | 주의점 |
| --- | --- | --- | --- |
| 소셜 로그인 전용 | Google/GitHub OAuth2.0으로만 서비스 이용을 허용하고 로컬 이메일/비밀번호 로그인을 폐기한다. | 인증 UX 단순화, 이메일 실존성 신뢰도 상승, 비밀번호 관리 부담 감소 | 기존 로컬 계정 마이그레이션 필요, provider 장애/계정 변경 대응 필요 |
| 이메일 인증 + 소셜 연동 | 로컬 계정은 실존 이메일 인증을 필수로 하고, Google/GitHub 소셜 계정 연동을 필수 또는 강하게 권장한다. | 기존 로컬 계정 보존, 초대 이메일 신뢰도 확보, 점진적 전환 가능 | 인증 흐름과 계정 병합 정책이 복잡해짐 |

현재 프로젝트 초대 기능은 가입된 사용자 이메일을 기준으로 동작하므로, 소셜 로그인 도입 전에도 이메일 실존성 검증 또는 소셜 계정 연결 정책을 함께 설계해야 한다.

## 구현 시 문서 업데이트 기준

- 기능 요구사항이 바뀌면 `docs/requirements.md`를 수정한다.
- API 계약이 바뀌면 `docs/api-spec.md`를 수정한다.
- DB 테이블, 컬럼, 인덱스가 바뀌면 `docs/db-design.md`를 수정한다.
- WebSocket 이벤트, 인증, 구독 정책이 바뀌면 `docs/websocket-spec.md`를 수정한다.
- 화면 구조나 사용자 흐름이 바뀌면 `docs/screen-design.md`를 수정한다.
- 배포, 환경변수, Supabase SQL이 바뀌면 `docs/deployment.md`와 `README.md`를 수정한다.
- 실제 서비스 관점에서 기능, 실행 방법, 배포 방법, 환경변수, 알려진 이슈가 바뀌면 `README.md`도 함께 수정한다.
- 검증을 수행했으면 `docs/test-result.md`에 기록한다.
