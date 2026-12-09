#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Accesscheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Accesscheck — can everyone reach this page",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Can everyone reach this page",
        "og:description": "Paste a public web page's HTML and Accesscheck judges page basis, heading structure, text alternatives, tables, form labels, link names, keyboard and change alerts — with the places assistive technology cannot reach pointed out by line. The HTML is never sent.",
        "twitter:title": "Accesscheck — can everyone reach this page",
        "twitter:description": "An image without alt, an input without a label, a menu without a skip link — by line. In the browser only.",
        "description": "Judge a public web page's markup on page basis, heading structure, text alternatives, tables, form labels, link names, keyboard and change alerts, and see the places assistive technology cannot reach, by line. The HTML never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Accesscheck 홈": "Accesscheck home",
    "공공 웹 접근성 판정": "Web accessibility check",
    "주요 섹션": "Main sections",
    "마크업": "Markup",
    "판정": "Verdict",
    "막힌 자리": "Blocked",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "마크업 넣기로 바로 가기": "Skip to the markup",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 화면은": "Can everyone",
    "누구에게나 닿는가": "reach this page",
    "공공 웹 화면의 HTML을 그대로 넣으면 여덟 신호 — 문서 기반, 제목 구조, 대체 텍스트, 표 구성, 입력 레이블, 링크·버튼 이름, 키보드와 건너뛰기, 변화 알림 — 를 견주어 보조기술로 닿지 않는 자리를 줄 번호로 짚습니다. 화면을 보는 사람과 스크린리더로 듣는 사람이 같은 것을 얻으려면, 이미지에는 이름이, 입력에는 레이블이, 반복 메뉴에는 건너뛰기가 있어야 합니다. HTML은 저장되지도 전송되지도 않습니다.": "Paste a public web page's HTML as it is: eight signals — page basis, heading structure, text alternatives, table structure, form labels, link and button names, keyboard and skip links, change alerts — are compared, and the places assistive technology cannot reach are pointed out by line. For someone looking at the page and someone listening to it to get the same thing, images need names, inputs need labels, and a repeated menu needs a way past it. The HTML is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 마크업 넣기": "Try my own markup",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "KWCAG 검사항목": "KWCAG checks",
    "원칙": "principles",
    "전송": "sent",
    "표본 · 한빛기록원 누리집 마크업": "Sample · Hanbit Records Centre, page markup",
    "43요소 · 지적 8건": "43 elements · 8 findings",
    "지적 8건": "8 findings",
    "문서 기반": "Page basis",
    "제목 구조": "Headings",
    "대체 텍스트": "Text alternatives",
    "키보드": "Keyboard",
    "요소": "Element",
    "지적": "Issue",
    "html · 2줄": "html · line 2",
    "언어 없음": "no language",
    "img · 11줄": "img · line 11",
    "대체 텍스트 없음": "no text alternative",
    "select · 27줄": "select · line 27",
    "레이블 없음": "no label",
    "높은 지적": "high findings",
    "통과율": "pass rate",
    "검사 요소": "elements checked",
    # ── 01 마크업 ────────────────────────────────────────────────
    "01 — 마크업": "01 — Markup",
    "화면의 HTML을 그대로 넣으세요": "Paste the page's HTML as it is",
    "브라우저에서 화면 원본을 열고(Ctrl+U 또는 마우스 오른쪽 → 페이지 소스 보기) 전체를 복사해 붙여넣으면 됩니다. 서버가 그리는 화면이라면 결과 HTML을 저장해 넣으세요. 판정은 붙여넣은 문자열만 읽고, 그 화면을 실행하지는 않습니다 — 스크립트는 돌지 않습니다.": "Open the page source in a browser (Ctrl+U, or right-click → View page source), copy it all and paste it here. If the page is rendered on a server, save the resulting HTML and paste that. The check reads the string only and does not run the page — no script executes.",
    "공공 웹 화면 마크업": "Public web page markup",
    "HTML 파일 고르기": "Choose an HTML file",
    "표본 — 흔한 결함이 있는 화면": "Sample — a page with common defects",
    "표본 — 갖춘 화면": "Sample — a page that holds up",
    "판정하기": "Judge",
    "비우기": "Clear",
    "표본은 한빛기록원(가상) 누리집의 마크업입니다. 전체 문서가 아니어도 됩니다 — 붙여넣은 범위 안에서만 셉니다. 표본에는 이미지 대체 텍스트·레이블·건너뛰기 같은 흔한 결함이 일부러 들어 있습니다.": "The sample is the markup of a fictional Hanbit Records Centre page. A whole document is not required — only what you paste is counted. The sample deliberately contains common defects: missing image alternatives, missing labels, no skip link.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 마크업은 보조기술로 닿는가": "Can assistive technology reach this page",
    "신호별 점수는 요소마다의 충족 비율을 합한 값입니다. 여기에 높은 지적 하나에 2점씩(최대 16점) 감점을 적용합니다 — 대체 텍스트 없는 이미지 하나, 레이블 없는 입력 하나가 그 화면 전체의 신뢰를 깎기 때문입니다. 기계적으로 확인되지 않는 항목(명도 대비 실측·스크린리더 동작)은 점수에 넣지 않습니다.": "Each signal score sums the pass rate across elements. A deduction of 2 points per high finding (up to 16) is then applied — one image without a text alternative or one input without a label undermines trust in the whole page. Items a machine cannot confirm (measured contrast, screen reader behaviour) are not scored.",
    "접근성 점수": "Accessibility score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 막힌 자리 ─────────────────────────────────────────────
    "03 — 막힌 자리": "03 — Blocked",
    "어느 요소에서, 몇 번째 줄에서 막히는가": "Which element, and which line, blocks the way",
    "막대 하나가 요소 종류 하나이고, 길이는 그 종류에 붙은 지적 수입니다. 표는 지적이 붙은 요소를 줄 번호 순서로 늘어놓습니다 — 고칠 때는 위에서부터 내려가며 그 줄을 찾으면 됩니다. 같은 줄에 지적이 둘이면 두 번 나옵니다.": "Each bar is one kind of element and its length is the number of findings on that kind. The table lists the flagged elements in line order — fix from the top down, finding each line. Two findings on one line appear twice.",
    "검사 항목": "checks run",
    "통과율 %": "pass rate %",
    "지적 줄": "flagged lines",
    "요소 종류별 지적": "Findings by element kind",
    "지적 없음": "no finding",
    "지적 있음": "findings",
    "줄 번호별 지적": "Findings by line",
    "줄": "Line",
    "영역": "Area",
    "심각도": "Severity",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 바꿀 세 가지": "Three things to change now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 새로 만드는 일보다 먼저, 이미 배포된 화면에서 대체 텍스트와 레이블을 채우는 것이 순서입니다 — 그 두 가지가 빠지면 나머지가 좋아도 화면을 쓸 수 없는 사람이 남습니다. 고친 뒤 같은 마크업을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before building anything new, fill text alternatives and labels on the page already live — without those two, people who cannot use the page remain however good the rest is. After fixing, put the same markup back in and record how the score moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "문장마다 그 숫자가 나온 조건(검사한 요소 수, 적용한 지침과 그 근거)을 함께 적습니다. 이 보고서는 마크업을 대신 고치지 않고, 웹 접근성 품질인증 사전 점검과 발주처 보고에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many elements were checked, which guidelines and on what basis. This report does not fix the markup; it leaves only the grounds for a pre-check before accessibility certification and a report to the client.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "이미지에는 이름을, 표에는 머리글을": "Names for images, headers for tables",
    "KWCAG 2.2의 5.1.1(적절한 대체 텍스트 제공)은 텍스트 아닌 콘텐츠에 의미나 용도를 알 수 있는 대체 텍스트를 요구하고, 5.3.1(표의 구성)은 표를 이해하기 쉽게 구성하도록 합니다. 이 도구는 img에 alt가 있는지(장식용 alt=\"\"도 인정), svg에 이름이나 aria-hidden이 있는지, 표에 th·caption·[scope]가 있는지를 셉니다. 대체 텍스트가 내용과 맞는지는 사람이 읽어야 합니다.": "KWCAG 2.2 check 5.1.1 (appropriate text alternatives) requires non-text content to carry a text alternative that conveys its meaning or purpose, and 5.3.1 (table structure) requires tables that are easy to understand. This tool counts whether img has alt (an empty alt=\"\" for decoration is accepted), whether an svg has a name or aria-hidden, and whether a table has th, caption and [scope]. Whether the alternative fits the content is for a person to read.",
    "입력에는 레이블을, 링크에는 용도를": "Labels for inputs, purpose for links",
    "7.3.2(레이블 제공)는 사용자 입력에 대응하는 레이블을 요구하고, 6.4.3(적절한 링크 텍스트)은 링크 텍스트만으로 용도를 알 수 있게 합니다. 이 도구는 label[for]·aria-label·aria-labelledby로 이름이 붙는지, 라디오·체크박스 묶음에 fieldset·legend가 있는지, 링크 이름이 ‘여기’·‘자세히’ 같은 낱말 하나인지를 봅니다.": "Check 7.3.2 (labels provided) requires a label for each user input, and 6.4.3 (appropriate link text) requires the link text alone to convey its purpose. This tool looks at whether a name comes from label[for], aria-label or aria-labelledby, whether radio and checkbox groups sit in fieldset with legend, and whether a link is named with a single word such as “here” or “more”.",
    "키보드로 닿고, 반복은 건너뛰고, 저절로 움직이지 않게": "Reachable by keyboard, skippable, and still unless asked",
    "6.1.1(키보드 사용 보장)·6.1.2(초점 이동과 표시)·6.4.1(반복 영역 건너뛰기)은 마우스 없이도 화면을 쓸 수 있게 합니다. 이 도구는 양수 tabindex, 클릭만 붙은 비대화형 요소, 본문 건너뛰기 링크를 보고, 6.2.2(정지 기능)·5.4.2(자동 재생 금지)에 따라 meta refresh·marquee·무음이 아닌 자동 재생을 짚습니다.": "Checks 6.1.1 (keyboard), 6.1.2 (focus order and visibility) and 6.4.1 (bypass blocks) let the page be used without a mouse. This tool looks for a positive tabindex, a non-interactive element with only a click handler, and a skip-to-content link, and follows 6.2.2 (pause) and 5.4.2 (no autoplay) to flag meta refresh, marquee and unmuted autoplay.",
    "이 도구는 붙여넣은 HTML 문자열만 읽습니다. 화면이 실제로 그려진 뒤의 상태, 자바스크립트가 만든 요소, 명도 대비 실측, 스크린리더의 낭독 순서, 영상 자막의 정확성은 확인하지 못합니다. 접근성 인증은 사람이 도구와 보조기술로 확인하는 절차이므로, 이 점수는 그 전에 빠진 것을 줄이는 데 쓰세요.": "This tool reads the pasted HTML string only. It cannot see the page after rendering, elements a script creates, measured contrast, the order a screen reader reads, or whether captions are accurate. Accessibility certification is a human procedure with tools and assistive technology; use this score to remove what is missing before that.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "공공 웹 화면의 HTML을 문서 기반·제목 구조·대체 텍스트·표 구성·입력 레이블·링크 이름·키보드·변화 알림의 여덟 신호로 판정하고, 보조기술로 닿지 않는 자리를 줄 번호로 짚는 정적 페이지입니다. HTML을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a public web page's HTML on eight signals — page basis, headings, text alternatives, tables, form labels, link names, keyboard and change alerts — and points out the places assistive technology cannot reach, by line. It neither stores the HTML nor sends it anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· 0 external CDNs · static page",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 공공 웹 마크업의 판정 요약": "Verdict summary of the sample markup",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Severity filter",
    # ── 본문 밖 ───────────────────────────────────────────────────
    "이 도구는 브라우저에서 마크업을 셉니다. JavaScript를 켜 주세요.": "This tool counts the markup in your browser. Please turn on JavaScript.",
    "높음": "High",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{out.relative_to(ROOT)} — {len(DICT)} keys")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
