# 01-self-intro-webpage

순수 HTML, CSS, JavaScript만으로 만든 반응형 자기소개 웹 사이트입니다.
외부 라이브러리 없이 "사용자 이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현했습니다.

- 배포 URL: <https://nnudev.github.io/01-self-intro-webpage/>
- 저장소: <https://github.com/nnudev/01-self-intro-webpage>

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱 화면](screenshots/01_desktop.png) | ![모바일 화면](screenshots/02_mobile.png) | ![다크 모드 화면](screenshots/03_dark.png) |

## 사용 기술

- HTML5 (시맨틱 마크업), CSS3 (변수, Flexbox, Grid, 미디어 쿼리), JavaScript ES6+
- 외부 API: GitHub REST API, EmailJS REST API
- 개발 환경: VS Code + Live Server, 배포: GitHub Pages
- 외부 라이브러리와 프레임워크는 사용하지 않았습니다.

## 주요 기능

- **반응형 레이아웃**: 모바일 퍼스트, 768px(태블릿), 1024px(데스크톱) 브레이크포인트. `index.html`의 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`로 모바일 기기의 실제 화면 폭을 기준으로 렌더링합니다.
- **내비게이션**: 햄버거 메뉴 토글, 부드러운 스크롤, 스크롤 시 배경 변경
- **다크 모드**: 토글 버튼, `localStorage` 저장, 첫 방문 시 시스템 설정(`prefers-color-scheme`) 감지
- **스크롤 애니메이션**: Intersection Observer로 섹션이 보일 때 나타남
- **GitHub 프로젝트 카드**: 내 저장소(포크 제외, 최근 업데이트 순 최대 6개)를 동적으로 렌더링
  - 로딩 / 성공 / 에러(재시도 버튼) / 빈 상태 UI
- **문의 폼**: 필수값, 이메일 형식 검증, 필드별 에러 메시지, EmailJS로 실제 전송
- **접근성**: `aria-*` 속성, `label`-`for` 연결, 이미지 `alt`, `prefers-reduced-motion` 대응
- **프로젝트 필터링**: 저장소의 언어별 버튼으로 카드를 걸러 보기
- **타이핑 효과**: Hero 문구가 한 글자씩 나타남 (움직임 줄이기 설정 시 즉시 표시)

## 기준값 (과제에서 자유 변경 가능한 값)

| 항목 | 값 | 위치 |
|---|---|---|
| 내비게이션 배경 변경 | 스크롤 60px 이상 | `NAV_SCROLL_OFFSET` |
| 스크롤 탑 버튼 표시 | 스크롤 300px 이상 | `SCROLL_TOP_OFFSET` |
| 스크롤 애니메이션 임계값 | `threshold` 0.2 (20% 노출) | `REVEAL_THRESHOLD` |

## "이벤트 → 상태 → 렌더링" 흐름

1. **GitHub API**: 페이지 로드 또는 재시도 클릭 → `state.status` 변경(`loading`/`success`/`error`/`empty`) → `render()`가 `views[status]`를 골라 화면 갱신
2. **다크 모드**: 토글 클릭 → `data-theme` 속성 변경 → CSS 변수가 바뀌어 전체 스타일 전환, 선택값은 `localStorage`에 저장
3. **폼 검증**: 입력/제출 → `formState.errors` 변경 → 에러 메시지 표시/숨김
4. **폼 전송**: 제출 → `formState.status` 변경(`sending`/`success`/`error`) → 버튼과 안내 문구 갱신

## 폴더 구조

```
01-self-intro-webpage/
├── index.html
├── css/style.css
├── js/main.js
├── images/
├── screenshots/
└── README.md
```

## 알아 둘 점

- GitHub API는 인증 없이 시간당 60회로 제한됩니다. 짧은 시간에 반복 새로고침하면 403이 발생하며, 이 경우 에러 UI가 표시됩니다.
- 문의 폼은 EmailJS(무료 플랜, 월 200건)로 전송되며, 제출 내용은 EmailJS와 연결된 메일 서비스를 거칩니다. 공개 키는 브라우저에서 쓰도록 설계된 값이라 코드에 포함되어 있습니다. 스팸 방지를 위해 숨김 입력(허니팟)을 사용했습니다.

## 보너스 과제 현황

- [x] 시스템 다크 모드 감지
- [x] 폼 실제 전송 (EmailJS)
- [x] 프로젝트 언어별 필터링
- [x] Hero 타이핑 효과

## 동작 확인 기록

확인 환경: Chrome 159.0.8154.113, Windows, Live Server와 배포 URL에서 각각 확인 (2026.12.22)

| 기능 | 확인 방법 | 기대 결과 | 결과 | 관련 코드 |
|---|---|---|---|---|
| 햄버거 메뉴 | 폭 767px 이하에서 ☰ 클릭, 다시 클릭 | 메뉴가 열리고(`active`), 다시 닫힘, `aria-expanded` 값이 바뀜 | ✅ | `setMenuOpen` |
| 메뉴 링크 이동 | 모바일에서 메뉴 링크 클릭 | 해당 섹션으로 부드럽게 이동하고 메뉴가 닫힘 | ✅ | CSS `scroll-behavior`, `navLinks.forEach` |
| 네비 배경 변경 | 스크롤 60px 초과 | `nav`에 `scrolled` 클래스가 붙고 배경이 바뀜 | ✅ | `handleScroll` |
| 스크롤 탑 버튼 | 스크롤 300px 초과 후 버튼 클릭 | 버튼이 나타나고, 클릭 시 맨 위로 이동 | ✅ | `handleScroll`, `scrollToTop` |
| 스크롤 애니메이션 | 새로고침 후 아래로 스크롤 | 섹션이 20% 보일 때 `revealed`가 붙으며 나타남 | ✅ | `revealOnScroll` (threshold 0.2) |
| 다크 모드 유지 | 🌙 클릭 후 새로고침 | 선택한 테마가 유지됨 | ✅ | `applyTheme`, `localStorage` |
| 폼 검증 | 빈 폼 / 잘못된 이메일로 제출 | 필드별 에러 문구, 첫 오류 필드에 포커스 | ✅ | `handleFormSubmit` |
| GitHub 상태 UI | 정상 / 없는 사용자명 / 오프라인 | 카드 · 404 메시지 · 에러와 재시도 버튼 | ✅ | `loadRepos`, `views` |
| 프로젝트 필터링 | 언어 버튼 클릭 | 해당 언어 카드만 남고 버튼이 강조됨 | ✅ | `getVisibleRepos`, `renderFilters` |
| 타이핑 효과 | 새로고침 | Hero 문구가 한 글자씩 나타남 | ✅ | `startTyping` |
| 폼 전송 | 정상 입력으로 제출 | 성공 문구가 뜨고 메일이 도착함 | ✅ | `sendForm` (EmailJS) |

### 콘솔 확인 로그

**스크롤 기준값 (60px / 300px)**
```text
(index)  scrollY  navScrolled  scrollTopVisible
0        0        false        false
1        100      true         false
2        400      true         true
```

**햄버거 토글**
```text
열림 true "true"
닫힘 false "false"
```

**상단 이동 버튼 (600px에서 클릭)**
```text
상단 이동 후 scrollY = 0
```

**스크롤 애니메이션 (새로고침 직후 → 끝까지 스크롤한 뒤)**
```text
[스크롤 전]
(index)  section   revealed
0        'about'     false
1        'skills'    false
2        'projects'  false
3        'contact'   false

[스크롤 후]
(index)  section   revealed
0        'about'     true
1        'skills'    true
2        'projects'  true
3        'contact'   true
```

## 설계 메모
- **시맨틱 태그**: `header`/`nav`/`main`/`section`/`footer`로 각각 기능에 따라 구분하였습니다. 사이트 전체의 머리글과 이동 수단은 `header`/`nav`, 주제별 내용은 `section`, 독립적으로 읽히는 카드는 `article`, 마무리 정보는 `footer`로 나눴습니다. 이렇게 하면 스크린 리더와 검색 엔진이 문서의 역할을 구분해서 이해할 수 있습니다. `article`은 이번 코드 구현에는 사용하지 않았습니다.
- **Flexbox vs Grid**: 한 방향 나열(내비게이션, 스킬 아이콘)은 Flexbox, 행과 열이 있는 격자(프로젝트 카드, `auto-fit`/`minmax`)는 Grid를 사용했습니다.
- **DOM과 이벤트**: `querySelector`로 요소를 선택하고 `addEventListener`로 연결합니다. 동적으로 다시 그려지는 재시도 버튼은 부모에 이벤트 위임을 사용했습니다.
- **비동기 처리**: `fetch`와 `async/await`, `try/catch`로 로딩/성공/실패를 상태로 관리합니다.

### 파일 역할
| 파일 | 책임 |
|---|---|
| `index.html` | 문서 구조(시맨틱 마크업), 테마 깜빡임 방지용 초기 스크립트 |
| `css/style.css` | 변수 기반 테마(`:root`, `[data-theme="dark"]`), 반응형 레이아웃, 전환 효과 |
| `js/main.js` | 이벤트 연결, 상태 관리(`setState`), 화면 렌더링(`render`), API 호출 |

### 섹션별 시맨틱 태그
| 영역 | 태그 | 이유 |
|---|---|---|
| 상단 | `header` > `nav` | 사이트 머리글과 주 내비게이션 |
| 본문 | `main` > `section#hero/#about/#skills/#projects/#contact` | 주제별 구획, 앵커 링크 대상 |
| 프로젝트 카드 | `article` | 독립적으로 의미가 있는 콘텐츠 단위 |
| 메뉴 | `ul` > `li` > `a` | 이동 링크 목록 |
| 문의 폼 | `form`, `label[for]`, `input` | 라벨과 입력창을 연결해 접근성 확보 |
| 하단 | `footer` | 저작권과 소셜 링크 |

### 테마 우선순위
저장된 사용자 선택(`localStorage`)이 있으면 그것을, 없으면 시스템 설정(`prefers-color-scheme`)을 따르고, 시스템이 다크가 아니면 라이트 모드입니다.

### 폼 검증 시점
제출을 한 번 시도하기 전에는 조용하고, 시도한 뒤에는 입력할 때마다(`input` 이벤트) 해당 필드만 즉시 다시 검증합니다. 검증이 실패하면 첫 오류 필드로 포커스를 옮깁니다.

### 상태 전환 (GitHub 프로젝트)
```mermaid
stateDiagram-v2
  [*] --> loading
  loading --> success: 저장소 1개 이상
  loading --> empty: 저장소 0개
  loading --> error: 요청 실패
  error --> loading: 다시 시도 클릭
  success --> success: 언어 필터 클릭
```
`setState`가 상태를 바꾸고 곧바로 `render()`를 호출하며, `views[status]`가 상태에 맞는 HTML을 돌려줍니다.

### 오류 처리 기준
| 응답 | 사용자 메시지 |
|---|---|
| 403 | 요청 한도 초과 (인증 없는 호출은 시간당 60회) |
| 404 | GitHub 사용자를 찾을 수 없음 |
| 429 | 요청이 너무 많음 |
| 5xx | 서버 문제 |
| 그 외 / 네트워크 단절 | 프로젝트를 불러올 수 없음 (기본 메시지) |

### 선택 이유
- **`onclick` 대신 `addEventListener`**: 구조(HTML)와 동작(JS)을 분리하고, 이벤트를 한 곳에서 관리하며, 다시 그려지는 요소에도 이벤트 위임으로 대응하기 위해서입니다.
- **모바일 퍼스트**: 가장 단순한 모바일 레이아웃을 기본으로 두고 큰 화면에서만 `min-width` 규칙을 덧붙이므로, 규칙을 덮어쓰는 일이 줄고 작은 기기에서도 가볍습니다.
- **뷰포트 메타 태그**가 없으면 모바일 브라우저가 데스크톱 폭(약 980px)으로 그린 뒤 축소해서 보여 주기 때문에, 이 태그가 모바일 대응의 전제입니다.
