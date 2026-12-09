# Accesscheck — 이 화면은 누구에게나 닿는가

공공 웹 화면의 HTML을 **그대로 붙이면**, 문서 기반·제목 구조·대체 텍스트·표 구성·입력 레이블·
링크 이름·키보드·변화 알림을 견주어 100점으로 판정하는 정적 페이지입니다. 서버가 없고,
붙여넣은 HTML은 어디로도 전송되지 않으며, 스크립트도 실행하지 않습니다.

- 라이브: <https://changgi.github.io/accesscheck/> (영문 `?lang=en`)
- 판정 규칙 버전: 2026-12-09
- 근거: 「한국형 웹 콘텐츠 접근성 지침 2.2」(KWCAG 2.2, KS X OT0003:2022) — 4개 원칙·14개 지침·33개 검사항목.
  그중 **HTML 문자열로 기계적으로 확인되는 것만** 셉니다. 명도 대비 실측, 스크린리더 낭독, 동작 검사는 하지 않습니다.

## 왜 이 도구인가

공공기관 화면은 「지능정보화기본법」과 「장애인차별금지법」에 따라 접근성이 요구되고, 인증 심사에서는
사람이 보조기술로 확인합니다. 그 전에 걸러낼 수 있는 것은 분명합니다 — 대체 텍스트 없는 이미지,
레이블 없는 입력, 이어지지 않는 제목 단계, 본문으로 건너뛸 수 없는 메뉴. 이 도구는 그 목록을
**줄 번호**로 돌려줍니다. 고치는 사람이 파일에서 그 줄을 찾아가면 됩니다.

## 무엇을 판정하는가 (8신호 100점)

| 신호 | 배점 | 세는 것 |
|---|---|---|
| 문서 기반 | 10 | `html[lang]`, 비어 있지 않은 `title`, `viewport` |
| 제목 구조 | 12 | 제목 존재, `h1` 하나, 단계 건너뜀 없음 |
| 대체 텍스트 | 16 | `img[alt]`(장식용 `alt=""` 인정), `svg` 이름 또는 `aria-hidden`, `input[type=image]`·`area` |
| 표 구성 | 12 | `th` 존재, `caption` 또는 이름, `th[scope]` |
| 입력 레이블 | 14 | `label[for]`·`aria-label`·`aria-labelledby`·감싼 `label`, 라디오·체크박스 묶음의 `fieldset`·`legend` |
| 링크·버튼 이름 | 12 | 읽을 이름이 있는지, ‘여기’·‘자세히’ 같은 모호한 이름인지, 빈 버튼인지 |
| 키보드·건너뛰기 | 12 | 양수 `tabindex`, 클릭만 붙은 비대화형 요소, 본문 건너뛰기 링크 |
| 변화·알림 | 12 | `meta refresh`, `marquee`, 새 창 표시 없는 `target="_blank"`, 무음 아닌 자동 재생 |

높은 지적 하나에 2점(최대 16점)을 뺍니다.

## 쓰는 법

1. 화면에서 `Ctrl+U`(또는 마우스 오른쪽 → 페이지 소스 보기)로 원본을 열고 전체를 복사합니다.
2. 이 페이지의 입력 칸에 붙여넣고 **판정하기**를 누릅니다.
3. **막힌 자리**에서 줄 번호를 보고, **할 일**에서 가장 많이 잃은 신호부터 고칩니다.
4. 고친 마크업을 다시 넣어 점수 변화를 남깁니다.

전체 문서가 아니어도 됩니다. 붙여넣은 범위 안에서만 셉니다.

## 검증

- 단위 테스트 19/19 (`node --test tests/accesscheck.test.js`)
- Playwright 화면 실조작 33/33 (`python3 scripts/e2e_check.py`)
- 출시 하네스 12/12 (`python3 harness/check.py --with-e2e --with-audit`)
- 라이브 KO·EN: `design-17` 100.0 A+, `ui-craft` 100.0 A+(core 6/6·ext 9/9·gate 4/4), 1920/390 넘침 0px, 콘솔 오류 0

## 구조

```
index.html              화면(정적, KO)
i18n.js                 KO/EN 사전 + 전환(생성 파일)
assets/app.css          디자인 토큰·레이아웃
assets/app.js           입력·그리기·내보내기
assets/accesscheck.js   HTML 스캐너 + 판정 엔진(순수 함수, 서버 없음)
data/samples.js         표본 마크업 두 벌(KO/EN, 가상 기관)
scripts/                사전·아이콘·OG·E2E·라이브 검증
tests/                  단위 테스트
```

사전은 `scripts/build_dict.py`가 원본이고 `scripts/build_i18n.py`로 `i18n.js`를 만듭니다.
`scripts/check_dict.py`가 화면에 남은 한국어를 잡습니다.

## English

Accesscheck judges a public web page's markup on eight signals — page basis, headings, text
alternatives, tables, form labels, link names, keyboard and change alerts — and points out the
places assistive technology cannot reach, by line. Static page, no server, no request; the HTML
never leaves the browser and no script in it runs. Live: <https://changgi.github.io/accesscheck/?lang=en>

MIT © 2026 송창기
