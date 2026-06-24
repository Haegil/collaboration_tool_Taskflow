# 1. 깃허브 연동, 컴포넌트 분리

이제부터 깃허브 연동 작업을 시작합니다.
이는 '저장소 연결'탭에서 이루어질 것이며, 해당 탭에서의 확장된 sidebar는 저장소에 있는 파일들에 대한 트리를 보여줍니다.
저장소 연결탭에서 보여주는 파일들은 가능한 실시간으로 깃허브와 연동이 되어야합니다.
만약, 실시간 연동이 어렵다면 버튼을 두어 API로 호출하게 합니다.
연동을 위한 준비 작업으로 우선, 백엔드 프로젝트를 완성합니다.
필요한 테이블 등을 만듭니다. 현재 OAuth가 없이 연동을 할 예정입니다. 추후 OAuth를 이용한 깃허브 로그인이 생길 예정이니,
연관된 것이 있으면 이번 단계에서 미리 준비해둡니다.
main 컨텐츠에는 상단에 브랜치를 고를 수 있게끔 모달창이 나오는 버튼을 둡니다.
또, 기본적으로 main 컨텐츠에서 저장소에 있는 파일들을 사용자에게 출력할 수 있어야합니다. 여러가지 형식자가 있지만, 우선 MVP 단계이니
.js, .jsx, .tsx, .md, .css, .html, .json, .gradle, .java, .properties 등 기본적인 개발용 형식자 파일을 읽어 출력할 수 있어야
합니다.
private 저장소에 접근하기 위해 사용할 방법은 Github Personal token(classic)입니다. 이는 최소 레포지토리에 대한 접근 권한이 있는
토큰이어야 합니다.

제안대로 OAuth2.0을 이용한 로그인은 다음에 하기 위해 로드맵에 기록을 남깁니다.

위 작업이 모두 끝나면 프론트엔드쪽에서 DashboardPage.jsx를 다시 한번 컴포넌트 분리에 대해 시도합니다.
현재 3천 줄이 넘던 해당 컴포넌트가 2천 5백 줄로 줄어들긴 했지만, 더 분리해야합니다.
가능한 한 줄이면서 책임을 분리하고 깔끔하게 디렉토리에 정리가 되게 합니다.
만약, 화면 자체가 너무 복잡한 업무 화면일 경우나 기능적으로 분리하지 않는게 좋다고 판단이 되면 굳이 분리하지 않아도 됩니다.
이번 컴포넌트 분리 작업은 어디까지나 한 컴포넌트에 쓸모없거나 자리에 맞지 않는 책임이 있는 것을 피하기 위함입니다.

# 2. UI 수정 요청

저장소 연결 탭에 있는 'GitHub repository' 카드를 제거합니다.
대신에 해당 카드는 모달창으로 대신합니다.
모달창을 렌더하는 버튼은 현재 브랜치 선택 버튼 오른쪽에 위치합니다.
'새로고침' 버튼은 hover 시 해당 글자가 나오게 하고 아이콘만 남겨둡니다. 'GitHub' 버튼도 동일합니다.
연동한 파일들의 내용을 볼 때 위에서 제거된 카드부분 좌우 넓이를 사용합니다.

현재, 몇몇 저장소에는 'GitHub 저장소 접근 권한을 확인해주세요.' 라고 오류 문구가 나올 때가 있습니다.
이 오류 문구는 확장된 sidebar 쪽에 있는 것을 제거합니다.
위 오류 문구가 발생하면 클라이언트 콘솔에는 400 에러가 발생합니다.
이는 한 저장소를 연결한 이후, 다른 저장소를 연결하려고 '연결 수정' 버튼을 눌렀을 때 발생합니다.
구체적으로는 '연결 수정' 이후, 파일 트리에 일회성으로 문서들이 출력됩니다.
동시에 오류 문구도 출력됩니다. 또한, 파일 트리에 있는 파일을 클릭해도 아무런 변화가 없습니다.
이후 페이지 리프레시를 하면 파일 트리에도 아무 것도 없으며 오류 문구만 출력됩니다.

위 디버그 작업이 끝나면 .py와 같은 여러가지 형식자도 읽을 수 있게 만듭니다.
js, java, python 등 여러 언어의 파일을 읽을 수 있게 합니다.

# 3. GitHub 연결 버그 수정 요청

"GitHub API 호출 한도를 초과했습니다. 잠시 후 다시 시도하거나 Personal access token을 입력해주세요.",
"GET http://localhost:8080/api/projects/1/repository/tree?branch=main 400 (Bad Request)
dispatchXhrRequest @ axios.js?v=77029164:1968
xhr @ axios.js?v=77029164:1829
dispatchRequest @ axios.js?v=77029164:2618
Promise.then
_request @ axios.js?v=77029164:2855
request @ axios.js?v=77029164:2739
Axios.<computed> @ axios.js?v=77029164:2891
wrap @ axios.js?v=77029164:8
(익명) @ githubApi.js:21
$RefreshSig$ @ DashboardPage.jsx:706
await in $RefreshSig$
$RefreshSig$ @ DashboardPage.jsx:828
react_stack_bottom_frame @ react-dom_client.js?v=77029164:18567
runWithFiberInDEV @ react-dom_client.js?v=77029164:997
commitHookEffectListMount @ react-dom_client.js?v=77029164:9411
commitHookPassiveMountEffects @ react-dom_client.js?v=77029164:9465
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11040
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11055
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11066
flushPassiveEffects @ react-dom_client.js?v=77029164:13150
flushPendingEffects @ react-dom_client.js?v=77029164:13088
flushSpawnedWork @ react-dom_client.js?v=77029164:13062
commitRoot @ react-dom_client.js?v=77029164:12804
commitRootWhenReady @ react-dom_client.js?v=77029164:12016
performWorkOnRoot @ react-dom_client.js?v=77029164:11950
performSyncWorkOnRoot @ react-dom_client.js?v=77029164:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=77029164:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=77029164:13437
(익명) @ react-dom_client.js?v=77029164:13531
<DashboardPage>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=77029164:247
(익명) @ router.jsx:24
githubApi.js:16 GET http://localhost:8080/api/projects/1/repository/branches 400 (Bad Request)
dispatchXhrRequest @ axios.js?v=77029164:1968
xhr @ axios.js?v=77029164:1829
dispatchRequest @ axios.js?v=77029164:2618
Promise.then
_request @ axios.js?v=77029164:2855
request @ axios.js?v=77029164:2739
Axios.<computed> @ axios.js?v=77029164:2891
wrap @ axios.js?v=77029164:8
(익명) @ githubApi.js:16
$RefreshSig$ @ DashboardPage.jsx:705
await in $RefreshSig$
$RefreshSig$ @ DashboardPage.jsx:828
react_stack_bottom_frame @ react-dom_client.js?v=77029164:18567
runWithFiberInDEV @ react-dom_client.js?v=77029164:997
commitHookEffectListMount @ react-dom_client.js?v=77029164:9411
commitHookPassiveMountEffects @ react-dom_client.js?v=77029164:9465
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11040
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11055
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11033
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11201
recursivelyTraversePassiveMountEffects @ react-dom_client.js?v=77029164:11010
commitPassiveMountOnFiber @ react-dom_client.js?v=77029164:11066
flushPassiveEffects @ react-dom_client.js?v=77029164:13150
flushPendingEffects @ react-dom_client.js?v=77029164:13088
flushSpawnedWork @ react-dom_client.js?v=77029164:13062
commitRoot @ react-dom_client.js?v=77029164:12804
commitRootWhenReady @ react-dom_client.js?v=77029164:12016
performWorkOnRoot @ react-dom_client.js?v=77029164:11950
performSyncWorkOnRoot @ react-dom_client.js?v=77029164:13517
flushSyncWorkAcrossRoots_impl @ react-dom_client.js?v=77029164:13414
processRootScheduleInMicrotask @ react-dom_client.js?v=77029164:13437
(익명) @ react-dom_client.js?v=77029164:13531
<DashboardPage>
exports.jsxDEV @ react_jsx-dev-runtime.js?v=77029164:247
(익명) @ router.jsx:24"

위와 같은 오류가 발생합니다.
이를 수정하세요.

# 4. UI 수정 요청

저장소 연결 탭의 파일 트리는 기본적으로 불러와졌을 때, 펼쳐져 있지 않고 접혀져 있어야 합니다.
디렉토리 확장/축소 기능은 '>' 버튼만이 아닌 해당 디렉토리 어디를 클릭해도 가능해야합니다.

로드맵에 .md 파일을 읽을 때, 'Preview' 기능을 구현한다고 기록합니다.

'프로젝트 설정' 탭과 회원 메뉴에 있는 '설정'에 대한 추가적인 아이디어를 제공합니다.
이는 아래에 공간에 추가합니다.

추가 아이디어:

```markdown
## 프로젝트 설정 탭 아이디어

| 아이디어 | 목적 |
| --- | --- |
| 프로젝트 기본 정보 고도화 | 프로젝트 이름/설명 외에 상태, 목표, 시작일/마감일을 관리해 overview와 리포트에 연결합니다. |
| 협업 정책 설정 | 초대 가능 권한, 기본 초대 역할, 일회성 비밀번호 만료 시간, 재초대 정책을 OWNER가 조정합니다. |
| 기본 작업 규칙 | 새 카드 기본 상태, 마감일 경고 기준, DONE 이동 시 완료일 자동 입력 여부 같은 프로젝트별 규칙을 설정합니다. |
| 외부 리소스 연결 | GitHub 저장소, 배포 URL, 디자인 링크, 문서 링크를 한 곳에서 연결하고 형상 관리 탭과 공유합니다. |
| 알림 범위 | 카드 변경, 문서 변경, 메시지, 댓글, 멘션 중 프로젝트 단위로 알림을 받을 항목을 설정합니다. |
| 데이터 관리 | 프로젝트 내보내기, 보관, 삭제 전 영향 범위 확인과 복구 안내를 제공합니다. |

## 회원 메뉴 설정 아이디어

| 아이디어 | 목적 |
| --- | --- |
| 프로필 수정 | 닉네임, 표시 이름, 아바타를 수정하고 협업 화면의 사용자 표시와 연결합니다. |
| 로그인/보안 | 비밀번호 변경, 소셜 계정 연결, 활성 세션 목록, Refresh Token 전체 만료를 제공합니다. |
| 알림 설정 | 프로젝트 초대, 메시지, 멘션, 문서 변경 등 개인별 알림 수신 방식을 설정합니다. |
| 화면 환경 | 테마, 언어, 밀도, 접근성 옵션을 사용자 단위로 저장합니다. |
| GitHub 계정 연결 | 저장소 Personal token 입력 반복을 줄이기 위해 계정 단위 GitHub OAuth 또는 token vault 연동을 검토합니다. |
| 계정 데이터 관리 | 내 프로젝트/참여 프로젝트 목록, 데이터 내보내기, 회원 탈퇴와 소유 프로젝트 처리 정책을 제공합니다. |
```

# 5. 추가 기능 구현 요청

위 4번에 적혀있는 추가 아이디어에 대한 구현을 실행합니다.

# 6. 추가 설정 기능 후속 구현 요청

5번에서는 토큰과 범위를 고려해 프론트엔드 설정 화면 확장과 브라우저 로컬 저장 기반 선호 설정까지만 구현했습니다.
아래 항목은 실제 DB/API 연동이 필요한 후속 작업입니다.

## 프로젝트 설정 후속 작업

- 프로젝트 기본 정보에 상태, 목표, 시작일, 마감일 필드를 추가합니다.
- 위 필드를 저장하기 위한 `projects` 테이블 컬럼과 Project API request/response를 확장합니다.
- 프로젝트별 협업 정책 테이블 또는 컬럼을 추가합니다.
    - 초대 가능 권한
    - 기본 초대 역할
    - 초대 비밀번호 만료 시간
    - 재초대 정책
- 프로젝트별 기본 작업 규칙을 저장합니다.
    - 새 카드 기본 상태
    - 마감일 경고 기준
    - DONE 이동 시 완료일 자동 입력 여부
- 배포 URL, 디자인 링크, 문서 링크를 관리하는 project links CRUD를 구현합니다.
- 프로젝트 단위 알림 범위를 서버에 저장하고 통합 Bell 알림과 연결합니다.
- 프로젝트 export, archive, delete impact preview API를 구현합니다.

## 회원 설정 후속 작업

- 닉네임, 표시 이름, 아바타 수정 API와 UI 저장 동작을 구현합니다.
- 비밀번호 변경 API를 구현합니다.
    - 현재 비밀번호 검증
    - 새 비밀번호 validation
    - 변경 후 refresh token rotation 또는 전체 세션 만료 정책
- 활성 세션 목록과 전체 로그아웃 API를 구현합니다.
- 개인별 알림 설정을 DB에 저장하고 WebSocket/Bell 알림 생성 조건에 반영합니다.
- 화면 밀도, 언어, 접근성 옵션을 서버에 저장해 다른 브라우저에서도 유지되게 합니다.
- GitHub OAuth 기반 계정 연결 또는 안전한 token vault 방식을 설계합니다.
- 계정 데이터 export API와 회원 탈퇴 API를 구현합니다.
    - 소유 프로젝트 유지/삭제/양도 정책 필요
    - 탈퇴 전 재인증 필요
    - S3 첨부 파일과 GitHub 연결 정보 정리 필요

## 검증 기준

- 백엔드 변경 후 `.\gradlew.bat --no-daemon bootJar`를 실행합니다.
- 프론트엔드 변경 후 `npm.cmd run lint`, `npm.cmd run build`를 실행합니다.
- DB 컬럼이나 테이블이 추가되면 `docs/db-design.md`, `docs/deployment.md`에 Supabase SQL을 기록합니다.
- API가 추가되면 `docs/api-spec.md`를 갱신합니다.
- 설정 화면 구조가 바뀌면 `docs/screen-design.md`를 갱신합니다.

# 7. AWS S3 이미지 업로드 제한 기능 구현

현재 이 프로젝트가 배포되면 불특정 다수가 이 서비스를 이용해서 AWS S3를 이용한 이미지 업로드를 사용할 수 있습니다.
이는, 포트폴리오용인 해당 프로젝트에 요금이 청구될 수 있는 잠재적 위험이 있습니다.
이를 해결하기 위해, 시연용으로 이미지의 크기, 횟수와 같은 사항에 제약을 둡니다.
한 계정당 한번으로 제약합니다. 이미지 크기는 최대 3MB까지입니다.
허용되는 타입은 image/jpeg, image/png, image/webp입니다.

위의 작업은 바로 진행하지 말고 아래의 마크다운 형식의 박스에 그 내용을 정리해서 넣습니다.
조회비용, 저장기간, API 업로드 제한, bucket policy, IAM 권한 정책 변경, private 버킷 등 여러 의견을 제시합니다.

```markdown
## AWS S3 이미지 업로드 제한 정책 제안

### 기본 제한안

| 항목 | 제안 |
| --- | --- |
| 계정별 업로드 횟수 | 포트폴리오 시연 목적이므로 사용자 계정당 이미지 업로드 1회만 허용합니다. |
| 이미지 최대 크기 | 3MB 이하만 허용합니다. |
| 허용 MIME 타입 | `image/jpeg`, `image/png`, `image/webp`만 허용합니다. |
| 업로드 대상 | 프로젝트 1:1 메시지 이미지 첨부에만 허용합니다. |
| 저장 방식 | S3 객체는 private bucket에 저장하고 Presigned URL로만 업로드/조회합니다. |

### API 업로드 제한

- 업로드 URL 발급 API에서 사용자별 업로드 이력을 먼저 확인합니다.
- 이미 이미지 업로드를 1회 완료한 사용자는 Presigned PUT URL을 발급하지 않습니다.
- 업로드 URL 발급 전 `contentType`, `fileName`, `size`를 검증합니다.
- 업로드 완료 API에서 S3 `HeadObject`로 실제 `Content-Type`, `Content-Length`, 객체 key prefix를 다시 검증합니다.
- 프론트엔드 제한만으로는 우회 가능하므로 백엔드 검증을 기준으로 삼습니다.
- 실패한 업로드 URL 발급은 횟수로 계산하지 않고, 업로드 완료 후 DB에 메시지가 저장된 시점 또는 객체 검증이 끝난 시점에 사용 처리합니다.

### DB 설계 의견

- 단순 구현은 `users` 테이블에 `image_upload_count` 또는 `image_upload_used` 컬럼을 추가합니다.
- 감사와 운영 확인을 고려하면 별도 `user_upload_limits` 또는 `image_upload_usages` 테이블을 둡니다.
- 추천 구조:
    - `user_id`
    - `uploaded_count`
    - `last_uploaded_at`
    - `last_object_key`
    - `created_at`
    - `updated_at`
- 포트폴리오 시연용이면 `uploaded_count >= 1`일 때 추가 업로드를 차단합니다.

### 조회 비용 제한

- 이미지 조회도 Presigned GET URL을 사용하되 만료 시간을 짧게 유지합니다.
- 같은 메시지를 렌더링할 때마다 새 Presigned URL을 과도하게 만들지 않도록 메시지 조회 응답에서 필요한 경우에만 URL을 발급합니다.
- 이미지 원본 다운로드 버튼을 별도로 두고, 목록/채팅에는 inline preview 용도만 제공합니다.
- 가능하면 작은 썸네일을 별도 생성하는 구조가 이상적이지만, 현재 MVP에서는 추가 Lambda/이미지 처리 비용이 생기므로 보류합니다.

### 저장 기간 제한

- 포트폴리오 운영 비용을 줄이기 위해 이미지 객체에 저장 기간을 둡니다.
- 추천 정책:
    - 기본 저장 기간 7일 또는 30일
    - S3 Lifecycle rule로 특정 prefix의 객체 자동 만료
    - DB 메시지에는 만료 가능성을 안내할 수 있는 `attachment_expires_at` 컬럼을 둘 수 있음
- 메시지 삭제 또는 프로젝트 삭제 시 기존처럼 관련 S3 객체를 즉시 삭제합니다.

### Bucket Policy

- bucket은 public access block을 유지합니다.
- 객체 public read를 허용하지 않습니다.
- 업로드와 조회는 백엔드가 발급한 Presigned URL로만 처리합니다.
- bucket policy는 특정 IAM principal만 `GetObject`, `PutObject`, `DeleteObject`, `HeadObject`를 수행할 수 있게 제한합니다.
- 가능하면 객체 key prefix를 `projects/{projectId}/messages/{messageId or uploadId}/...` 형태로 강제합니다.

### IAM 권한 정책

- Render 백엔드용 IAM 사용자는 필요한 최소 권한만 가집니다.
- 허용 권한:
    - `s3:PutObject`
    - `s3:GetObject`
    - `s3:DeleteObject`
    - `s3:HeadObject`
- 허용 리소스는 전체 bucket이 아니라 메시지 이미지 prefix로 제한합니다.
- 예시:
    - `arn:aws:s3:::bucket-name/projects/*`
- `s3:ListBucket`은 가능하면 부여하지 않습니다. 필요하다면 prefix 조건으로 제한합니다.

### Private Bucket 유지

- private bucket 유지가 필수입니다.
- Vercel 프론트엔드에는 AWS Access Key를 절대 두지 않습니다.
- 프론트엔드는 백엔드 API로 Presigned URL만 받아 사용합니다.
- Presigned PUT URL 만료 시간은 3~5분 정도로 짧게 둡니다.
- Presigned GET URL 만료 시간도 5~10분 정도로 제한합니다.

### Abuse 방지 추가 의견

- 사용자별 1회 제한 외에 IP 기준 rate limit도 고려합니다.
- 같은 사용자가 여러 계정을 만들어 업로드하는 문제는 완전히 막기 어렵지만, 포트폴리오 시연 목적이면 가입/로그인 흐름과 계정별 제한으로 충분히 비용 위험을 낮출 수 있습니다.
- 업로드 요청 실패가 반복되는 경우 일정 시간 차단하는 간단한 in-memory 또는 DB 기반 throttling을 둘 수 있습니다.
- Render 무료/저비용 환경에서는 서버 메모리 기반 rate limit이 재시작 시 초기화되므로, 비용 방지가 목적이면 DB 기준 제한이 더 안전합니다.

### 추천 구현 순서

1. 백엔드 설정값을 10MB에서 3MB로 낮춥니다.
2. 허용 MIME 타입에서 `image/gif`를 제거하고 `image/jpeg`, `image/png`, `image/webp`만 허용합니다.
3. 사용자별 이미지 업로드 사용량 테이블을 추가합니다.
4. Presigned PUT URL 발급 전에 사용자 업로드 가능 여부를 확인합니다.
5. 업로드 완료 검증 후 사용량을 1 증가시키거나 사용 완료로 표시합니다.
6. 프론트엔드 이미지 선택 UI에서 3MB/type 제한 안내와 차단 메시지를 표시합니다.
7. S3 Lifecycle rule로 메시지 이미지 prefix에 자동 삭제 기간을 설정합니다.
8. IAM 권한과 bucket policy가 private bucket + 최소 권한인지 재확인합니다.
```

# 8. 버그 수정 요청

prompt/log.txt를 읽고 수정합니다.