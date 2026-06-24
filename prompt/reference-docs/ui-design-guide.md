# UI 디자인 가이드

이 문서는 여러 프로젝트에서 일관된 화면 인상을 유지하기 위한 공통 UI 기준이다. 특정 도메인에 묶이지 않고, 개인 블로그, 운영 도구, 대시보드, 관리 화면, 작성 도구 등에 공통으로 적용할 수 있는 절제된 실무형 UI를 목표로 한다.

## 전체 방향

- 장식적인 랜딩 페이지보다 실제 작업 화면을 우선한다.
- 정보 탐색, 반복 작업, 빠른 판단이 쉬운 화면을 만든다.
- 색상은 차분하게 쓰고, 강조 색은 주요 액션과 현재 상태를 구분하는 데 집중한다.
- 카드, 버튼, 입력창은 과하게 둥글지 않게 만든다.
- 그림자는 최소화하고, 구분은 주로 border, background, spacing으로 처리한다.
- 애니메이션은 레이아웃을 흔들지 않는 범위에서만 사용한다.
- 텍스트와 컨트롤은 모바일에서도 겹치거나 넘치지 않아야 한다.

## 기술 기준

- 프론트엔드: React JavaScript + Vite
- 스타일: Tailwind CSS v4 또는 MUI 기반 스타일
- 전환 애니메이션: Motion
- Tailwind 사용 시 `src/index.css`에서 `@import "tailwindcss";`를 사용한다.
- MUI를 사용할 경우 기본 Material 느낌을 그대로 두지 말고, 이 문서의 색상, radius, spacing, density에 맞춘다.
- 아이콘은 프로젝트에 이미 설치된 아이콘 라이브러리를 우선 사용한다.

## 색상

현재 MemoStack 프로젝트의 색상을 기준으로 한다. 다른 프로젝트에 적용할 때도 아래 토큰을 기본값으로 사용하되, 브랜드 요구가 명확하면 primary 계열만 조정한다.

### 라이트 테마

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--primary` | `#5F8D7A` | 주요 액션, 활성 상태, 링크 |
| `--secondary` | `#A7C4A0` | 보조 강조, 부드러운 배경 강조 |
| `--accent` | `#7FA38D` | hover, 보조 포인트 |
| `--background` | `#F4F7F4` | 앱 전체 배경 |
| `--surface` | `#FFFFFF` | 카드, 패널, 입력 영역 |
| `--border` | `#D6E2DA` | 구분선, 카드/입력 border |
| `--text-main` | `#1F2937` | 본문 주요 텍스트 |
| `--text-muted` | `#6B7280` | 보조 텍스트, 설명, 메타 정보 |

### 다크 테마

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--primary` | `#7FB69E` | 주요 액션, 활성 상태, 링크 |
| `--secondary` | `#1F2937` | 보조 surface |
| `--accent` | `#374151` | hover, border 강조 |
| `--background` | `#111827` | 앱 전체 배경 |
| `--surface` | `#1F2937` | 카드, 패널, 입력 영역 |
| `--border` | `#374151` | 구분선, 카드/입력 border |
| `--text-main` | `#F3F4F6` | 본문 주요 텍스트 |
| `--text-muted` | `#9CA3AF` | 보조 텍스트, 설명, 메타 정보 |

### 상태 색상

상태 표현이 필요한 프로젝트에서는 아래 색상을 보조로 사용한다.

| 상태 | 색상 | 용도 |
| --- | --- | --- |
| 성공 | `#10B981` | 완료, 정상, 성공 액션 |
| 경고 | `#F59E0B` | 주의, 대기, 확인 필요 |
| 오류 | `#EF4444` | 실패, 삭제, 위험 액션 |
| 정보 | `#3B82F6` | 안내, 중립적 정보 |

## Tailwind 토큰 예시

```css
@theme {
  --color-brand-primary: var(--primary);
  --color-brand-secondary: var(--secondary);
  --color-brand-accent: var(--accent);
  --color-brand-bg: var(--background);
  --color-brand-surface: var(--surface);
  --color-brand-border: var(--border);
  --color-brand-text: var(--text-main);
  --color-brand-muted: var(--text-muted);
}
```

## 레이아웃

### 기본 앱 레이아웃

일반적인 앱은 상단 네비게이션과 본문 영역을 기준으로 한다.

```txt
root: min-h-screen bg-background text-main
header: sticky top-0 h-16 bg-surface border-b border-border
main: flex-1
footer: border-t border-border bg-surface
```

관리 화면이나 대시보드처럼 메뉴가 많은 경우에는 사이드바 레이아웃을 사용할 수 있다.

```txt
root: flex h-screen w-screen overflow-hidden bg-background text-main
sidebar: w-64 border-r border-border bg-surface
content: flex flex-1 flex-col overflow-hidden
main: flex-1 overflow-y-auto p-4
```

### 본문 폭

- 글 읽기, 작성, 상세 화면: `max-width: 768px ~ 900px`
- 관리/목록/대시보드 화면: `max-width: 1200px` 또는 full width
- 모바일: 좌우 padding `16px`
- 데스크톱: 섹션 간격 `24px ~ 40px`

## Radius와 Shadow

이 UI의 기본 인상은 각지고 절제된 형태다.

- 기본 radius: `6px`
- 작은 배지/태그: `4px`
- 입력창: `6px`
- 카드/패널: `6px`
- 모달: `6px` 또는 `0px`
- 완전한 pill 형태는 꼭 필요한 경우에만 사용한다.
- 기본 카드에는 shadow를 쓰지 않는다.
- hover 카드도 큰 이동이나 강한 shadow 대신 border/background 변화로 처리한다.
- 모달, 팝오버처럼 레이어 차이가 명확해야 하는 경우에만 shadow를 사용한다.

## 타이포그래피

기본 폰트는 Inter 계열을 우선하고, 한국어는 시스템 sans-serif와 자연스럽게 섞이도록 한다.

```css
font-family: 'Inter', 'Outfit', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Malgun Gothic', sans-serif;
```

권장 크기:

| 용도 | 크기 |
| --- | --- |
| 작은 메타 정보 | `12px` |
| 보조 본문 | `13px` |
| 기본 본문 | `14px ~ 16px` |
| 카드 제목 | `18px ~ 24px` |
| 페이지 제목 | `28px ~ 34px` |

운영 화면에서는 더 조밀하게, 블로그/읽기 화면에서는 본문 가독성을 위해 조금 넓게 사용한다.

## 버튼

### 기본 버튼

- radius `6px`
- shadow 없음
- hover 시 배경/색상/border만 변경
- hover로 버튼 크기나 주변 레이아웃이 변하면 안 된다.
- 주요 액션에는 primary 색상을 사용한다.

```txt
border-radius: 6px
padding: 8px 16px
font-size: 14px
font-weight: 600
box-shadow: none
```

### 보조 버튼

- `outlined` 스타일을 기본으로 한다.
- border는 `--border`, 텍스트는 `--text-muted` 또는 `--primary`를 사용한다.
- hover 시 연한 primary tint 배경을 사용할 수 있다.

### 위험 버튼

- 삭제, 초기화, 위험한 변경에는 error 색상을 사용한다.
- 위험 버튼은 화면에 너무 많이 노출하지 않는다.

## 입력 필드

- 기본 높이는 `36px ~ 40px`
- radius `6px`
- border는 light `#D6E2DA`, dark `#374151`
- focus border는 primary
- 날짜 입력처럼 브라우저 기본 UI가 있는 필드는 label이 값 영역과 겹치지 않도록 label shrink를 명시한다.

```txt
height: 36px
border: 1px solid border
background: surface
focus border: primary
```

## 카드와 패널

카드는 반복되는 정보 단위를 묶을 때 사용한다. 페이지 섹션 전체를 카드처럼 과하게 감싸지 않는다.

권장:

```txt
background: surface
border: 1px solid border
border-radius: 6px
box-shadow: none
padding: 16px ~ 24px
```

hover:

```txt
border-color: primary
background-color: surface
```

피해야 할 것:

- 큰 그림자
- 과한 hover 이동
- 카드 안에 또 카드 넣기
- 의미 없는 장식용 gradient

## 태그와 배지

태그, 상태, 카운트는 작은 정보 요소다. 눈에 띄되 본문보다 강하면 안 된다.

```txt
display: inline-flex
border: 1px solid primary or border
border-radius: 4px
font-size: 12px
font-weight: 600
height: 24px ~ 28px
```

상태 배지는 상태 색상을 연한 배경 + 진한 텍스트 + border 조합으로 사용한다.

## Navbar

상단 네비게이션은 화면의 기준점이므로 안정적이어야 한다.

- 높이: `64px ~ 72px`
- 배경: `surface`
- 하단 border 사용
- blur나 강한 투명 효과는 기본으로 쓰지 않는다.
- 검색창이나 주요 액션 위치가 hover 때문에 움직이면 안 된다.
- 아이콘 버튼은 고정 크기를 유지하고, 라벨이 나타나는 인터랙션을 쓰더라도 레이아웃 폭을 미리 확보한다.

## 테이블과 목록

데이터가 많은 화면은 카드보다 테이블이나 조밀한 목록이 적합하다.

```txt
header: bg-surface or subtle background
row border: border
cell padding: 8px ~ 12px
font-size: 12px ~ 14px
hover: subtle background
```

블로그형 목록은 제목과 태그 중심으로 간결하게 보여준다. 본문 전체를 카드 목록에 반복 노출하지 않는다.

## 마크다운 콘텐츠

읽기 화면의 마크다운은 일반 UI보다 조금 더 여유를 둔다.

- 본문 line-height: `1.7 ~ 1.8`
- 코드 블록 radius: `6px`
- 테이블 border 사용
- inline code는 primary tint 배경 사용
- heading은 하단 border를 사용할 수 있다.

## 스크롤바

스크롤바는 얇고 중립적인 slate 계열을 기본으로 한다.

```css
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  background: #CBD5E1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94A3B8;
}
```

## MUI 적용 가이드

MUI를 사용하는 경우에도 최종 화면은 이 문서의 기준에 맞춘다.

권장 매핑:

| 요소 | MUI 사용 방식 |
| --- | --- |
| 페이지 패널 | `Card` 또는 `Paper`, elevation 0, border 적용 |
| 버튼 | `Button`, radius 6, shadow 제거 |
| 입력 | `TextField size="small"`, radius 6, focus primary |
| 선택 | `Select size="small"` |
| 태그 | `Chip size="small"`, radius 4 |
| 모달 | `Dialog`, Paper radius 6 이하 |
| 테이블 | `Table`, cell padding 축소 |

주의:

- MUI 기본 elevation은 제거한다.
- MUI 기본 큰 radius는 줄인다.
- 버튼 hover에서 transform을 사용하지 않는다.
- 프로젝트 색상은 light/dark 토큰과 맞춘다.

## 적용 체크리스트

- 현재 프로젝트의 primary 색상을 라이트/다크 모두 정의했는가?
- surface, background, border, text 색상이 분리되어 있는가?
- 카드와 버튼에 불필요한 shadow가 없는가?
- radius가 대부분 `6px` 이하인가?
- hover가 레이아웃을 흔들지 않는가?
- 모바일에서 버튼, 입력창, 태그, 카드 텍스트가 겹치지 않는가?
- 데이터 목록에 loading, empty, error 상태가 있는가?
- 날짜/검색/select 같은 필터 입력이 label과 값 영역에서 겹치지 않는가?
- 문서형 화면은 가독성을 유지하고, 운영형 화면은 충분히 조밀한가?
