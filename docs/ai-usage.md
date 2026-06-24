# AI 활용 기록

## 목적

이 문서는 TaskFlow 개발 과정에서 AI를 어떤 방식으로 활용했고, 사용자가 직접 판단하고 수정한 부분이 무엇인지 기록하기 위한 문서다. AI가 생성한 결과물을 그대로 제출하는 것이 아니라, 요구사항 정리, 설계, 구현, 검증 과정을 남기는 데 목적이 있다.

## 사용 도구

| 도구 | 사용 목적 |
| --- | --- |
| ChatGPT | 요구사항 정리, 설계 방향 검토, 문서 초안 작성 |
| Codex | 로컬 파일 분석, 문서 생성, 코드 구현 보조 |

## AI 활용 내용

| 번호 | 요청한 작업 | 결과물 | 검토 상태 |
| --- | --- | --- | --- |
| AI-01 | MVP 프롬프트 분석 | TaskFlow 기능 범위와 기술 스택 정리 | 검토 완료 |
| AI-02 | PRD 프롬프트 작성 | `prompt/init_prd_prompt.md` 생성 | 검토 필요 |
| AI-03 | 산출물 문서 후보 정리 | docs 문서 목록 도출 | 검토 완료 |
| AI-04 | 프로젝트 문서 작성 | 요구사항, 화면, DB, API, 아키텍처 문서 작성 | 검토 필요 |
| AI-05 | 백엔드 Auth 구현 | Security, JWT, Refresh Token, Auth API 초안 구현 | 검토 필요 |
| AI-06 | 프론트엔드 Auth 스캐폴딩 | React JavaScript, Vite, Axios, Router, AuthProvider, 로그인/회원가입 화면 구현 | 검토 필요 |
| AI-07 | 프론트엔드 Project API 연동 | 대시보드 프로젝트 목록/생성/수정/삭제/선택 흐름 구현 | 검토 필요 |
| AI-08 | 프론트엔드 Task 목록/생성 연동 | 선택 프로젝트 카드 목록 조회, 컬럼별 표시, 카드 생성 흐름 구현 | 검토 필요 |
| AI-09 | 프론트엔드 Task 수정/삭제 연동 | 카드 인라인 수정 폼, 수정 API, 삭제 API 흐름 구현 | 검토 필요 |
| AI-10 | 프론트엔드 Task 이동/정렬 연동 | 버튼 기반 카드 상태 이동, 컬럼 내부 순서 변경, reorder API 흐름 구현 | 검토 필요 |
| AI-11 | 프론트엔드 dnd-kit Drag & Drop 연동 | drag handle, droppable column/card, 드롭 후 reorder API 저장 흐름 구현 | 검토 필요 |
| AI-12 | 프론트엔드 WebSocket/STOMP 이벤트 반영 | STOMP 구독, task event upsert/delete 처리, 실시간 연결 상태 표시 구현 | 검토 필요 |
| AI-13 | 청사진 기반 대시보드 UI 개편 | 아이콘 레일, 상단 검색바, 지표 카드, 보드 탭, 우측 보조 패널 구현 | 검토 필요 |
| AI-14 | Auth 입력 유효성 강화 | 백엔드 DTO와 프론트 인증 폼에 이메일/비밀번호 형식 검증 추가 | 검토 필요 |
| AI-15 | 다크모드 구현 | 전역 ThemeProvider, 테마 토글, 라이트/다크 CSS 토큰 구현 | 검토 필요 |
| AI-16 | README 작성 | 프로젝트 소개, 기능, 실행/배포 방법, Supabase 스키마, 검증 방법 정리 | 검토 필요 |
| AI-17 | 다음 구현 목록 정리 | P0~P3 우선순위 기반 roadmap 문서 작성 | 검토 필요 |
| AI-18 | 수동 테스트 결과 일부 반영 | Supabase 스키마 초기화, 회원가입, 메인 페이지 진입 확인 기록 | 검토 필요 |
| AI-19 | UI 노출 기능 1차 구현 | 카드 검색, 상태 필터, 우측 카드 상세/편집, 삭제 확인 모달, 우측 패널 개선 구현 | 검토 필요 |
| AI-20 | 카드 이동 UI 정리와 중복 표시 수정 | 카드 이동 화살표 제거, Drag & Drop 전용 이동 유지, 카드 생성 응답/WebSocket 이벤트 중복 반영 방지 | 검토 필요 |
| AI-21 | 새로고침 로그아웃과 Task 조회 오류 점검 | Refresh Token 호출 공유, TaskRepository owner 경로 명시, 배포 Cookie 설정 문서화 | 검토 필요 |
| AI-22 | 로그인 간헐적 서버 오류 대응 | Hikari pool 설정 추가, DB 예외 503 분리, 배포 환경변수 문서화 | 검토 필요 |
| AI-23 | 로컬 프론트와 Render 백엔드 refresh 401 대응 | 다중 `FRONTEND_ORIGIN` 허용, 로컬 Vite 테스트용 Cookie/Origin 설정 문서화 | 검토 필요 |
| AI-24 | 카드/프로젝트 작업별 저장 상태 분리 | 생성/수정/삭제/이동 loading state 분리와 버튼 상태 정리 | 검토 필요 |
| AI-25 | 빈 상태와 오류 상태 세분화 | 프로젝트 없음/미선택, 검색 결과 없음, WebSocket 실패 상태별 CTA 추가 | 검토 필요 |
| AI-26 | `project_members` 모델 추가 | ProjectMember Entity, role/status enum, Repository, Supabase SQL 문서화 | 검토 필요 |
| AI-27 | 멤버 권한 정책 구현 | ProjectAccessService, REST/WebSocket 권한 검증, 프론트 role별 버튼 제어 | 검토 필요 |
| AI-28 | 프로젝트 멤버 관리 구현 | 멤버 목록/추가/권한 변경/제거 API와 멤버 관리 UI 연결 | 검토 필요 |
| AI-29 | 모달/사이드바 UX 정리 | Motion 도입, 카드 상세/멤버 관리 모달, 전체 카드 Drag & Drop 영역 구현 | 검토 필요 |
| AI-30 | 보드 집중 UX 정리 | 우측 보조 패널 제거, 프로젝트 없음 상태 보드 숨김, DragOverlay 적용 | 검토 필요 |
| AI-31 | 생성 모달과 sortable 드래그 프리뷰 | 프로젝트/카드 생성 모달, 바깥 클릭 닫기, 검색/필터 재배치, sortable preview 구현 | 검토 필요 |
| AI-32 | 프로젝트 헤더와 상태 신호 정리 | Project Overview 라벨 이동, 프로젝트 상세 모달, 실시간 상태 dot/tooltip, 카드 추가 아이콘화 | 검토 필요 |
| AI-33 | 문서 충돌 정리 | 최신 OWNER/EDITOR/VIEWER 권한 정책, 카드 상세 모달, 보드 집중 레이아웃 기준으로 docs 정리 | 검토 필요 |
| AI-34 | README Supabase SQL 점검 | README SQL을 Entity/Repository 최신 사양과 대조하고 제약조건/인덱스 보강 | 검토 필요 |
| AI-35 | 상태 신호 tooltip 오류 통합 | DB/프로젝트/카드 오류 직접 노출을 제거하고 프로젝트명 옆 상태 dot tooltip로 원인 표시 | 검토 필요 |
| AI-36 | 전역 라우트 오류 화면 추가 | React Router `errorElement` 기반 안전한 전역 오류 페이지 추가 | 검토 필요 |
| AI-37 | Supabase prepared statement 충돌 대응 | PostgreSQL JDBC server-side prepared statement 비활성화 설정과 배포 문서 보강 | 검토 필요 |
| AI-38 | WebSocket 재연결과 제출 문서 보강 | STOMP 연결 직전 Access Token refresh, 재연결 후 REST 재조회, Supabase 운영 SQL과 README 시연 흐름 정리 | 검토 필요 |
| AI-39 | 문서/메시지/활동 로그 기능 구현 | 프로젝트 문서 CRUD, 메시지 WebSocket, 카드 연결, 최근 활동 로그, sidebar 탭 전환 구현 | 검토 필요 |
| AI-40 | 사이드바 탭 전환 UX 수정 | 활성 탭 아이콘 재선택 시 사이드바 접힘/펼침, 보드 외 탭의 메인 페이지 전용 전환 | 검토 필요 |
| AI-41 | 문서 사이드바 공통화와 트리 액션 정리 | 공통 사이드바 폭, 루트/항목 케밥 메뉴, 문서 선택 전 빈 메인 영역 구현 | 검토 필요 |
| AI-42 | 프로젝트 멤버 1:1 메시지 고도화 | 멤버 사이드바, 개인 대화 API/WebSocket, 채팅 버블과 자동 높이 입력창, 첨부 선택 UI 구현 | 검토 필요 |
| AI-43 | 통합 Bell 초대 알림 복원 | 초대 개수 배지, 유형별 초대 섹션, 수락/거절 UI, 메뉴 열기 시 REST 재조회 구현 | 검토 필요 |
| AI-44 | 실시간 멤버십·문서 상태 고도화 | 수락/거절/제거/프로젝트 삭제 개인 이벤트, 문서 topic과 계층형 미확인 점, 메시지 단축키와 최근 상대 복원 구현 | 검토 필요 |
| AI-45 | 복수 초대·접근 철회 실시간 회귀 수정 | 멤버 이벤트 payload 직접 반영, 오래된 조회 응답 무효화, 제거 프로젝트 전체 화면 상태 즉시 초기화 | 검토 필요 |
| AI-46 | 승인 멤버 포함 프로젝트 삭제 503 수정 | 연관 데이터 명시적 삭제 순서, 무결성 오류 409 분리, API 오류와 WebSocket 상태 신호 분리 | 검토 필요 |
| AI-47 | S3 메시지 이미지 첨부 구현 | Presigned PUT/GET, S3 객체 재검증, 이미지 메시지 실시간 전송, 미리보기·다운로드·삭제 구현 | 검토 필요 |

## 직접 결정한 부분

- 프로젝트 주제를 칸반 기반 협업툴 TaskFlow로 결정했다.
- MVP 범위를 인증, 프로젝트 CRUD, 카드 CRUD, Drag & Drop, WebSocket으로 제한했다.
- 알림, 댓글, 태그, 멘션, 조직 관리, OAuth는 MVP에서 제외했다.
- 프론트엔드는 React JavaScript/Vite, 백엔드는 Spring Boot, DB는 PostgreSQL을 사용하기로 했다.
- 배포 대상은 Vercel, Render, Supabase로 정했다.

## AI 결과 수정 사례

| 날짜 | AI 결과 | 수정한 내용 | 이유 |
| --- | --- | --- | --- |
| 2026-06-03 | MVP 문서가 인코딩 깨진 상태로 출력됨 | UTF-8로 다시 읽어 정상 확인 | 한글 문서의 정확한 내용을 확인하기 위해 |
| 2026-06-03 | 산출물 후보가 많게 제안됨 | output-guide 기준으로 필수 문서와 TaskFlow 특화 문서로 재정리 | 포트폴리오 제출 기준에 맞추기 위해 |
| 2026-06-03 | Refresh Token을 users 테이블에서 관리하는 정책 | 원문 저장 대신 해시 저장, HttpOnly Cookie, rotation 정책으로 보강 | 토큰 탈취 및 DB 유출 위험을 줄이기 위해 |
| 2026-06-03 | React TypeScript 기반 프론트엔드 초안 | JavaScript/JSX 기반으로 전환 | 사용자가 JavaScript 기반 구현을 원했기 때문에 |
| 2026-06-04 | 프로젝트 관리 화면 초안 | Project REST API 연동, loading/empty/error 상태, 삭제 확인, 입력 길이 제한을 추가 | 문서와 백엔드 계약에 맞는 실제 CRUD 흐름을 만들기 위해 |
| 2026-06-04 | 카드 보드 화면 초안 | 선택 프로젝트 기준 카드 조회, status별 그룹화, position 정렬, 컬럼별 카드 생성 폼을 추가 | 칸반 보드 MVP의 핵심 흐름을 문서와 API 계약에 맞추기 위해 |
| 2026-06-04 | 카드 수정/삭제 화면 초안 | 카드별 수정/삭제 버튼과 인라인 수정 폼, 삭제 확인을 추가 | 화면 설계서의 저장/취소/삭제 흐름을 실제 API와 연결하기 위해 |
| 2026-06-04 | 카드 이동 화면 초안 | 왼쪽/오른쪽/위/아래 이동 버튼과 컬럼별 ID 배열 기반 reorder 요청을 추가 | Drag & Drop 도입 전에도 상태 이동과 position 재계산을 검증할 수 있게 하기 위해 |
| 2026-06-04 | Drag & Drop 초안 | dnd-kit drag handle과 droppable column/card를 추가하고 reorder API 저장 흐름에 연결 | 문서에 명시된 Drag & Drop UX를 실제 칸반 보드에 반영하기 위해 |
| 2026-06-04 | 실시간 동기화 초안 | STOMP client와 프로젝트별 task topic 구독, 이벤트별 상태 반영 로직을 추가 | 백엔드가 검증 후 발행한 카드 변경 이벤트를 같은 프로젝트 화면에 즉시 반영하기 위해 |
| 2026-06-09 | 청사진 이미지 기반 UI 확장 초안 | 검색, 초대, 필터, 협업 패널은 비활성/빈 상태 UI로 제한하고 실제 지표는 현재 카드 데이터에서 계산하도록 수정 | MVP 제외 기능을 임시 mock으로 구현하지 않으면서 청사진의 화면 밀도를 반영하기 위해 |
| 2026-06-09 | Auth 유효성 검사 초안 | 회원가입과 로그인 양쪽에 같은 이메일/비밀번호 검증을 적용하고, 백엔드 검증 메시지를 응답에 노출하도록 수정 | 프론트 우회 요청도 차단하고 사용자에게 구체적인 입력 오류를 보여주기 위해 |
| 2026-06-09 | 다크모드 초안 | 인증 토큰 저장 정책은 유지하고 UI 테마 preference만 localStorage에 저장하도록 분리 | 보안 정책을 깨지 않으면서 사용자 화면 설정은 유지하기 위해 |
| 2026-06-09 | README 초안 | Supabase 초기 스키마 SQL과 현재 동작 기능/비활성 UI를 분리해 작성 | 배포 재현성과 실제 서비스 가능 범위를 명확히 하기 위해 |
| 2026-06-09 | README 영문 초안 | README 전체를 한국어로 전환 | 한국어 포트폴리오/제출 문서 흐름과 맞추기 위해 |
| 2026-06-09 | 다음 구현 후보 목록 | P0 운영/제출 완성도, P1 MVP 사용성, P2 협업 확장, P3 장기 고도화로 분리 | 바로 구현할 작업과 장기 확장 작업을 혼동하지 않기 위해 |
| 2026-06-09 | 수동 테스트 대기 목록 | 사용자 확인이 끝난 회원가입/메인 진입만 성공 처리하고 나머지는 남은 확인 항목으로 분리 | 실제 확인하지 않은 기능을 성공으로 기록하지 않기 위해 |
| 2026-06-09 | UI 기능 구현 초안 | 검색/필터 중 카드 이동을 비활성화하고, 카드 편집 흐름을 보드 내부 인라인에서 분리했으며, 삭제는 앱 내부 모달로 처리 | 숨겨진 카드의 position 충돌을 막고 보드 컬럼 높이 변화를 줄이기 위해 |
| 2026-06-09 | 카드 생성 중복 표시 수정 | StrictMode를 끄지 않고 생성 응답 반영을 append에서 taskId 기준 upsert로 변경 | DB에는 하나만 저장되는 화면 중복 race를 막기 위해 |
| 2026-06-09 | 새로고침 로그아웃 점검 | refresh 요청을 공유 promise로 묶고 배포 Cookie 설정을 문서화 | 중복 refresh 요청을 줄이고, 배포 환경에서 HttpOnly Cookie가 전송되지 않는 원인을 빠르게 확인하기 위해 |
| 2026-06-09 | 로그인 간헐 오류 점검 | Hikari connection pool 설정과 DB 예외 전용 응답을 추가 | Render/Supabase 조합에서 오래된 DB connection 재사용으로 인한 간헐적 500을 줄이기 위해 |
| 2026-06-09 | 로컬 프론트 refresh 401 점검 | `FRONTEND_ORIGIN`을 쉼표 구분 다중 origin으로 처리하고 로컬 Vite + Render 테스트 설정을 문서화 | Vercel 배포 전 `http://localhost:5173`에서 Render 백엔드를 호출해도 refresh/logout Origin 검증과 CORS가 일치하도록 하기 위해 |
| 2026-06-09 | 카드/프로젝트 저장 상태 분리 | 전역 저장 상태를 작업별 상태로 나누고 버튼 문구와 disabled 범위를 조정 | 하나의 카드 작업이 전체 보드 조작을 과하게 막지 않도록 하기 위해 |
| 2026-06-09 | 빈 상태와 오류 상태 세분화 | 프로젝트 생성, 필터 초기화, 카드 추가, 카드 목록 새로고침 CTA를 상태별로 추가 | 사용자가 빈 화면이나 연결 실패 상태에서 다음 행동을 바로 수행할 수 있게 하기 위해 |
| 2026-06-09 | `project_members` 모델 추가 | 협업 멤버십 Entity와 Repository를 추가하고 DB/README 문서를 갱신 | 초대/인가 요청과 OWNER/EDITOR/VIEWER 권한 정책을 구현하기 위한 기반을 만들기 위해 |
| 2026-06-09 | 멤버 권한 정책 구현 | OWNER/EDITOR/VIEWER 기준으로 REST, WebSocket, 프론트 버튼 제어를 연결 | 협업 멤버가 생겼을 때 조회/작업/관리 권한이 명확히 분리되도록 하기 위해 |
| 2026-06-09 | 프로젝트 멤버 관리 구현 | 이메일 기반 멤버 추가 API와 멤버 관리 UI를 연결 | 메인페이지의 초대/협업 상태 UI를 실제 기능으로 만들기 위해 |
| 2026-06-09 | 모달/사이드바 UX 정리 | 카드 상세와 멤버 관리를 모달로 옮기고 Motion 기반 사이드바/overview 전환을 추가 | 중복 CTA를 줄이고 보드 작업 영역의 밀도를 높이기 위해 |
| 2026-06-10 | 보드 집중 UX 정리 | 우측 보조 패널을 제거하고 프로젝트 없음 상태에서는 지표/보드를 숨기며 DragOverlay를 추가 | 작업 영역을 단순화하고 드래그 중 시각적 끊김을 줄이기 위해 |
| 2026-06-10 | 생성 모달과 sortable 드래그 프리뷰 | 프로젝트/카드 생성 모달과 `useSortable` 기반 드롭 위치 프리뷰를 추가 | 폼 입력 흐름을 통일하고 드래그 중 도착 위치를 직관적으로 보여주기 위해 |
| 2026-06-10 | 프로젝트 헤더와 상태 신호 정리 | 프로젝트 설명을 상세 모달로 옮기고 실시간 상태를 작은 dot/tooltip으로 축약 | 메인 화면의 정보 밀도를 낮추고 보드 영역을 더 명확하게 만들기 위해 |
| 2026-06-10 | 문서 충돌 정리 | 낡은 접근 제어와 패널 중심 UI 표현이 남아 있던 현재 사양 문서를 OWNER/EDITOR/VIEWER 권한과 모달 기반 UI 기준으로 수정 | 다음 작업자가 문서만 보고 현재 구현을 오해하지 않도록 하기 위해 |
| 2026-06-10 | README Supabase SQL 점검 | README의 Supabase 초기화 SQL을 실제 Entity와 Repository 조회 패턴 기준으로 검토하고 `users.email` unique constraint와 복합 인덱스를 보강 | 운영 DB 초기화 SQL과 설계 문서가 현재 코드의 조회/권한 구조를 더 정확히 반영하게 하기 위해 |
| 2026-06-10 | 상태 신호 tooltip 오류 통합 | 데이터베이스 연결 오류와 프로젝트/카드 작업 오류를 본문에 반복 표시하지 않고 프로젝트명 옆 상태 dot tooltip로 이동 | 배포 환경 수동 확인 중 반복 오류 문구가 보드 작업 흐름을 방해하지 않으면서 문제 원인은 확인할 수 있게 하기 위해 |
| 2026-06-10 | 전역 라우트 오류 화면 추가 | React Router `errorElement`를 추가하고 내부 오류 상세 대신 일반 안내와 홈/새로고침 액션을 제공 | 중요한 내부 오류 정보가 기본 오류 화면이나 로그성 메시지 형태로 사용자에게 노출되는 것을 줄이기 위해 |
| 2026-06-10 | Supabase prepared statement 충돌 대응 | Render 로그의 `prepared statement "S_..." already exists` 원인을 Supabase pooler와 PostgreSQL JDBC server-side prepared statement 충돌로 보고 `DB_PREPARE_THRESHOLD=0` 설정을 추가 | 배포 환경에서 프로젝트/카드 API가 DB 예외로 실패하는 빈도를 줄이기 위해 |
| 2026-06-10 | 프로젝트 생성/권한 문서 일관화 | 인증된 모든 사용자의 프로젝트 생성 가능, 생성자 OWNER 자동 부여, OWNER의 EDITOR/VIEWER 멤버 추가 정책을 README와 설계 문서에 명시 | 서비스 의도와 문서 표현이 달라져 권한 구현 범위를 오해하지 않도록 하기 위해 |
| 2026-06-10 | 배포 환경 수동 테스트 완료 기록 | 사용자가 확인한 회원가입/로그인, 새로고침 유지, 프로젝트/카드 CRUD, Drag & Drop, WebSocket 동기화, 권한별 동작 결과를 테스트 문서와 로드맵에 반영 | 실제 배포 환경에서 검증된 MVP 범위를 포트폴리오 근거로 남기기 위해 |
| 2026-06-10 | 타임라인/리스트/리포트 구현 | 카드 일정 필드와 7일/30일 타임라인, 정렬/필터형 리스트, 진행 리포트 뷰를 구현 | 보드 placeholder 탭을 실제 협업/진행 관리 기능으로 전환하기 위해 |
| 2026-06-10 | 대시보드 권한/필터 UX 정리 | 로그아웃을 프로필 메뉴로 이동하고, 권한별 버튼 렌더링과 타임라인/리스트 전용 필터, 빈 결과 toast, 카드 생성 기본 시작일을 적용 | 권한 없는 사용자에게 불필요한 조작 UI를 숨기고 보드 화면의 필터 노이즈를 줄이기 위해 |
| 2026-06-10 | 검색/타임라인 UI 미세 조정 | 검색 X 중복 제거, 결과 문구 위치 변경, 칸반 카드 상태 배지 제거, 30일 타임라인 row 클릭 영역 수정 | 실제 사용 중 발견한 작은 UX 마찰을 줄이고 타임라인 먼 날짜 영역도 동일하게 조작되게 하기 위해 |
| 2026-06-10 | 카드 일정/사이드바/타임라인 후속 정리 | 카드 생성 완료일 입력 제거, 검색 결과 문구 조건 조정, 사이드바 권한/unread 표시, 미확인 변경/지연 카드 강조, 타임라인 지연 막대와 30일 grid 보정 적용 | 배포 수동 확인 중 발견한 UI/UX 문제와 카드 일정 정책을 실제 사용 의도에 맞추기 위해 |
| 2026-06-10 | WebSocket unread count 동기화 수정 | 전체 접근 프로젝트 topic 구독, TaskEvent actorUserId 추가, 자기 이벤트 unread 제외, 프로젝트별 미확인 taskId 기반 count 계산 적용 | OWNER/VIEWER 실시간 동기화와 미확인 변경 count 중복 문제를 바로잡기 위해 |
| 2026-06-11 | 일회성 비밀번호 기반 초대 수락 | PENDING 멤버 초대, 초대 비밀번호 해시 저장, Bell 초대함 수락/거절, 수락 후 프로젝트 목록 갱신을 구현 | 즉시 멤버 추가 대신 초대받은 사용자의 명시적 수락과 비밀번호 검증을 거치게 하기 위해 |
| 2026-06-11 | 미확인 변경/초대 실시간 알림 수정 | 프로젝트 선택 시 unread 유지, 카드 클릭 시 확인 처리, 사용자별 초대 WebSocket topic과 Bell 초대함 실시간 갱신을 구현 | 확인하지 않은 카드 변경은 실제 카드 확인 전까지 유지하고 초대 알림은 새로고침 없이 도착하게 하기 위해 |
| 2026-06-11 | WebSocket 재연결과 제출 문서 보강 | STOMP client `beforeConnect`에서 Access Token을 복구하고 재연결 성공 시 프로젝트/카드/초대 목록을 재조회하도록 수정 | Access Token 만료나 일시적 연결 끊김 뒤 실시간 상태와 REST 기준 화면 상태가 어긋나는 위험을 줄이기 위해 |
| 2026-06-11 | 문서/메시지/활동 로그 기능 구현 | sidebar 문서/메시지/설정 탭을 실제 화면으로 연결하고, 문서/메시지/활동 로그 백엔드 API와 메시지 WebSocket을 추가 | 보드 밖 협업 맥락을 프로젝트 단위로 관리하면서 기존 REST 검증 후 WebSocket 이벤트 발행 정책을 유지하기 위해 |
| 2026-06-12 | 사이드바 탭 전환 UX 수정 | 현재 활성 아이콘 재클릭 시 모든 탭에서 사이드바를 접거나 펼치고, 보드 외 탭에서는 Project Overview 헤더와 지표/보드 대신 전용 메인 페이지를 표시 | 문서, 메시지, 연결, 설정 탭이 보드 하단 보조 섹션처럼 보이지 않고 각 탭 목적에 맞는 작업 화면으로 전환되게 하기 위해 |

## 오류 해결 과정

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| 블로그 페이지 본문을 바로 읽을 수 없음 | SPA 구조라 HTML에 본문이 없음 | `/api/posts/4` API를 직접 호출해 본문 확인 |
| Gradle 테스트 클래스 로딩 실패 | 테스트 class 파일은 생성되지만 Gradle/JUnit 런타임에서 ClassNotFoundException 발생 | `compileJava`, `bootJar`로 우선 검증하고 후속 점검 항목으로 기록 |
| 프론트 검증 명령 실행 실패 | `frontend/node_modules`가 없어 `eslint`, `vite` 실행 파일을 찾지 못함 | 기존 `package-lock.json` 기준 `npm install` 후 `npm run lint`, `npm run build` 재실행 |
| WebSocket 클라이언트 선택 | 백엔드가 SockJS 없이 `/ws` STOMP endpoint를 제공함 | SockJS는 도입하지 않고 `@stomp/stompjs`의 `brokerURL` 방식으로 연결 |
| PowerShell npm 실행 정책 오류 | `npm.ps1` 실행이 Windows 정책으로 차단됨 | `npm.cmd run lint`, `npm.cmd run build`로 검증 명령을 실행 |
| 대시보드 JSX 태그 불일치 | 청사진형 다중 패널 구조로 감싸는 과정에서 우측 패널 closing tag가 어긋남 | `aside.insight-panel` 닫는 태그를 바로잡고 ESLint를 재실행 |

## 적용하지 않을 AI 제안

| 제안 | 제외 이유 |
| --- | --- |
| MSA 구조 | MVP에 과도하며 배포와 유지보수 비용 증가 |
| DDD 구조 | 현재 기능 범위에서는 복잡도 대비 이점이 작음 |
| OAuth 로그인 | MVP 제외 범위 |
| 댓글/태그/멘션 | 핵심 사용자 행동과 직접 관련이 낮아 추후 확장으로 보류 |

## 2026-06-14 워크스페이스 탭 라우팅 분리

- 사용 도구: Codex, React Router, ESLint, Vite
- 요청 내용: sidebar 탭을 URL route로 전환하고 `DashboardPage.jsx`의 화면 책임을 분리
- AI 결과: nested route와 탭별 page 컴포넌트를 구성하고 공통 상태/action을 outlet context로 연결
- 직접 검토한 부분: 기존 프로젝트 선택, 실시간 갱신, sidebar 접기, 문서 미선택 상태가 유지되는지 확인
- 수정한 부분: 직접 URL 접근 시 메시지 unread 초기화와 문서 미선택 시 활동 피드 비노출 조건 보강
- 최종 반영 여부: 반영

## 2026-06-14 최근 활동 탭 분리

- 사용 도구: Codex, React Router, ESLint, Vite
- 요청 내용: 공통 최근 활동 영역을 독립 탭으로 이동하고 모든 확장 사이드바의 탭 표현을 통일
- AI 결과: `/activities` route, 프로젝트 선택 sidebar, 공통 sidebar header와 형상 관리 명칭을 적용
- 직접 검토한 부분: 탭 순서, 프로젝트 변경 시 활동 재조회, 문서 main 빈 상태 유지 여부
- 수정한 부분: 기존 `/links` 접근을 `/version-control`로 redirect해 이전 URL 호환 유지
- 최종 반영 여부: 반영

## 2026-06-14 전역 설정과 통합 알림 UI

- 사용 도구: Codex, React Router, ESLint, Vite
- 요청 내용: 프로젝트 선택 기준 단일화, 전역 설정 화면 골격, 테마 진입점 이동, Bell 알림 UI 확장 준비
- AI 결과: 고정 sidebar 설정 route와 일반/회원정보 탭을 추가하고 Bell 메뉴를 유형 확장 가능한 구조로 변경
- 직접 검토한 부분: 기존 프로젝트 설정과 전역 설정의 경로 충돌, 회원정보 API 지원 여부, 초대 실시간 갱신 흐름
- 수정한 부분: 전역 설정은 `/account-settings`로 분리하고 회원정보 수정/삭제는 API 구현 전까지 조회 UI만 제공
- 최종 반영 여부: 반영

## 2026-06-14 문서 검색과 멤버 관리 UI 개편

- 사용 도구: Codex, ESLint, Vite
- 요청 내용: 문서 검색 결과 평면화, 트리 액션 노출 제어, 대시보드 지표 축소, 멤버 modal 분할
- AI 결과: 검색 상태별 트리/목록 전환과 overview 지표 및 좌우 멤버 modal을 구현
- 직접 검토한 부분: 루트 케밥 상시 노출, 검색 해제 시 트리 복귀, OWNER 목록 포함, 스크롤 애니메이션 유지
- 수정한 부분: Bell 메뉴의 프로젝트 초대 전용 표현을 제거하고 메시지/문서 알림 계획을 roadmap에 추가
- 최종 반영 여부: 반영

## 2026-06-14 문서 인라인 편집과 스크롤 복원

- 사용 도구: Codex, React Router, ESLint, Vite
- 요청 내용: 문서 편집 modal 제거, metadata 재배치, modal 닫힘 판정, 탭별 스크롤 복원
- AI 결과: 문서 리더 기반 인라인 editor와 pointer down/up backdrop 판정, scrollTop 저장소를 구현
- 직접 검토한 부분: 디렉토리 유형 input 제거, 네 가지 modal pointer 조합, 대시보드 header 복원 조건
- 수정한 부분: 문서 리더 wrapper를 제거하고 모든 textarea resize를 비활성화
- 최종 반영 여부: 반영

## 2026-06-15 프로젝트 멤버 1:1 메시지 고도화

- 사용 도구: Codex, Spring Boot, React, STOMP, ESLint, Vite
- 요청 내용: 메시지 탭을 프로젝트 멤버 선택 기반 1:1 실시간 대화 화면으로 변경
- AI 결과: 수신자 기반 메시지 모델, 개인 WebSocket topic, 멤버 사이드바, 좌우 채팅 버블, 자동 높이 입력창과 첨부 선택 modal 구현
- 직접 검토한 부분: 기존 공개 메시지의 수신자 변환 가능 여부, 개인 topic 구독 권한, 작성자 전용 삭제 정책, 운영 DB 보강 방식
- 수정한 부분: 수신자를 알 수 없는 기존 공개 메시지는 레거시 row로 유지하고 새 대화 조회에서 제외하도록 정책을 명시
- 최종 반영 여부: 반영

## 2026-06-15 통합 Bell 초대 알림 복원

- 사용 도구: Codex, React, STOMP, ESLint, Vite
- 요청 내용: 통합 알림 Bell에서 프로젝트 초대를 실시간으로 확인하고 처리하도록 수정
- AI 결과: 초대 개수 badge, 프로젝트 초대 섹션, 비밀번호 입력, 수락/거절 UI를 기존 초대 API와 WebSocket 상태에 재연결
- 직접 검토한 부분: 통합 알림 확장 구조 유지 여부, WebSocket 이벤트 누락 시 복구 경로
- 수정한 부분: Bell 메뉴를 열 때 REST 재조회도 수행해 실시간 이벤트 외의 복구 경로를 추가
- 최종 반영 여부: 반영

## 이후 기록 방식

구현 중 AI를 사용해 코드를 생성하거나 오류를 해결하면 아래 형식으로 추가한다.

```markdown
## YYYY-MM-DD 작업명

- 사용 도구:
- 요청 내용:
- AI 결과:
- 직접 검토한 부분:
- 수정한 부분:
- 최종 반영 여부:
```

## 2026-06-16 좁은 화면 사이드바 탭 접근성 수정

- 사용 도구: Codex, ESLint, Vite
- 요청 내용: 확장 사이드바 상태에서 브라우저 폭을 줄여도 탭 이동 버튼이 보이도록 수정
- AI 결과: 900px 이하 아이콘 레일 숨김 규칙을 제거하고 760px 이하 레이아웃을 고정 레일 기반 그리드로 변경
- 직접 검토한 부분: 기존 활성 탭 재클릭 접기/펼치기와 다른 탭 이동 시 자동 펼침 동작 유지 여부
- 수정한 부분: 모바일 디바이스 전용 UI 개선을 로드맵 후속 항목으로 분리
- 최종 반영 여부: 반영
## 2026-06-15 실시간 멤버십과 문서 상태 고도화

- 요청 내용: 초대/멤버 제거/프로젝트 삭제 동기화, 문서 실시간 알림, 메시지 키 입력, 디렉토리 modal, 활동 필터를 함께 보강
- AI 결과: commit 이후 개인 멤버십 이벤트, 프로젝트 문서 이벤트, 트리 계층형 unread, 최근 대화 상대 저장, 활동 유형 필터를 구현
- 직접 검토한 부분: 트랜잭션 commit 전 이벤트 재조회 경합, 제거 사용자의 기존 구독 해제 시점, 닫힌 폴더의 하위 unread 표시 규칙
- 수정한 부분: 멤버십과 초대 이벤트를 afterCommit 발행으로 변경하고 거절 멤버를 목록 응답에서 제외

## 2026-06-16 개발/배포 환경 분리

- 사용 도구: Codex, Spring Boot, Vite, Gradle, ESLint
- 요청 내용: DEV에서는 프론트/백엔드/DB가 모두 로컬로 동작하고, PROD에서는 Vercel/Render/Supabase 설정을 사용하도록 환경 플래그 기반으로 분리
- AI 결과: 프론트 `VITE_PROJECT_ENVIRONMENT`, 백엔드 `project_environment` 기준 설정 선택, `application-dev.properties`, `application-prod.properties`, env example, 문서 갱신을 적용
- 직접 검토한 부분: Vite의 `VITE_` 접두사 제약, 기존 `SPRING_PROFILES_ACTIVE` 우선순위, 로컬 DB 비밀번호 하드코딩 제거
- 수정한 부분: 백엔드는 `application.properties`의 `project_environment`를 읽도록 정리
- 최종 반영 여부: 반영

## 2026-06-16 Redux Toolkit 도입과 DashboardPage 분리

- 사용 도구: Codex, Redux Toolkit, React Redux, ESLint, Vite, Gradle
- 요청 내용: 3000줄 이상으로 커진 `DashboardPage.jsx`를 도메인과 기능에 맞게 분리하고 전역 상태가 필요한 부분은 Redux Toolkit을 도입
- AI 결과: Redux store와 `dashboardUi` slice를 추가하고, 선택 프로젝트와 보드 UI 공유 상태를 Redux로 이동했다. 순수 계산 helper와 상수를 `dashboardUtils.js`로 분리했다.
- 직접 검토한 부분: 서버 데이터와 폼/모달 임시 상태까지 한 번에 Redux로 옮기면 회귀 위험이 커서 공유 UI 상태로 범위를 제한했다.
- 수정한 부분: route context 계약은 유지해 기존 탭 페이지 동작을 보존했다.
- 최종 반영 여부: 반영

## 2026-06-16 DashboardPage 컴포넌트 책임 추가 분리

- 사용 도구: Codex, ESLint, Vite
- 요청 내용: `DashboardPage.jsx`에 몰린 화면 책임을 도메인/기능별 컴포넌트로 추가 분리
- AI 결과: 사이드바/문서 트리 렌더링은 `DashboardSidebar`, 알림/프로필 상단바는 `DashboardTopbar`, 프로젝트 상세/도움말/삭제 확인 모달은 `DashboardSupportModals`로 분리했다.
- 직접 검토한 부분: 기존 프로젝트/문서/메시지/초대/모달 핸들러 계약을 props로 유지해 동작 변경을 최소화했다.
- 수정한 부분: `DashboardPage.jsx`는 shell과 상태 orchestration 중심으로 남기고, 새 컴포넌트 경로를 아키텍처 문서에 반영했다.
- 최종 반영 여부: 반영

## 2026-06-19 GitHub 저장소 연결 MVP

- 사용 도구: Codex, GitHub REST API 공식 문서, Gradle, ESLint, Vite
- 요청 내용: 저장소 연결 탭에서 OAuth 없이 GitHub 저장소를 연결하고 브랜치/파일 트리/파일 내용을 조회
- AI 결과: `github_repository_connections` 모델과 REST API를 추가하고, 형상 관리 탭과 확장 사이드바에 저장소 연결, 브랜치 선택, 파일 트리, 파일 미리보기를 연결했다.
- 직접 검토한 부분: GitHub Personal token을 프론트 응답에 반환하지 않는지, OWNER만 연결 정보를 수정하는지, OAuth2 로그인은 후순위로 남기는지 확인했다.
- 수정한 부분: 실시간 GitHub 동기화는 MVP에서 수동 새로고침으로 제한하고, 파일 미리보기는 1MB 이하 개발용 텍스트 확장자로 제한했다.
- 최종 반영 여부: 반영

## 2026-06-19 GitHub 파일 트리 UX와 설정 아이디어

- 사용 도구: Codex, ESLint, Vite
- 요청 내용: 저장소 연결 탭의 파일 트리를 기본 접힘 상태로 만들고 디렉토리 행 클릭으로 확장/축소되게 수정, Markdown Preview와 설정 아이디어 기록
- AI 결과: `RepositoryTreeItem`의 초기 확장 상태와 디렉토리 클릭 동작을 수정하고 로드맵/화면 설계/작업 기록을 갱신했다.
- 직접 검토한 부분: 파일 선택 동작과 디렉토리 토글 동작이 충돌하지 않도록 디렉토리와 파일 분기만 변경했다.
- 수정한 부분: `.md` Preview는 후속 구현 항목으로 남기고 프로젝트 설정/회원 설정 아이디어를 로드맵에 정리했다.
- 최종 반영 여부: 반영

## 2026-06-19 설정 화면 확장

- 사용 도구: Codex, ESLint, Vite
- 요청 내용: 프로젝트 설정 탭과 회원 메뉴 설정의 추가 아이디어를 구현
- AI 결과: 프로젝트 설정 카드를 확장하고, 계정 설정에 로그인/보안, 알림, 데이터 탭과 localStorage 기반 선호 설정을 추가했다.
- 직접 검토한 부분: 현재 API 없이 저장 가능한 항목과 DB/API가 필요한 항목을 분리했다.
- 수정한 부분: 실제 서버 저장이 필요한 작업은 `prompt/prompt.md` 6번 후속 요청으로 남겼다.
- 최종 반영 여부: 반영

## 2026-06-19 설정 DB/API 연동

- 사용 도구: Codex, Spring Boot, Gradle, ESLint, Vite
- 요청 내용: `prompt.md` 6번의 프로젝트 설정/회원 설정 후속 DB/API 작업 실행
- AI 결과: 프로젝트 설정 저장 API, project links CRUD, 프로필 수정, 비밀번호 변경, 사용자 설정 저장 API와 프론트 연결을 구현했다.
- 직접 검토한 부분: OWNER만 프로젝트 설정/링크를 수정하는지, 비밀번호 변경 시 현재 비밀번호 검증과 Refresh Token 만료가 수행되는지 확인했다.
- 수정한 부분: GitHub OAuth 연결, 계정 export, 회원 탈퇴는 별도 후속 기능으로 유지했다.
- 최종 반영 여부: 반영

## 2026-06-19 프로젝트 설정 컬럼 DDL 오류 수정

- 사용 도구: Codex, Gradle, ESLint, Vite
- 요청 내용: `prompt/log.txt`의 bootRun 로그를 읽고 설정 컬럼 DDL 오류 수정
- AI 결과: 기존 row가 있는 DB에서 `not null` boolean 컬럼 추가가 실패하지 않도록 Entity를 nullable Boolean으로 바꾸고 응답 기본값을 보장했다.
- 직접 검토한 부분: 운영 SQL은 최종적으로 DEFAULT/NOT NULL을 유지할 수 있게 컬럼 추가, NULL 보정, 제약 설정 순서로 정리했다.
- 수정한 부분: `docs/deployment.md`, `docs/db-design.md`, `docs/test-result.md`에 DDL 호환성 내용을 반영했다.
- 최종 반영 여부: 반영

## 2026-06-24 S3 이미지 업로드 시연 제한

- 사용 도구: Codex, Spring Boot, Gradle, ESLint, Vite
- 요청 내용: 아직 적용되지 않은 S3 이미지 업로드 제한 정책을 실제 구현에 반영
- AI 결과: 계정당 1회 제한을 위한 `user_image_upload_usages` 모델을 추가하고, 업로드 URL 발급과 이미지 메시지 확정 단계에서 사용량을 검증했다.
- 직접 검토한 부분: 프론트 제한은 우회 가능하므로 백엔드 검증을 기준으로 두고, 업로드 완료 후 DB 메시지 저장 흐름에서 사용량을 기록하도록 했다.
- 수정한 부분: 최대 크기 기본값을 3MB로 낮추고 GIF를 제외했으며 관련 API/DB/배포/화면 문서를 갱신했다.
- 최종 반영 여부: 반영

## 2026-06-24 개발/배포 환경변수 공개 안전 정리

- 사용 도구: Codex, Git, Gradle
- 요청 내용: 개발용 환경변수는 `.gitignore`에 포함하고, 배포용 환경변수는 Vercel/Render 주입 기준으로 정리
- AI 결과: `application-dev.properties`를 추적 대상에서 제거하고 ignored 개발 설정으로 전환했으며, 공개 가능한 예제 파일과 공통 로컬 기본값을 정리했다.
- 직접 검토한 부분: 프론트 PROD 값은 Vercel `VITE_*`, 백엔드 PROD 값은 Render 환경변수로만 주입되는지 확인했다.
- 수정한 부분: `.gitignore`, 백엔드 properties, README, 배포/아키텍처/테스트 문서를 갱신했다.
- 최종 반영 여부: 반영
