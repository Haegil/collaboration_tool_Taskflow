# 테스트 결과

## 테스트 목적

TaskFlow MVP가 실제 사용자 흐름 기준으로 동작하는지 확인한다. 자동 테스트가 부족한 경우에도 수동 테스트 결과를 기록해 포트폴리오 증거 자료로 남긴다.

## 테스트 환경

| 항목 | 값 |
| --- | --- |
| Frontend | React JavaScript + Vite |
| Backend | Spring Boot |
| Database | PostgreSQL |
| Browser | Chrome 기준 |
| 작성일 | 2026-06-03 |

## 수동 테스트 시나리오

| 번호 | 테스트 항목 | 입력값/동작 | 예상 결과 | 실제 결과 | 결과 |
| --- | --- | --- | --- | --- | --- |
| T-01 | 회원가입 | 이메일, 비밀번호, 닉네임 입력 | 계정 생성 성공 | Supabase 스키마 적용 후 회원가입 성공 확인 | 성공 |
| T-02 | 중복 회원가입 | 기존 이메일 입력 | 409 오류 표시 | 구현 후 작성 | 대기 |
| T-03 | 로그인 | 올바른 이메일/비밀번호 입력 | 로그인 성공, 보드 화면 이동 | 메인 페이지 진입 성공 확인 | 성공 |
| T-04 | 로그인 실패 | 잘못된 비밀번호 입력 | 401 오류 표시 | 구현 후 작성 | 대기 |
| T-05 | 내 정보 조회 | 로그인 상태로 접속 | 사용자 정보 표시 | 구현 후 작성 | 대기 |
| T-06 | 프로젝트 생성 | name, description 입력 | 프로젝트 목록에 추가 | 배포 환경 수동 확인 완료 | 성공 |
| T-07 | 프로젝트 수정 | 프로젝트 이름 변경 | 변경된 이름 표시 | 배포 환경 수동 확인 완료 | 성공 |
| T-08 | 프로젝트 삭제 | 삭제 버튼 클릭 후 확인 | 프로젝트와 카드 삭제 | 배포 환경 수동 확인 완료 | 성공 |
| T-09 | 카드 목록 조회 | 프로젝트 선택 | 상태별 카드 목록 표시 | 배포 환경 수동 확인 완료 | 성공 |
| T-10 | 카드 생성 | 제목, 설명 입력 | TODO 컬럼에 카드 생성 | 배포 환경 수동 확인 완료 | 성공 |
| T-11 | 카드 수정 | 제목 또는 설명 변경 | 카드 내용 수정 | 배포 환경 수동 확인 완료 | 성공 |
| T-12 | 카드 삭제 | 카드 삭제 클릭 | 카드가 보드에서 제거 | 배포 환경 수동 확인 완료 | 성공 |
| T-13 | 카드 상태 이동 | TODO에서 DOING으로 드래그 | 카드 상태 변경 | 배포 환경 수동 확인 완료 | 성공 |
| T-14 | 카드 순서 변경 | 같은 컬럼 안에서 드래그 | position이 0, 1, 2 순서로 재계산 | 배포 환경 수동 확인 완료 | 성공 |
| T-15 | 실시간 생성 동기화 | 브라우저 A에서 카드 생성 | 브라우저 B에 즉시 반영 | 배포 환경 수동 확인 완료 | 성공 |
| T-16 | 실시간 이동 동기화 | 브라우저 A에서 카드 이동 | 브라우저 B에 즉시 반영 | 배포 환경 수동 확인 완료 | 성공 |
| T-17 | WebSocket 연결 실패 | 서버 연결 차단 | 오류 상태 표시, REST 재조회 가능 | 구현 후 작성 | 대기 |
| T-18 | 프로젝트 소유권 검증 | 다른 사용자의 프로젝트 ID로 접근 | 접근 차단 | 구현 후 작성 | 대기 |
| T-19 | WebSocket CONNECT 인증 | JWT 없이 연결 | 연결 거부 | 구현 후 작성 | 대기 |
| T-20 | WebSocket SUBSCRIBE 인가 | 다른 사용자의 projectId 구독 | 구독 거부 | 구현 후 작성 | 대기 |
| T-21 | 토큰 재발급 | 유효한 Refresh Token Cookie 포함 | 새 Access Token 발급 | 새로고침 후 로그인 유지 확인 | 성공 |
| T-22 | 로그아웃 토큰 제거 | 로그아웃 요청 | users.refresh_token 제거 | 구현 후 작성 | 대기 |
| T-23 | Refresh Token rotation | 토큰 재발급 성공 | DB 해시와 Cookie가 새 값으로 변경 | 구현 후 작성 | 대기 |
| T-24 | Access Token 저장 위치 | 로그인 후 브라우저 저장소 확인 | localStorage/sessionStorage에 Access Token 없음 | 구현 후 작성 | 대기 |

## 현재 검증 기록

| 날짜 | 명령 | 결과 | 비고 |
| --- | --- | --- | --- |
| 2026-06-03 | `./gradlew.bat compileJava` | 성공 | Auth 구현 코드 컴파일 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | 실행 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat test` | 실패 | 기존 기본 테스트 클래스 로딩 단계에서 `ClassNotFoundException` 발생 |
| 2026-06-03 | `./gradlew.bat compileJava` | 성공 | Project CRUD 구현 코드 컴파일 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | Project CRUD 포함 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | Task 기본 CRUD 포함 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | Task 이동/position 재계산 포함 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat compileJava` | 성공 | WebSocket 이벤트 발행 구현 코드 컴파일 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | WebSocket 이벤트 발행 포함 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | WebSocket CONNECT/SUBSCRIBE 보안 포함 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | Entity Lombok 리팩터링 후 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat compileJava` | 성공 | 백엔드 통합 점검 후 컴파일 확인 |
| 2026-06-03 | `./gradlew.bat bootJar` | 성공 | 백엔드 통합 점검 후 jar 생성 확인 |
| 2026-06-03 | `./gradlew.bat test --info` | 실패 | Gradle/JUnit 런타임에서 기본 테스트 클래스 ClassNotFoundException 재확인 |
| 2026-06-03 | `npm install` | 성공 | frontend 의존성 설치, 취약점 0건 |
| 2026-06-03 | `npm run lint` | 실패 후 성공 | TypeScript 잔여 경로와 ESLint 파서 문법 이슈 수정 후 통과 |
| 2026-06-03 | `npm run build` | 실패 후 성공 | `index.html`의 `main.tsx` 참조를 `main.jsx`로 수정 후 통과 |
| 2026-06-03 | `npm run dev -- --host 127.0.0.1` | 성공 | `http://127.0.0.1:5173` 200 응답 확인 |
| 2026-06-04 | `npm run lint` | 실패 | `frontend/node_modules`가 없어 `eslint` 실행 파일을 찾지 못함 |
| 2026-06-04 | `npm run build` | 실패 | `frontend/node_modules`가 없어 `vite` 실행 파일을 찾지 못함 |
| 2026-06-04 | `npm install` | 성공 | 기존 `package-lock.json` 기준 의존성 설치, 취약점 0건 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend Project API 연동 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend Project API 연동 후 Vite production build 성공 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend Task 목록/생성 연동 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend Task 목록/생성 연동 후 Vite production build 성공 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend Task 수정/삭제 연동 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend Task 수정/삭제 연동 후 Vite production build 성공 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend Task 이동/정렬 연동 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend Task 이동/정렬 연동 후 Vite production build 성공 |
| 2026-06-04 | `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities` | 성공 | dnd-kit 설치, 취약점 0건 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend dnd-kit Drag & Drop 연동 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend dnd-kit Drag & Drop 연동 후 Vite production build 성공 |
| 2026-06-04 | `npm install @stomp/stompjs` | 성공 | STOMP client 설치, 취약점 0건 |
| 2026-06-04 | `npm run lint` | 성공 | Frontend WebSocket/STOMP 이벤트 반영 후 ESLint 통과 |
| 2026-06-04 | `npm run build` | 성공 | Frontend WebSocket/STOMP 이벤트 반영 후 Vite production build 성공 |
| 2026-06-04 | `./gradlew.bat --no-daemon bootJar` | 성공 | Render Dockerfile 추가 후 백엔드 jar 생성 확인 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 청사진 기반 대시보드 UI 개편 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 청사진 기반 대시보드 UI 개편 후 Vite production build 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | Auth 입력 유효성 강화 후 백엔드 jar 생성 확인 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | Auth 입력 유효성 강화 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | Auth 입력 유효성 강화 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 다크모드 구현 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 다크모드 구현 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | UI 노출 기능 1차 구현 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | UI 노출 기능 1차 구현 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 카드 이동 화살표 제거 및 생성 중복 표시 수정 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 카드 이동 화살표 제거 및 생성 중복 표시 수정 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 드래그 중 카드 z-index 조정 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 드래그 중 카드 z-index 조정 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | Refresh Token 호출 공유와 TaskRepository 경로 명시 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | Refresh Token 호출 공유와 TaskRepository 경로 명시 후 Vite production build 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | TaskRepository owner 경로 명시 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | 로그인 간헐적 서버 오류 대응용 Hikari 설정 및 DB 예외 처리 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | Refresh Token 다중 Origin 허용 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 로그인 간헐적 서버 오류 대응 문서화 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 로그인 간헐적 서버 오류 대응 문서화 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 카드/프로젝트 작업별 저장 상태 분리 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 카드/프로젝트 작업별 저장 상태 분리 후 Vite production build 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 빈 상태와 오류 상태 액션 보강 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 빈 상태와 오류 상태 액션 보강 후 Vite production build 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | `project_members` 모델 추가 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | OWNER/EDITOR/VIEWER 권한 정책 적용 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 권한별 대시보드 버튼 제어 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 권한별 대시보드 버튼 제어 후 Vite production build 성공 |
| 2026-06-09 | `./gradlew.bat --no-daemon bootJar` | 성공 | 프로젝트 멤버 추가/권한 변경/제거 API 구현 후 백엔드 jar 생성 성공 |
| 2026-06-10 | `./gradlew.bat --no-daemon bootJar` | 성공 | Supabase pooler prepared statement 충돌 대응용 `DB_PREPARE_THRESHOLD=0` 설정 후 백엔드 jar 생성 성공 |
| 2026-06-09 | `npm.cmd run lint` | 성공 | 멤버 관리 UI 구현 후 ESLint 통과 |
| 2026-06-09 | `npm.cmd run build` | 성공 | 멤버 관리 UI 구현 후 Vite production build 성공 |
| 2026-06-10 | 문서 충돌 검색 | 성공 | `docs/requirements.md`, `docs/architecture.md`, `docs/db-design.md`, `docs/api-spec.md`, `docs/ui-design-guide.md`, `docs/roadmap.md`를 최신 권한/모달/보드 집중 UI 기준으로 정리 |
| 2026-06-10 | README Supabase SQL 점검 | 성공 | Entity/Repository 기준으로 `users.email` 제약 이름과 프로젝트/멤버 조회 인덱스 보강 |
| 2026-06-11 | `npm.cmd run lint` | 성공 | WebSocket 재연결 보강과 제출 문서 정리 후 ESLint 통과 |
| 2026-06-11 | `npm.cmd run build` | 성공 | WebSocket 재연결 보강과 제출 문서 정리 후 Vite production build 성공. chunk size 500 kB 초과 경고는 기존과 동일하게 표시 |
| 2026-06-12 | `npm.cmd run lint` | 성공 | 사이드바 활성 탭 재선택 접힘/펼침과 탭별 메인 페이지 전환 후 ESLint 통과 |
| 2026-06-12 | `npm.cmd run build` | 성공 | 사이드바 활성 탭 재선택 접힘/펼침과 탭별 메인 페이지 전환 후 Vite production build 성공. chunk size 500 kB 초과 경고는 기존과 동일하게 표시 |

## 배포 환경 수동 확인 기록

| 날짜 | 항목 | 결과 | 비고 |
| --- | --- | --- | --- |
| 2026-06-09 | Supabase 스키마 초기화 | 성공 | `users`, `projects`, `tasks` 테이블을 컬럼/제약조건 포함 스키마로 재생성 |
| 2026-06-09 | 회원가입 | 성공 | Render 로그의 `users.id` 컬럼 없음 오류를 스키마 재생성으로 해결한 뒤 회원가입 성공 확인 |
| 2026-06-09 | 메인 페이지 진입 | 성공 | 회원가입/로그인 흐름 이후 보호된 메인 대시보드 진입 확인 |
| 2026-06-10 | 회원가입/로그인 | 성공 | 배포 환경에서 계정 생성과 로그인 흐름 수동 확인 |
| 2026-06-10 | 새로고침 후 로그인 유지 | 성공 | Refresh Token Cookie 기반 세션 복구 수동 확인 |
| 2026-06-10 | 프로젝트 생성/수정/삭제 | 성공 | 배포 환경에서 프로젝트 CRUD 수동 확인 |
| 2026-06-10 | 카드 생성/수정/삭제 | 성공 | 배포 환경에서 카드 CRUD 수동 확인 |
| 2026-06-10 | Drag & Drop 이동/정렬 | 성공 | 다른 컬럼 이동과 같은 컬럼 정렬 수동 확인 |
| 2026-06-10 | 브라우저 2개 WebSocket 동기화 | 성공 | 같은 프로젝트를 연 두 브라우저 간 카드 변경 동기화 수동 확인 |
| 2026-06-10 | OWNER/EDITOR/VIEWER 권한별 동작 | 성공 | OWNER는 프로젝트/멤버/카드 작업, EDITOR는 카드 작업, VIEWER는 조회 중심 동작 수동 확인 |

## 남은 수동 확인 항목

| 우선순위 | 항목 | 확인 기준 |
| --- | --- | --- |
| 중 | 로그아웃 | 로그아웃 후 보호 화면 접근이 차단되고 로그인 화면으로 이동한다. |
| 중 | 다크모드 유지 | 테마 전환 후 새로고침해도 선택한 테마가 유지된다. |
| 중 | 입력 유효성 | 잘못된 이메일/비밀번호 입력 시 프론트 또는 백엔드 오류 메시지가 표시된다. |

## 자동 테스트 계획

| 영역 | 테스트 |
| --- | --- |
| Backend Auth | 회원가입, 로그인, Access Token 검증, Refresh Token 해시 저장/rotation/제거 |
| Backend Project | 프로젝트 CRUD, OWNER/EDITOR/VIEWER 권한 검증, owner fallback 호환 |
| Backend Task | 카드 CRUD, 상태 변경, 세로 리스트 position 재계산 |
| Backend WebSocket | 이벤트 payload 생성, destination 검증 |
| Backend WebSocket Security | CONNECT JWT 검증, SUBSCRIBE projectId 권한 검증 |
| Frontend | 로그인 폼, Access Token 메모리 상태, 프로젝트 목록, 카드 생성/이동 UI |

## Frontend STEP-1 검증

- 실패 상황: 최초 React 스캐폴딩이 TypeScript 기준으로 잡혀 `index.html`이 `/src/main.tsx`를 참조했다.
- 원인: 사용자가 JavaScript 기반 React를 원한다는 기준이 구현 중 확인되었다.
- 수정 내용: TypeScript 설정 파일을 제거하고 `vite.config.js`, `main.jsx`, `router.jsx` 기반으로 전환했다.
- 재테스트 결과: `npm run lint`, `npm run build` 모두 성공했다.

## Frontend STEP-2 Project API 연동 검증

- 구현 내용: 대시보드에 프로젝트 목록 조회, 생성, 수정, 삭제, 선택 상태를 연결했다.
- 실패 상황: 검증 명령 최초 실행 시 `eslint`, `vite` 실행 파일을 찾지 못했다.
- 원인: `frontend/node_modules`가 없는 상태였다.
- 수정 내용: 기존 `package-lock.json` 기준으로 `npm install`을 실행했다.
- 재테스트 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 프로젝트 생성/수정/삭제가 정상 동작함을 확인했다.

## Frontend STEP-3 Task 목록/생성 연동 검증

- 구현 내용: 선택된 프로젝트의 카드 목록 조회, 컬럼별 그룹화/정렬, 카드 생성 폼과 API 연동을 추가했다.
- 검증 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 카드 목록 조회와 카드 생성이 정상 동작함을 확인했다.

## Frontend STEP-4 Task 수정/삭제 연동 검증

- 구현 내용: 카드별 수정/삭제 버튼, 인라인 수정 폼, 수정/삭제 API 연동을 추가했다.
- 검증 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 카드 수정과 삭제가 정상 동작함을 확인했다.

## Frontend STEP-5 Task 이동/정렬 연동 검증

- 구현 내용: 카드별 왼쪽/오른쪽/위/아래 이동 버튼과 프로젝트 단위 reorder API 연동을 추가했다.
- 검증 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 카드 상태 이동과 position 재계산이 정상 동작함을 확인했다.

## Frontend STEP-6 dnd-kit Drag & Drop 연동 검증

- 구현 내용: dnd-kit 기반 카드 drag handle, draggable card, droppable column/card, 드롭 후 reorder API 연동을 추가했다.
- 설치 결과: `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities` 성공, 취약점 0건.
- 검증 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 카드 드래그, 같은 컬럼 정렬, 다른 컬럼 이동이 정상 동작함을 확인했다.

## Frontend STEP-7 WebSocket/STOMP 이벤트 반영 검증

- 구현 내용: STOMP client, 프로젝트별 task topic 구독, Task 이벤트 수신 후 카드 상태 반영, 실시간 연결 상태 표시를 추가했다.
- 설치 결과: `npm install @stomp/stompjs` 성공, 취약점 0건.
- 검증 결과: `npm run lint`, `npm run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 브라우저 2개로 WebSocket 카드 동기화가 정상 동작함을 확인했다.

## Backend STEP-10 Render Dockerfile 검증

- 구현 내용: Render Docker runtime 배포용 `backend/Dockerfile`을 추가했다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar` 성공.
- 남은 확인: Render 환경에서 Docker build와 Supabase DB 연결 확인이 필요하다.

## Frontend STEP-8 청사진 기반 대시보드 UI 개편 검증

- 구현 내용: `prompt/reference-docs/collaboration_tool_blueprint.png`를 기준으로 아이콘 레일, 상단 검색바, 프로젝트 지표 카드, 보드 탭, 우측 보조 패널을 추가했다.
- 기능 범위: 기존 프로젝트/카드 CRUD, Drag & Drop, WebSocket 이벤트 반영 로직은 유지했다. 검색, 초대, 필터, 협업 패널은 MVP 이후 확장용 비활성/빈 상태 UI로 표시했다.
- 실패 상황: 최초 `npm run lint` 실행은 PowerShell 실행 정책 때문에 `npm.ps1`이 차단되어 실패했다. 이후 `npm.cmd run lint`로 재실행했다.
- 수정 내용: JSX 닫는 태그 불일치 1건을 수정했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 사용자가 브라우저에서 실제 화면 비율과 모바일 반응형을 확인해야 한다.

## Auth 입력 유효성 강화 검증

- 구현 내용: 백엔드 회원가입/로그인 DTO와 프론트 회원가입/로그인 폼에 이메일/비밀번호 형식 검증을 추가했다.
- 검증 정책: 이메일은 이메일 형식, 비밀번호는 8자 이상이며 영문 대소문자/숫자/`!@#$%^&*`만 허용한다.
- 백엔드 검증 결과: `./gradlew.bat --no-daemon bootJar` 성공.
- 프론트 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공.
- 남은 확인: 브라우저에서 잘못된 이메일과 허용되지 않는 비밀번호 문자를 입력했을 때 폼 메시지가 표시되는지 수동 확인이 필요하다.

## Frontend 다크모드 검증

- 구현 내용: 전역 ThemeProvider, 로그인/회원가입 화면 테마 토글, 대시보드 상단 테마 토글, 라이트/다크 CSS 토큰을 추가했다.
- 저장 정책: 테마 선택값은 UI preference로 `localStorage`에 저장한다. Access Token 저장 정책은 변경하지 않았다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 브라우저에서 라이트/다크 전환, 새로고침 후 테마 유지, 주요 카드/입력/보드 대비를 수동 확인해야 한다.

## Frontend UI 노출 기능 1차 구현 검증

- 구현 내용: 카드 제목/설명 검색, TODO/DOING/DONE 상태 필터, 필터 초기화, 카드 상세/편집 UI, 프로젝트/카드 삭제 확인 모달을 추가했다.
- 처리 정책: 검색/필터는 클라이언트 필터링으로 처리하며, 필터 적용 중에는 숨겨진 카드의 position 충돌을 막기 위해 Drag & Drop을 비활성화한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 브라우저에서 검색/필터 조합, 필터 중 이동 비활성, 카드 상세 모달 편집 저장, 삭제 확인 모달 동작을 수동 확인해야 한다.

## Frontend 카드 이동 UI 정리 및 생성 중복 표시 수정 검증

- 구현 내용: 카드 이동 화살표 버튼을 제거하고 Drag & Drop 기반 이동만 유지했다. 카드 생성 응답 반영은 taskId 기준 upsert로 변경했다.
- 수정 이유: 카드 생성 직후 REST 응답과 WebSocket `TASK_CREATED` 이벤트가 순서에 따라 모두 화면 상태에 반영되면 DB에는 하나만 있어도 UI에 같은 카드가 두 번 보일 수 있다.
- StrictMode 처리: StrictMode는 주석 처리하지 않고 유지했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 브라우저에서 카드 생성 직후 중복 표시가 사라졌는지, Drag & Drop 이동이 정상 저장되는지 수동 확인해야 한다.

## Refresh Token 복구와 Task 조회 오류 수정 검증

- 구현 내용: 프론트엔드 `refreshAccessToken()`을 공유 promise로 묶어 동시에 여러 refresh 요청이 발생하지 않게 했다. 백엔드 TaskRepository의 project owner 경로를 명시적 property traversal로 변경했다.
- 배포 설정 확인: 새로고침 복구에는 Render 환경변수 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, 실제 Vercel 주소와 같은 `FRONTEND_ORIGIN`이 필요하다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build`, `./gradlew.bat --no-daemon bootJar` 모두 성공했다.
- 수동 확인: 배포 환경에서 새로고침 후 로그인 상태가 유지됨을 확인했다.

## 로그인 간헐적 서버 오류 대응 검증

- 구현 내용: Supabase/PostgreSQL connection idle 문제를 줄이기 위해 Hikari pool 설정을 추가하고, DB 예외를 500이 아닌 503 `DATABASE_UNAVAILABLE` 응답으로 분리했다.
- 환경 기준: Render에는 `DB_POOL_MAX_SIZE`, `DB_POOL_MIN_IDLE`, `DB_MAX_LIFETIME_MS`, `DB_KEEPALIVE_TIME_MS` 등 `DB_POOL_*` 값을 등록할 수 있다. `JWT_SECRET`은 최소 32바이트 이상이어야 한다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: Render 로그에서 로그인 실패 시 `Connection is closed`, `JDBCConnectionException`, `too many connections`, `JWT` 관련 예외가 사라지는지 확인해야 한다.

## Refresh Token 다중 Origin 허용 검증

- 구현 내용: `FRONTEND_ORIGIN`을 쉼표 구분 다중 origin으로 해석하도록 백엔드 공통 설정을 추가했다. REST CORS, refresh/logout Origin 검증, WebSocket allowed origin이 같은 origin 목록을 사용한다.
- 수정 이유: Vercel 배포 전 로컬 Vite 프론트엔드(`http://localhost:5173`)에서 Render 백엔드를 호출하면 기존 단일 `FRONTEND_ORIGIN` 설정과 맞지 않아 `/api/auth/refresh`가 401을 반환할 수 있다.
- 환경 기준: 로컬 프론트와 Render 백엔드 조합에서는 Render에 `REFRESH_COOKIE_SECURE=true`, `REFRESH_COOKIE_SAME_SITE=None`, `FRONTEND_ORIGIN=http://localhost:5173`을 등록한다. 로컬과 Vercel을 함께 쓰면 쉼표로 나열한다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar` 성공.

## Frontend 카드/프로젝트 저장 상태 분리 검증

- 구현 내용: 프로젝트 생성/수정, 프로젝트 삭제, 카드 생성, 카드 수정, 카드 삭제, 카드 이동 상태를 별도 state로 분리했다.
- 처리 정책: 카드 하나의 수정/삭제/이동 작업이 전체 보드의 모든 버튼을 막지 않도록 대상 작업 중심으로 버튼과 문구를 제어한다. 카드 이동 저장 중에는 중복 reorder 요청을 막기 위해 이동 작업을 잠근다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 브라우저에서 카드 생성 중 다른 컬럼/카드 조작, 카드 수정 중 상세 모달 버튼 상태, 삭제 확인 후 삭제 중 문구, Drag & Drop 저장 중 중복 이동 방지를 수동 확인해야 한다.

## Frontend 빈 상태와 오류 상태 세분화 검증

- 구현 내용: 프로젝트 없음, 프로젝트 미선택, 검색/필터 결과 없음, 컬럼 카드 없음, WebSocket 연결 실패 상태에 사용자가 바로 실행할 수 있는 액션을 추가했다.
- 처리 정책: 프로젝트 없음 상태에서는 프로젝트 생성 CTA를 제공하고, 검색/필터 결과 없음 상태에서는 필터 초기화 버튼을 제공한다. 컬럼 카드 없음 상태에서는 카드 추가 버튼을 제공한다. 실시간 연결 실패 상태에서는 REST API로 카드 목록을 다시 불러올 수 있게 했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 남은 확인: 브라우저에서 각 빈 상태가 실제 데이터 조건에 맞게 표시되고 버튼이 의도한 폼/재조회 동작으로 연결되는지 수동 확인해야 한다.

## Backend project_members 모델 추가 검증

- 구현 내용: `ProjectMember`, `ProjectMemberRole`, `ProjectMemberStatus`, `ProjectMemberRepository`를 추가했다.
- 처리 정책: 이 step 당시에는 모델과 Repository만 추가했고 REST API와 WebSocket 권한 검증 적용은 다음 단계로 분리했다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar` 성공.
- 남은 확인: Supabase 운영 DB에 `project_members` 테이블을 추가하고, 이후 멤버 권한 정책 구현 시 기존 소유 프로젝트 접근과 충돌하지 않는지 확인해야 한다.

## 멤버 권한 정책 구현 검증

- 구현 내용: `ProjectAccessService`를 추가해 프로젝트 조회, 카드 작업, 프로젝트 관리 권한을 OWNER/EDITOR/VIEWER 기준으로 검증한다.
- 권한 기준: OWNER는 프로젝트 수정/삭제와 카드 작업이 가능하다. EDITOR는 카드 조회/생성/수정/삭제/이동이 가능하지만 프로젝트 수정/삭제는 불가하다. VIEWER는 프로젝트/카드 조회와 WebSocket 구독만 가능하다.
- 호환 정책: 기존 소유자 전용 프로젝트는 `projects.owner_id == currentUser.id` fallback으로 계속 접근할 수 있다. 새 프로젝트 생성 시 OWNER 멤버십을 함께 생성한다.
- 프론트 반영: 프로젝트 응답에 `currentUserRole`을 추가하고, 대시보드 버튼을 권한별로 비활성화한다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 OWNER/EDITOR/VIEWER 권한별 동작이 정상임을 확인했다.

## 프로젝트 멤버 관리 구현 검증

- 구현 내용: 프로젝트 멤버 목록 조회, 이메일 기반 멤버 추가, EDITOR/VIEWER 권한 변경, 멤버 제거 API를 추가했다. 대시보드 초대 버튼과 멤버 관리 UI를 실제 멤버 데이터에 연결했다.
- 처리 정책: OWNER만 멤버를 초대/변경/제거할 수 있다. 멤버 초대는 `PENDING` 상태로 생성되며, 초대받은 사용자가 Bell 초대함에서 일회성 비밀번호를 입력해 수락해야 `APPROVED`가 된다. OWNER 멤버십은 이 화면에서 변경하거나 제거할 수 없다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 수동 확인: 배포 환경에서 다른 가입 사용자 이메일 기반 멤버 추가, EDITOR/VIEWER 권한 변경, 멤버 제거, 권한별 동작을 확인했다.

## Frontend 모달/사이드바 UX 정리 검증

- 구현 내용: Motion을 추가하고 사이드바 활성 탭 재선택 축소/확대, 스크롤 시 Project Overview 숨김, 카드 상세 모달, 멤버 관리 모달, 카드 전체 Drag & Drop 영역을 구현했다.
- 처리 정책: 프로젝트 없음 중앙 생성 카드는 제거해 사이드바 생성 CTA와 중복되지 않게 했다. 카드 수정/삭제 버튼은 드래그 시작 이벤트와 클릭 전파를 분리했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었다. 빌드는 성공했으며, 후속으로 route-level code splitting을 검토할 수 있다.
- 남은 확인: 브라우저에서 사이드바 애니메이션, 스크롤 overview 숨김, 카드/멤버 모달, 전체 카드 드래그와 수정/삭제 버튼 분리를 수동 확인해야 한다.

## Frontend 보드 집중 UX 정리 검증

- 구현 내용: 우측 보조 패널 3개 카드(보드 탐색, 최근 카드, 실시간 채널)를 제거하고, 선택 프로젝트가 없을 때 지표 카드와 칸반 보드가 렌더되지 않도록 했다.
- 처리 정책: 프로젝트가 없는 상태에서는 중앙 안내만 표시하고 실제 프로젝트 생성 CTA는 사이드바의 `+`와 `프로젝트 만들기`로 유지한다. 사이드바 상단의 `새 프로젝트` 버튼은 제거했다.
- Drag & Drop 처리: dnd-kit `DragOverlay`를 추가해 다른 컬럼으로 드래그 중인 카드가 컬럼 뒤로 들어가지 않게 했고, 보드/스크롤 컨테이너의 가로 overflow를 숨겨 드래그 중 임시 좌우 스크롤이 생기지 않게 했다.
- 카드 처리: 보드 카드의 편집/삭제 아이콘과 `카드 전체를 드래그해서 위치 변경` 안내 문구를 제거했다. 수정/삭제는 카드 상세 모달에서 처리한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었다. 빌드는 성공했다.
- 남은 확인: 브라우저에서 프로젝트 없음 상태, 컬럼 간 드래그 overlay, 좌우 스크롤 미발생, 카드 클릭 후 모달 편집/삭제 흐름을 수동 확인해야 한다.

## Frontend 생성 모달과 Sortable Drag Preview 검증

- 구현 내용: 프로젝트 생성/수정 폼과 카드 생성 폼을 모달로 이동했다. 모든 모달은 X 버튼과 바깥 영역 클릭으로 닫히고, 입력 모달은 첫 번째 input에 focus가 간다.
- 보드 툴바: 카드 검색창을 보드 탭 오른쪽으로 옮기고, TODO/DOING/DONE 필터는 케밥 메뉴 오버플로우 안으로 이동했다. 로그아웃 버튼은 상단 navbar 오른쪽 끝으로 옮겼고, Project Overview의 사용자 이름 표시는 제거했다.
- 컬럼 UI: 카드 추가 버튼을 각 컬럼 헤더의 카드 개수 배지 오른쪽으로 옮겼다.
- Drag & Drop 처리: `useSortable`, `SortableContext`, `DragOverlay`를 사용해 원본 카드는 placeholder처럼 남기고 실제 드래그 카드는 독립 overlay로 표시한다. drag over 중에는 preview task list를 재계산해 드롭 예정 위치에 따라 주변 카드가 위/아래로 밀리도록 했다.
- Project Overview 처리: 스크롤 시 `height`와 `min-height`를 함께 0으로 애니메이션해 빈 공간이 남지 않도록 했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었다. 빌드는 성공했다.
- 남은 확인: 브라우저에서 모달 바깥 클릭 닫기, 생성 모달 focus, 오버플로우 필터, 컬럼 간 드롭 위치 preview, Project Overview 접힘 공간 제거를 수동 확인해야 한다.

## Frontend 프로젝트 헤더와 상태 신호 정리 검증

- 구현 내용: Project Overview 라벨을 보드 툴바 왼쪽으로 옮기고, 메인 헤더에서는 프로젝트 이름만 유지했다. 프로젝트 설명은 메인에서 제거하고 돋보기 버튼으로 여는 프로젝트 상세 모달에서 표시한다.
- 실시간 상태: 기존 `실시간 연결됨` 박스와 `전체 카드 n개` 요약을 제거했다. 프로젝트 이름과 권한 배지 사이에 초록/빨강 상태 점을 두고, hover 0.5초 후 상태 tooltip이 표시되도록 했다.
- 컬럼 UI: 컬럼 헤더의 카드 추가 버튼을 텍스트 없는 `+` 버튼으로 바꿨다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었다. 빌드는 성공했다.
- 남은 확인: 브라우저에서 프로젝트 상세 모달, 실시간 상태 tooltip 지연 표시, 카드 추가 `+` 버튼, Project Overview 라벨 위치를 수동 확인해야 한다.

## Frontend Project Overview 위치와 상세 모달 wrapping 검증

- 구현 내용: Project Overview 라벨을 보드 툴바가 아니라 상단 navbar 왼쪽으로 이동했다. 프로젝트 자세히 보기 버튼은 돋보기 대신 정보 아이콘으로 변경했다.
- UI 보강: 프로젝트 상세 모달의 설명 텍스트가 길어도 줄바꿈되도록 `overflow-wrap`과 `word-break`를 적용했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.

## Frontend 상태 신호 tooltip 오류 통합 검증

- 구현 내용: 프로젝트/카드 작업 오류를 사이드바, 워크스페이스, 프로젝트 모달에 직접 반복 표시하지 않고 프로젝트명 옆 상태 dot tooltip로 통합했다. tooltip은 dot 아래쪽에 표시되도록 변경하고, 헤더 overflow와 z-index를 조정해 주변 요소에 가려지지 않게 했다.
- 처리 정책: 프로젝트, 카드, 멤버, WebSocket 오류 중 하나라도 있으면 상태 dot을 빨간색으로 표시한다. 데이터베이스 오류 메시지가 포함되면 tooltip에서 Render/Supabase 연결과 DB pool 설정 확인이 필요하다는 설명을 보여준다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.
- 남은 확인: 배포 환경에서 DB 연결 오류가 발생할 때 화면 본문에 중복 문구가 나오지 않고 빨간 상태 dot hover에 원인이 표시되는지 수동 확인해야 한다.

## Frontend 전역 라우트 오류 화면 검증

- 구현 내용: React Router `errorElement`로 전역 오류 화면을 추가했다.
- 처리 정책: 사용자 화면에는 stack trace나 내부 오류 객체를 표시하지 않고, 일반 안내 문구와 상태 코드, 홈/새로고침 액션만 제공한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 프로젝트 생성/권한 문서 일관성 검증

- 확인 내용: 가입 사용자는 언제든지 자기 프로젝트를 생성할 수 있고, 생성자는 해당 프로젝트의 OWNER가 되며, OWNER는 다른 가입 사용자를 EDITOR 또는 VIEWER로 추가할 수 있는지 문서 전반을 점검했다.
- 정리 내용: README, 요구사항, API 명세, 아키텍처, DB 설계, 화면 설계, prompt 지침 문서에 인증된 모든 사용자의 프로젝트 생성 가능, 생성자 OWNER 자동 부여, OWNER/EDITOR/VIEWER 권한 범위를 같은 기준으로 명시했다.
- 검증 결과: 문서 정리만 수행했으므로 빌드/테스트는 실행하지 않았다.

## 보드 확장 탭 구현 검증

- 구현 내용: 카드에 시작일, 마감일, 완료일을 추가하고, 보드 탭의 타임라인/리스트/리포트를 실제 카드 데이터 기반 뷰로 연결했다.
- 타임라인: 오늘 기준 7일/30일 범위를 전환하며 카드 기간 막대를 표시한다.
- 리스트: 공통 검색/상태 필터에 날짜 필터와 정렬을 추가해 카드 목록을 표 형태로 표시한다.
- 리포트: 완료율, 지연 카드, 7일 내 마감, 일정 입력률, TODO/DOING/DONE 분포를 표시한다.
- DB 반영: 기존 Supabase 운영 DB에는 `tasks.start_date`, `tasks.due_date`, `tasks.completed_date` 컬럼 추가 SQL을 적용해야 한다.
- 검증 결과: `./gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 대시보드 권한/필터 UI 정리 검증

- 구현 내용: 로그아웃을 상단 독립 버튼에서 프로필 오버플로우 메뉴로 이동했다.
- 권한 렌더링: 프로젝트 수정/삭제/멤버 관리 버튼은 OWNER에게만 렌더링하고, 카드 추가 버튼은 OWNER/EDITOR에게만 렌더링한다.
- 필터 UI: 상태 필터 버튼은 타임라인/리스트 탭에서만 표시하고, 케밥 아이콘 대신 깔때기형 `Filter` 아이콘을 사용한다.
- 빈 결과 UX: 필터 결과가 없을 때 큰 안내 패널 대신 간단한 toast 메시지를 표시한다.
- 카드 생성 UX: 새 카드 생성 모달을 열면 시작일 기본값을 현재 날짜로 채운다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: 최초 build는 현재 설치된 `lucide-react`에 `Funnel` export가 없어 실패했고, 지원되는 `Filter` 아이콘으로 교체한 뒤 성공했다. Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## 검색/타임라인 UI 미세 조정 검증

- 구현 내용: 검색창의 X 버튼 중복 표시를 막기 위해 input type을 search에서 text로 변경하고 커스텀 X 버튼 하나만 남겼다.
- 검색 결과 상태: 검색 input 오른쪽에 결과 없음 또는 발견 카드 수 문구를 표시한다.
- 칸반 카드: 컬럼 자체가 TODO/DOING/DONE을 구분하므로 카드 내부 상태 배지는 제거하고 일정만 유지했다.
- 타임라인: 30일 범위에서 가로 스크롤 끝까지 hover와 click이 동작하도록 row를 실제 grid 버튼 구조로 변경했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## 카드 일정/사이드바/타임라인 후속 정리 검증

- 구현 내용: 카드 생성 모달에서 완료일 input을 제거하고, 수정 모달에서만 완료일 정정이 가능하게 유지했다.
- 검색 UX: 검색어가 없을 때 발견 카드 수 문구를 숨기고, 검색 input 오른쪽 결과 문구에 간격을 추가했다.
- 타임라인: 30일 범위의 grid 최소 폭을 날짜 수 기반으로 보정하고, 계획 구간과 지연 구간을 별도 막대로 렌더링한다. 카드 상세는 막대 클릭 시에만 열린다.
- 사이드바: 프로젝트 설명을 제거하고 권한 이니셜 O/E/V와 향후 unread count용 붉은 배지를 표시할 수 있게 했다.
- 카드 표시: 카드 ID 노출을 제거하고, WebSocket으로 수신한 미확인 변경 카드는 붉은 느낌표로 표시한다. 마감일이 지난 미완료 카드는 보드에서 위험 색상과 좌측 강조선으로 강조한다.
- 메뉴/검증: 프로필/필터 오버플로우 메뉴는 blur 시 닫히며, 카드 제목 누락 메시지는 테마형 오버플로우 메시지로 표시한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## WebSocket unread count 동기화 수정 검증

- 구현 내용: 프론트엔드가 선택된 프로젝트 하나가 아니라 접근 가능한 모든 프로젝트 task topic을 구독하도록 변경했다.
- 이벤트 payload: 서버 `TaskEvent`에 변경 발생 사용자 ID인 `actorUserId`를 추가했다.
- unread 정책: 현재 사용자와 `actorUserId`가 같으면 unread count에 포함하지 않는다. 프로젝트별 미확인 taskId 배열로 count를 계산해 같은 카드 이벤트가 중복 수신되어도 1개로 유지한다.
- 선택 프로젝트 처리: 현재 선택된 프로젝트 이벤트는 카드 목록에 즉시 반영하고, 다른 프로젝트 이벤트는 사이드바 unread count에만 반영한다.
- 검증 결과: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## 도움말 모달 구현 검증

- 구현 내용: 상단 도움말 버튼의 disabled 상태를 제거하고, 현재 프로젝트 선택 여부와 보드 탭에 맞는 짧은 안내 모달을 열도록 했다.
- 표시 기준: 프로젝트 미선택 상태, 보드, 타임라인, 리스트, 리포트 탭별로 다른 안내 문구를 표시한다.
- UI 기준: 기존 앱 모달 패턴과 같은 backdrop, 닫기 버튼, Motion 전환을 사용한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## 일회성 비밀번호 기반 초대 수락 구현 검증

- 구현 내용: OWNER의 멤버 추가를 즉시 승인에서 PENDING 초대 생성으로 변경하고, 초대마다 일회성 비밀번호를 해시해 저장한다.
- Bell 초대함: 초대받은 사용자는 상단 Bell 메뉴에서 대기 중인 초대를 확인하고, 비밀번호를 입력해 수락하거나 거절할 수 있다.
- 접근 정책: 초대 수락과 비밀번호 검증이 끝나야 APPROVED 멤버가 되며 프로젝트 목록에 표시된다.
- DB 반영: 기존 운영 DB에는 `project_members.invite_password_hash` 컬럼 추가 SQL을 적용해야 한다.
- 검증 결과: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## 미확인 변경/초대 실시간 알림 수정 검증

- 구현 내용: 프로젝트를 선택하는 것만으로 해당 프로젝트의 미확인 변경 목록이 초기화되던 동작을 제거했다.
- unread 정책: 미확인 변경은 해당 카드를 열 때만 확인 처리되어 카드 느낌표와 사이드바 count에서 제거된다.
- 초대 실시간: 서버가 `/topic/users/{userId}/invitations`로 초대 생성/수락/거절 이벤트를 발행하고, 프론트엔드는 본인 초대 topic을 구독해 Bell 초대함 목록을 재조회한다.
- 권한 검증: WebSocket SUBSCRIBE에서 invitation topic은 destination userId가 인증 사용자 id와 같을 때만 허용한다.
- 검증 결과: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 chunk size 500 kB 초과 경고는 계속 표시되지만 빌드는 완료됐다.

## WebSocket 재연결과 제출 문서 보강 검증

- 구현 내용: STOMP client가 최초 연결과 자동 재연결 직전에 메모리 Access Token을 확인하고, 없으면 Refresh Token Cookie 기반 refresh 요청으로 Access Token을 복구한 뒤 CONNECT header를 구성하도록 했다.
- 재연결 처리: 연결 성공 시 프로젝트 목록, 현재 선택 프로젝트 카드 목록, Bell 초대함을 다시 조회해 끊긴 동안 놓친 변경을 REST 기준 최신 상태로 맞춘다.
- 문서 보강: README에 포트폴리오/시연 흐름을 추가하고, Supabase 신규 초기화 SQL과 기존 운영 DB 보강 SQL을 분리했다. 배포 문서, DB 설계서, WebSocket 명세, 아키텍처, 로드맵도 같은 기준으로 갱신했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 실패 후 수정 기록

구현 중 실패한 테스트는 아래 형식으로 추가한다.

```markdown
## T-번호 문제명

- 실패 상황:
- 원인:
- 수정 내용:
- 재테스트 결과:
```

## Gradle 테스트 실행 이슈

- 실패 상황: `./gradlew.bat test` 실행 시 `com.example.collaboration.CollaborationApplicationTests`를 찾지 못해 실패했다.
- 확인 내용: `build/classes/java/test`에는 테스트 class 파일이 생성되며, `javap`로 class 조회도 가능했다. `--info`에서도 컴파일 이후 Gradle Test Executor 런타임에서 동일한 `ClassNotFoundException`이 발생했다.
- 임시 검증: `compileJava`, `bootJar`는 성공했다.
- 후속 조치: 테스트 런타임 classpath 또는 Gradle/JUnit 6 실행 구성을 추가 점검해야 한다.

## 문서/채팅/활동 로그 구현 검증

- 구현 내용: 사이드바 문서 탭에서 프로젝트 문서를 생성, 조회, 수정, 삭제하고 카드와 연결할 수 있게 했다. 문서는 고정 표시와 검색을 지원하며 VIEWER는 읽기 전용으로 동작한다.
- 채팅 내용: 메시지 탭에서 프로젝트 메시지를 작성, 조회, 삭제하고 선택 카드와 연결할 수 있게 했다. 메시지 생성/삭제는 `/topic/projects/{projectId}/messages` WebSocket topic으로 동기화한다.
- 활동 로그: 카드, 문서, 메시지의 주요 변경을 `activity_logs`에 기록하고 프로젝트 화면 하단의 최근 활동 피드에서 조회한다.
- 권한 정책: 문서 생성/수정/삭제는 OWNER/EDITOR만 가능하고, 문서 조회와 메시지 작성/조회는 접근 가능한 멤버에게 허용한다. 메시지 삭제는 작성자 또는 프로젝트 OWNER만 가능하다.
- DB 반영: 기존 운영 DB에는 `project_documents`, `project_messages`, `activity_logs` 테이블과 조회 인덱스 생성 SQL을 적용해야 한다.
- 검증 결과: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.

## 사이드바 탭 전환 UX 검증

- 구현 내용: 좌측 아이콘 레일의 현재 활성 탭을 다시 누르면 프로젝트 사이드바가 접히거나 펼쳐지도록 모든 탭에 동일하게 적용했다.
- 화면 전환: 보드 탭이 아닐 때는 Project Overview 헤더와 지표/보드를 숨기고, 상단 bar 아래 메인 영역을 문서, 메시지, 연결, 설정 탭 전용 페이지로 표시한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build에서 chunk size 500 kB 초과 경고가 표시되었지만 빌드는 완료됐다.
 
## Document Sidebar Modal UX Verification

- `npm.cmd run lint` passed.
- `npm.cmd run build` passed.
- Note: `node.exe --check frontend/src/features/dashboard/DashboardPage.jsx` was attempted first, but Node does not directly check `.jsx` files in this project setup and returned `ERR_UNKNOWN_FILE_EXTENSION`. Project-standard frontend verification was completed with npm scripts.
- Vite build completed with the existing chunk-size warning for a bundle over 500 kB.

## 문서 사이드바 공통화와 트리 오버플로우 메뉴 검증

- 구현 내용: 문서 탭 사이드바 폭을 다른 탭과 같은 260px로 통일하고 공통 폭 상수를 사용하도록 정리했다.
- 트리 메뉴: `PROJECT TREE`와 각 디렉토리/문서 행의 우측 케밥 버튼에 생성, 수정, 삭제 오버플로우 메뉴를 연결했다.
- 메인 영역: 실제 문서를 선택했을 때만 문서 리더를 표시하고, 미선택 또는 디렉토리 선택 상태에서는 콘텐츠를 렌더링하지 않는다.
- 생성 기준: 루트 케밥 메뉴에서 생성하면 모달의 상위 디렉토리가 `프로젝트 루트`로 기본 선택된다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 워크스페이스 탭 라우팅과 화면 책임 분리 검증

- 구현 내용: 보드, 문서, 메시지, 연결, 설정 탭을 `/board`, `/documents`, `/messages`, `/links`, `/settings` nested route로 분리했다.
- 컴포넌트 구조: `DashboardPage`는 공통 shell과 상태 orchestration을 유지하고, 탭별 본문은 `pages/*Page.jsx`에서 렌더링한다.
- URL 동기화: 아이콘 레일의 활성 상태와 상단 제목은 현재 URL을 기준으로 계산하며 `/`는 `/board`로 redirect한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 최근 활동 독립 탭과 공통 사이드바 헤더 검증

- 탭 구성: 아이콘 레일을 대시보드, 문서, 메시지, 형상 관리, 최근 활동, 설정 순서로 변경했다.
- 최근 활동: 모든 탭 main 하단의 공통 활동 피드를 제거하고 `/activities` 전용 페이지로 이동했다.
- 프로젝트 선택: 최근 활동을 포함한 프로젝트 기반 확장 사이드바에서 조회 프로젝트를 선택할 수 있다.
- 사이드바 표현: 모든 탭이 문서 탭과 같은 아이콘, 영문 eyebrow, 한글 화면명 공통 헤더를 사용한다.
- 명칭 변경: 대시보드 상단의 `PROJECT OVERVIEW`를 `대시보드`로 변경하고 연결 탭을 형상 관리로 변경했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 전역 설정 화면과 프로젝트 선택 기준 통합 검증

- 프로젝트 기준: 프로젝트 선택은 대시보드 사이드바에서만 수행하고 문서, 메시지, 형상 관리, 최근 활동, 프로젝트 설정 탭은 같은 선택값을 공유한다.
- 전역 설정: 프로필 메뉴에 설정 항목을 추가하고 `/account-settings/general`, `/account-settings/profile`을 고정 sidebar 레이아웃으로 구성했다.
- 현재 기능: 일반 탭의 라이트/다크 테마 전환만 동작하며 회원정보 탭은 현재 계정 조회 UI만 제공한다.
- 테마 진입점: 로그인/회원가입 화면과 대시보드 topbar의 테마 버튼을 제거했다.
- 알림 메뉴: Bell 메뉴를 통합 알림 UI로 변경하고 현재 초대를 하위 섹션으로 표시하며 수동 새로고침 버튼을 제거했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 문서 검색, 대시보드 지표, 멤버 모달 개편 검증

- 문서 트리: 루트 생성 케밥은 항상 표시하고 디렉토리/문서 행 케밥은 hover 또는 focus 시에만 표시한다.
- 문서 검색: 검색어가 있으면 디렉토리를 제외한 문서 검색 결과를 평면 스크롤 목록으로 표시하고, 검색어를 지우면 트리로 복귀한다.
- 알림 메뉴: 프로젝트 초대 전용 문구와 빈 상태를 제거하고 일반 알림 빈 상태만 표시한다.
- 대시보드 지표: 진행률/TODO/DOING/DONE을 프로젝트 overview header 내부의 작은 카드로 이동해 기존 스크롤 숨김 동작을 공유한다.
- 멤버 모달: 왼쪽 초대 영역과 오른쪽 현재 멤버 목록의 1:1 레이아웃으로 변경하고 OWNER와 멤버 수를 목록 영역에 포함했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 문서 인라인 편집과 탭별 스크롤 복원 검증

- 문서 리더: 작성자, 작성 시간, 연결 카드를 label과 함께 우측 상단에 배치하고 중간 feature panel wrapper를 제거했다.
- 문서 검색: 검색 input에 X 초기화 버튼을 추가했다.
- 문서 편집: 생성/수정 modal을 제거하고 문서 리더 형태의 main 인라인 편집기로 변경했다. 디렉토리는 유형 input 없이 이름과 상위 위치만 편집한다.
- modal backdrop: pointer 시작과 종료가 모두 backdrop일 때만 닫히도록 공통 판정을 변경했다.
- textarea: 프로젝트 설명, 카드 설명, 문서, 메시지를 포함한 textarea resize handle을 제거했다.
- 탭 상태: 탭별 main scrollTop을 저장·복원하고 대시보드 header 숨김 상태도 복원된 위치와 동기화했다.
- 상단 제목: `<탭 이름> / <프로젝트 이름>` 형식으로 변경했다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 계속 표시되지만 빌드는 완료됐다.

## 프로젝트 멤버 1:1 메시지 고도화 검증

- 메시지 모델: 프로젝트 공개 메시지를 작성자/수신자 기반 1:1 대화로 변경하고 `project_messages.recipient_id`를 추가했다.
- API: 선택 멤버와의 대화 조회, 수신자 지정 메시지 작성, 작성자 전용 삭제 계약으로 변경했다.
- WebSocket: 프로젝트 message topic 대신 본인만 구독 가능한 `/topic/users/{userId}/messages`로 작성자와 수신자에게 이벤트를 발행한다.
- UI: 메시지 사이드바에 승인 멤버 목록을 표시하고, 상대 메시지는 왼쪽, 내 메시지는 오른쪽에 서로 다른 배경으로 표시한다.
- 작성 바: 카드 연결 select를 제거하고 첨부 버튼, 자동 높이 textarea, 고정 크기 전송 버튼으로 구성했다.
- 첨부 UI: 이미지/파일 유형을 보여주는 작은 중앙 모달을 추가했으며 실제 업로드는 로드맵 후속 기능이다.
- `.\gradlew.bat --no-daemon bootJar` 성공.
- `npm.cmd run lint` 성공.
- `npm.cmd run build` 성공.
- Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 통합 Bell 프로젝트 초대 알림 복원 검증

- 원인: 초대 목록 상태, 조회 API, 개인 WebSocket 구독은 유지됐지만 통합 Bell 메뉴가 고정 빈 상태만 렌더링해 초대가 화면에 표시되지 않았다.
- 수정: Bell 배지에 대기 초대 수를 표시하고 `프로젝트 초대` 섹션에 초대 정보, 일회성 비밀번호 입력, 수락/거절 동작을 연결했다.
- 보강: Bell 메뉴를 열 때 `GET /api/member-invitations`를 다시 호출해 WebSocket 이벤트 누락 가능성을 보완한다.
- 검증 결과: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.
## 실시간 멤버십, 문서 알림, 메시지 입력 검증

- 멤버십: 수락/거절, 멤버 제거, 프로젝트 삭제 이벤트를 개인 topic으로 발행하고 commit 이후 재조회하도록 구현했다.
- 멤버 목록: REJECTED 멤버를 조회 결과에서 제외해 거절 즉시 OWNER의 대기 목록에서 제거한다.
- 문서: 접근 프로젝트별 document topic을 구독하고 생성/수정/삭제를 트리 상태에 반영한다.
- 읽음: 문서 탭 진입 시 레일 점을 제거하고 트리 항목 점은 선택할 때까지 유지한다. 닫힌 폴더의 하위 변경은 부모 점으로 집계한다.
- 입력: Enter/Shift+Enter 개행과 Ctrl+Enter 전송을 분리했다.
- 화면: 디렉토리 생성/수정만 modal로 변경하고 문서 인라인 편집은 유지했다.
- 활동: 카드 생성/수정과 문서 생성/수정만 조회하도록 필터링하고 메시지 활동 기록을 중단했다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build`.

## 복수 초대와 멤버 제거 실시간 회귀 수정

- 복수 초대: 멤버십 이벤트에 `memberId`와 최신 `member`를 포함해 수락한 멤버만 즉시 APPROVED로 교체한다.
- 응답 경합: 이벤트 도착 전에 시작된 멤버 조회 요청을 request ID로 무효화해 오래된 PENDING 목록이 최신 상태를 덮지 못하게 했다.
- 초대 거절/멤버 제거: `memberId` 기준으로 OWNER의 멤버 관리 목록에서 즉시 제거한다.
- 접근 철회: 제거 대상 사용자가 해당 프로젝트를 보고 있으면 프로젝트 선택, 카드, 문서, 메시지, 활동과 미확인 상태를 즉시 초기화한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build`.

## 승인 멤버 포함 프로젝트 삭제 503 수정

- 원인: 프로젝트 삭제가 운영 DB의 `ON DELETE CASCADE`에 의존해 기존 `project_members` FK가 cascade가 아니면 승인 멤버 행에서 무결성 오류가 발생했다.
- 삭제 순서: 활동 로그, 메시지, 문서, 카드, 멤버십을 bulk delete한 뒤 프로젝트를 삭제하도록 변경했다.
- 오류 응답: 데이터 무결성 오류를 DB 연결 장애 503과 분리해 409 `DATA_CONFLICT`로 처리한다.
- 상태 신호: 프로젝트 API 오류가 WebSocket 연결 상태를 붉게 만들지 않도록 실시간 신호는 socket 상태와 socket 오류만 사용한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build`.
- 제한: `.\gradlew.bat --no-daemon test`는 기존 Gradle 테스트 런타임의 테스트 클래스 `ClassNotFoundException`으로 실행되지 않았다.

## S3 메시지 이미지 첨부 검증

- 업로드: 백엔드가 권한, 상대, MIME, 크기를 검증하고 S3 Presigned PUT URL을 발급한다.
- 확정: S3 `HeadObject`의 실제 MIME/크기와 작성자별 객체 prefix를 확인한 뒤 이미지 메시지를 저장한다.
- 조회: 대화 조회와 WebSocket 생성 이벤트에 Presigned inline URL을 포함한다.
- 다운로드: 대화 참여자만 attachment Presigned GET URL을 발급받는다.
- 삭제: 메시지 삭제와 프로젝트 삭제 commit 이후 관련 S3 객체를 삭제한다.
- 프론트: 이미지 선택, 업로드 상태, 채팅 미리보기, 원본 파일명, 다운로드 동작을 연결했다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build`.
- 수동 검증 필요: 실제 S3 버킷 CORS/IAM과 운영 DB 첨부 컬럼 SQL 적용 후 업로드/다운로드를 확인해야 한다.

## 좁은 화면 사이드바 탭 접근성 검증

- 원인: 900px 이하 반응형 규칙이 아이콘 레일 전체를 숨겨 확장 사이드바가 열린 상태에서 탭 이동 버튼을 사용할 수 없었다.
- 수정: 900px 이하에서도 아이콘 레일을 유지하고, 760px 이하에서는 레일을 왼쪽에 고정한 2열 그리드로 확장 사이드바와 작업 영역을 배치했다.
- 자동 검증: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.
- 후속 범위: 실제 모바일 디바이스의 터치, 안전 영역, 가상 키보드 대응은 `P4-06 모바일 디바이스 UI 개선`에서 진행한다.

## 개발/배포 환경 분리 검증

- 구현 내용: 프론트엔드는 `VITE_PROJECT_ENVIRONMENT`, 백엔드는 `application.properties`의 `project_environment` 기준으로 DEV/PROD 설정을 분리했다.
- DEV 기준: 로컬 Vite, 로컬 Spring Boot, 로컬 PostgreSQL 기본값을 사용한다.
- PROD 기준: Vercel, Render, Supabase 환경변수를 명시적으로 사용한다.
- 백엔드 profile: `project_environment=DEV`는 `dev`, `project_environment=PROD`는 `prod` Spring profile로 매핑한다. `SPRING_PROFILES_ACTIVE`가 있으면 기존 명시 profile을 우선한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## Redux Toolkit 도입과 DashboardPage 구조 분리 검증

- 구현 내용: Redux Toolkit과 React Redux를 도입하고 `dashboardUi` slice를 추가했다.
- 상태 범위: 선택 프로젝트, 보드 검색/필터/보기, 타임라인/리스트 옵션, 사이드바 접힘과 필터 메뉴 열림 상태를 Redux로 이동했다.
- 구조 분리: `DashboardPage.jsx`의 순수 상수와 계산 helper를 `dashboardUtils.js`로 분리했다.
- 유지 범위: 서버 데이터, 폼 입력, 모달 상태, WebSocket orchestration은 기존 React state와 Dashboard shell에 유지해 동작 변경 범위를 제한했다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: `npm.cmd install @reduxjs/toolkit react-redux` 후 npm audit에서 high severity 3건이 표시됐다. 자동 수정은 의존성 변경 폭이 커 이번 작업에서는 실행하지 않았다. Vite build의 기존 500 kB 초과 chunk 경고는 유지된다.

## DashboardPage 컴포넌트 책임 분리 검증

- 구조 분리: `DashboardPage.jsx`에 남아 있던 사이드바, 상단바, 프로젝트 상세/도움말/삭제 확인 모달 렌더링을 도메인별 컴포넌트로 분리했다.
- 추가 컴포넌트: `components/sidebar/DashboardSidebar.jsx`, `components/layout/DashboardTopbar.jsx`, `components/modals/DashboardSupportModals.jsx`.
- 유지 범위: 프로젝트/태스크/문서/메시지 서버 상태, 폼 상태, WebSocket orchestration은 기존 `DashboardPage.jsx`에 유지해 기능 동작 차이를 만들지 않았다.
- 자동 검증: `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## GitHub 저장소 연결 MVP 검증

- 구현 내용: 프로젝트별 GitHub 저장소 연결 테이블과 API를 추가하고, 형상 관리 탭에서 저장소 URL, Personal token, 브랜치 선택, 파일 트리, 파일 미리보기를 연결했다.
- 권한: 저장소 연결 정보 저장은 OWNER만 가능하고, 파일/브랜치 조회는 프로젝트 조회 권한이 있는 OWNER/EDITOR/VIEWER에게 허용한다.
- 제한: GitHub 실시간 webhook 동기화는 아직 구현하지 않았고, 새로고침 버튼으로 GitHub API를 다시 호출한다. 파일 미리보기는 1MB 이하 지원 확장자 텍스트 파일만 제공한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## GitHub 저장소 연결 UI와 전환 버그 수정 검증

- UI: 저장소 연결 카드를 제거하고 상단의 저장소 연결/수정 버튼으로 여는 modal로 이동했다.
- 버튼: 새로고침과 GitHub 원본 열기는 hover tooltip을 가진 아이콘 버튼으로 변경했다.
- 레이아웃: main 파일 미리보기 영역이 저장소 연결 카드가 사라진 폭을 모두 사용하도록 정리했다.
- 버그 수정: 저장소 URL 변경 시 이전 브랜치 입력을 비워 새 저장소의 기본 브랜치를 사용하게 하고, 트리/파일 상태를 요청 시작 시 초기화해 이전 저장소 상태가 섞이지 않게 했다.
- 백엔드: 저장소 접근 검증은 public 접근을 먼저 시도하고 실패 시 token으로 재시도해 이전 private token이 새 public 저장소 접근을 방해하지 않게 했다.
- 확장자: Python, Go, Rust, Ruby, PHP, C#, C/C++, Kotlin, Swift, shell 등 개발용 텍스트 확장자를 추가했다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 모두 성공했다.

## GitHub API 접근 오류 구체화 검증

- 원인: GitHub API의 401/403 응답을 모두 동일한 권한 오류로 표시해 잘못된 token, API rate limit, private 저장소 권한 부족을 구분하기 어려웠다.
- 수정: 401은 token 유효성 오류, 403 rate limit은 호출 한도 오류, 그 외 403은 저장소 권한 부족 메시지로 분리했다.
- 트리 조회: Contents API를 디렉토리별로 반복 호출하던 방식 대신 Git Trees API `recursive=1`로 파일 트리를 한 번에 가져오도록 변경해 API 호출 수를 줄였다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint` 성공.

## GitHub API 자동 호출 제한 검증

- 원인: 저장소 연결 정보 조회 직후 브랜치 목록과 파일 트리를 자동으로 동시에 호출해 GitHub unauthenticated rate limit에 쉽게 도달했다.
- 수정: 페이지 진입 시에는 저장소 연결 정보만 조회하고, 브랜치/파일 트리는 저장 직후 또는 사용자가 새로고침 버튼을 눌렀을 때만 동기화한다.
- 저장 처리: 저장소 연결 저장 자체와 GitHub 파일 동기화를 분리해 동기화 실패가 저장 성공 상태를 되돌리지 않게 했다.
- UI: 연결된 저장소의 트리가 비어 있을 때 새로고침 버튼으로 동기화하라는 빈 상태 문구를 표시한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 성공.

## GitHub 파일 트리 접힘 동작 검증

- UI: 저장소 연결 탭의 GitHub 파일 트리는 처음 불러왔을 때 모든 디렉토리가 접힌 상태로 시작한다.
- 조작: 디렉토리 확장/축소는 `>` 토글 버튼뿐 아니라 디렉토리 아이콘/이름 영역 클릭으로도 가능하다.
- 문서: `.md` 파일 Preview 기능을 roadmap 후속 구현 항목으로 기록하고, 프로젝트 설정/회원 설정 아이디어를 추가했다.
- 자동 검증: `npm.cmd run lint`, `npm.cmd run build` 성공.

## 설정 화면 확장 검증

- 프로젝트 설정: 프로젝트 정보, 멤버 관리, 협업 정책, 기본 작업 규칙, 외부 리소스, 알림 범위, 위험 작업 카드를 표시한다.
- 계정 설정: 일반/회원정보 외에 로그인/보안, 알림, 데이터 탭을 추가했다.
- 로컬 선호 설정: 화면 밀도, 언어, 개인 알림 수신 항목은 브라우저 localStorage에 저장한다.
- 후속 범위: 실제 DB/API 저장이 필요한 항목은 `prompt/prompt.md` 6번에 남겼다.
- 자동 검증: `npm.cmd run lint`, `npm.cmd run build` 성공.

## 설정 DB/API 연동 검증

- 프로젝트 설정: `PATCH /api/projects/{id}/settings`로 상태, 목표, 일정, 기본 권한, 작업 규칙, 프로젝트 알림 범위를 저장한다.
- 프로젝트 링크: `GET/POST/PUT/DELETE /api/projects/{projectId}/links`로 배포/디자인/문서/기타 링크를 관리한다.
- 회원 설정: `PATCH /api/users/me/profile`, `POST /api/users/me/password`, `GET/PATCH /api/users/me/settings`를 추가했다.
- 프론트: 프로젝트 설정 저장, 링크 추가/삭제, 프로필 저장, 비밀번호 변경, 서버 저장 기반 개인 설정을 연결했다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 성공.

## 프로젝트 설정 컬럼 DDL 호환성 수정 검증

- 원인: 기존 row가 있는 로컬 PostgreSQL에서 Hibernate가 `projects`의 새 boolean 컬럼을 기본값 없이 `not null`로 추가하려고 해 DDL이 실패했다.
- 수정: 프로젝트 설정 boolean 필드를 Entity에서는 nullable `Boolean`으로 두고, 응답에서는 NULL을 `true` 기본값으로 해석한다.
- SQL 보강: 운영/Supabase SQL은 컬럼 추가, NULL 보정, DEFAULT/NOT NULL 설정 순서로 바꿨다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 성공.

## S3 이미지 업로드 시연 제한 검증

- 제한 정책: 포트폴리오 비용 방지를 위해 메시지 이미지 업로드를 사용자 계정당 1회, 3MB 이하, JPEG/PNG/WebP로 제한했다.
- 백엔드: `user_image_upload_usages` 테이블로 완료된 업로드 사용량을 기록하고, 업로드 URL 발급과 이미지 메시지 확정 전 계정별 사용 여부를 검사한다.
- S3 검증: GIF 허용을 제거하고 `AWS_S3_MAX_IMAGE_SIZE_BYTES` 기본값을 `3145728`로 낮췄다.
- 프론트: 이미지 선택 UI에서 GIF를 제외하고, 3MB/type 제한을 네트워크 요청 전에 안내한다.
- 자동 검증: `.\gradlew.bat --no-daemon bootJar`, `npm.cmd run lint`, `npm.cmd run build` 성공.
- 참고: Vite build의 기존 500 kB 초과 chunk 경고는 유지되지만 production build는 완료됐다.

## 개발/배포 환경변수 공개 안전 정리 검증

- 개발용 실제 백엔드 설정 파일 `backend/src/main/resources/application-dev.properties`를 저장소 추적 대상에서 제거하고 `.gitignore`에 추가했다.
- 공개 가능한 로컬 기본 datasource 값은 `application.properties`에 `postgres/postgres` placeholder 기준으로 두고, 개인 로컬 값은 환경변수 또는 ignored `application-dev.properties`로만 관리한다.
- 백엔드 예제 파일은 `application.properties.example`, `application-dev.properties.example`로 제공한다.
- 배포용 값은 프론트는 Vercel의 `VITE_*`, 백엔드는 Render의 `PROJECT_ENVIRONMENT`, DB, JWT, Cookie, AWS 환경변수로 주입하는 기준을 유지한다.
- 자동 검증: `git check-ignore -v --no-index ...`로 개발용 env 파일 ignore 적용 확인, `.\gradlew.bat --no-daemon bootJar` 성공.
