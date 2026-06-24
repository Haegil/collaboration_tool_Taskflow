# UI 디자인 가이드

## 전체 방향

TaskFlow는 업무 관리 도구이므로 장식적인 랜딩 페이지보다 실제 작업 화면을 우선한다. 사용자는 프로젝트 목록과 칸반 보드를 반복적으로 확인하므로, 화면은 조용하고 밀도 있게 구성한다.

## 스타일 원칙

- 깔끔한 SaaS 스타일을 유지한다.
- 카드, 버튼, 입력창은 과하게 둥글게 만들지 않는다.
- 기본 radius는 6px을 기준으로 한다.
- 그림자는 최소화하고 border, background, spacing으로 영역을 구분한다.
- hover 상태는 레이아웃을 움직이지 않는다.
- 텍스트와 컨트롤은 모바일에서도 겹치거나 넘치지 않아야 한다.
- 업무 화면에서는 과한 hero, 장식용 gradient, 큰 일러스트를 사용하지 않는다.

## 색상

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| primary | #3B82F6 | 주요 액션, 활성 상태, 링크 |
| background | #F8FAFC | 앱 전체 배경 |
| surface | #FFFFFF | 사이드바, 카드, 패널 |
| border | #E2E8F0 | 구분선, 입력 border |
| text-main | #0F172A | 주요 텍스트 |
| text-muted | #64748B | 보조 텍스트 |
| success | #10B981 | DONE, 성공 |
| warning | #F59E0B | DOING, 주의 |
| error | #EF4444 | 삭제, 오류 |

라이트 테마와 다크 테마를 모두 지원한다. 테마 전환은 전역 CSS 변수 기반으로 처리하고, 사용자가 선택한 테마는 브라우저 localStorage에 저장한다. Access Token 저장 정책과 혼동하지 않도록 인증 토큰은 계속 메모리 상태와 HttpOnly Cookie만 사용한다.

### 다크 테마 기준

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| primary | #60A5FA | 주요 액션, 활성 상태, 링크 |
| background | #0F172A | 앱 전체 배경 |
| surface | #111827 | 사이드바, 카드, 패널 |
| surface-muted | #1E293B | 보조 배경, 입력 보조 영역 |
| border | #334155 | 구분선, 입력 border |
| text-main | #E5E7EB | 주요 텍스트 |
| text-muted | #94A3B8 | 보조 텍스트 |

## 레이아웃

### 데스크탑

```text
root: flex h-screen bg-background text-main
sidebar: w-64 border-r border-border bg-surface
content: flex flex-1 flex-col overflow-hidden
header: h-16 border-b border-border bg-surface
board: grid grid-cols-3 gap-4 overflow-x-auto p-4
```

### 모바일

```text
root: min-h-screen bg-background
sidebar/project selector: top section
header: compact
board: flex flex-col gap-4 p-4
column: full width
```

## 칸반 컬럼

| 컬럼 | 색상 힌트 | 설명 |
| --- | --- | --- |
| TODO | Gray | 아직 시작하지 않은 업무 |
| DOING | Blue 또는 Warning | 진행 중인 업무 |
| DONE | Success | 완료된 업무 |

컬럼 헤더에는 상태명과 카드 수를 표시한다. 컬럼 내부에 카드가 없으면 카드 추가를 유도하는 빈 상태를 표시한다.

## 카드

```text
background: surface
border: 1px solid border
border-radius: 6px
padding: 12px
box-shadow: none
```

카드에는 제목을 가장 먼저 보여주고, 설명은 2~3줄까지만 노출한다. 수정/삭제 액션은 카드 hover 또는 메뉴 버튼으로 제공한다.

## 버튼

| 종류 | 스타일 |
| --- | --- |
| 주요 버튼 | primary 배경, 흰색 텍스트 |
| 보조 버튼 | surface 배경, border 사용 |
| 위험 버튼 | error 색상 사용, 삭제 확인과 함께 사용 |
| 아이콘 버튼 | 고정 크기 32px 또는 36px |

버튼 텍스트는 짧게 유지한다. 카드 추가처럼 빈번한 작업은 시각적으로 찾기 쉬운 위치에 둔다.

## 입력 필드

- 높이: 36px ~ 40px
- border: 1px solid border
- focus: primary border
- label과 값이 겹치지 않아야 한다.
- 필수 입력 오류는 필드 하단에 짧게 표시한다.

## Drag & Drop

- 드래그 중인 카드는 border 또는 background로만 강조한다.
- 컬럼 drop target은 은은한 배경으로 표시한다.
- 드래그 중 컬럼 크기가 바뀌지 않도록 최소 높이를 유지한다.
- 드롭 실패 시 원래 위치로 되돌린다.

## 상태 화면

| 상태 | 처리 |
| --- | --- |
| Loading | skeleton 또는 작은 spinner |
| Empty | 다음 행동 버튼 제공 |
| Error | 원인 메시지와 재시도 버튼 |
| Offline/WebSocket disconnected | 실시간 연결 상태를 작게 표시 |
| Search/Filter empty | 조건에 맞는 카드가 없음을 표시하고 필터 초기화 동작을 제공 |

## 카드 상세/확인 UI

- 카드 상세는 모달에서 처리해 보드 컬럼 높이가 크게 흔들리지 않게 한다.
- 카드 편집 폼은 같은 모달 안에 표시하고 저장/취소 버튼을 같은 위치에 둔다.
- 삭제 확인은 브라우저 기본 confirm 대신 앱 내부 모달을 사용한다.
- 모달은 제목, 삭제 대상 이름, 영향 설명, 취소/삭제 버튼만 포함해 작게 유지한다.
- 검색 또는 필터 적용 중에는 숨겨진 카드의 position 충돌을 막기 위해 Drag & Drop을 비활성화하고, 그 이유를 보드 상태 영역이나 툴바 주변에 짧게 표시한다.

## 접근성

- 버튼은 명확한 accessible name을 가진다.
- 입력 필드는 label을 가진다.
- 색상만으로 상태를 구분하지 않고 텍스트를 함께 표시한다.
- 키보드 포커스 outline을 제거하지 않는다.
