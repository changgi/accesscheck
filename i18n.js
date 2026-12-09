/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 마크업": "01 — Markup",
"02 — 판정": "02 — Verdict",
"03 — 막힌 자리": "03 — Blocked",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"43요소 · 지적 8건": "43 elements · 8 findings",
"6.1.1(키보드 사용 보장)·6.1.2(초점 이동과 표시)·6.4.1(반복 영역 건너뛰기)은 마우스 없이도 화면을 쓸 수 있게 합니다. 이 도구는 양수 tabindex, 클릭만 붙은 비대화형 요소, 본문 건너뛰기 링크를 보고, 6.2.2(정지 기능)·5.4.2(자동 재생 금지)에 따라 meta refresh·marquee·무음이 아닌 자동 재생을 짚습니다.": "Checks 6.1.1 (keyboard), 6.1.2 (focus order and visibility) and 6.4.1 (bypass blocks) let the page be used without a mouse. This tool looks for a positive tabindex, a non-interactive element with only a click handler, and a skip-to-content link, and follows 6.2.2 (pause) and 5.4.2 (no autoplay) to flag meta refresh, marquee and unmuted autoplay.",
"7.3.2(레이블 제공)는 사용자 입력에 대응하는 레이블을 요구하고, 6.4.3(적절한 링크 텍스트)은 링크 텍스트만으로 용도를 알 수 있게 합니다. 이 도구는 label[for]·aria-label·aria-labelledby로 이름이 붙는지, 라디오·체크박스 묶음에 fieldset·legend가 있는지, 링크 이름이 ‘여기’·‘자세히’ 같은 낱말 하나인지를 봅니다.": "Check 7.3.2 (labels provided) requires a label for each user input, and 6.4.3 (appropriate link text) requires the link text alone to convey its purpose. This tool looks at whether a name comes from label[for], aria-label or aria-labelledby, whether radio and checkbox groups sit in fieldset with legend, and whether a link is named with a single word such as “here” or “more”.",
"Accesscheck 홈": "Accesscheck home",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"HTML 파일 고르기": "Choose an HTML file",
"KWCAG 2.2의 5.1.1(적절한 대체 텍스트 제공)은 텍스트 아닌 콘텐츠에 의미나 용도를 알 수 있는 대체 텍스트를 요구하고, 5.3.1(표의 구성)은 표를 이해하기 쉽게 구성하도록 합니다. 이 도구는 img에 alt가 있는지(장식용 alt=\"\"도 인정), svg에 이름이나 aria-hidden이 있는지, 표에 th·caption·[scope]가 있는지를 셉니다. 대체 텍스트가 내용과 맞는지는 사람이 읽어야 합니다.": "KWCAG 2.2 check 5.1.1 (appropriate text alternatives) requires non-text content to carry a text alternative that conveys its meaning or purpose, and 5.3.1 (table structure) requires tables that are easy to understand. This tool counts whether img has alt (an empty alt=\"\" for decoration is accepted), whether an svg has a name or aria-hidden, and whether a table has th, caption and [scope]. Whether the alternative fits the content is for a person to read.",
"KWCAG 검사항목": "KWCAG checks",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"html · 2줄": "html · line 2",
"img · 11줄": "img · line 11",
"select · 27줄": "select · line 27",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· 0 external CDNs · static page",
"검사 요소": "elements checked",
"검사 항목": "checks run",
"공공 웹 접근성 판정": "Web accessibility check",
"공공 웹 화면 마크업": "Public web page markup",
"공공 웹 화면의 HTML을 그대로 넣으면 여덟 신호 — 문서 기반, 제목 구조, 대체 텍스트, 표 구성, 입력 레이블, 링크·버튼 이름, 키보드와 건너뛰기, 변화 알림 — 를 견주어 보조기술로 닿지 않는 자리를 줄 번호로 짚습니다. 화면을 보는 사람과 스크린리더로 듣는 사람이 같은 것을 얻으려면, 이미지에는 이름이, 입력에는 레이블이, 반복 메뉴에는 건너뛰기가 있어야 합니다. HTML은 저장되지도 전송되지도 않습니다.": "Paste a public web page's HTML as it is: eight signals — page basis, heading structure, text alternatives, table structure, form labels, link and button names, keyboard and skip links, change alerts — are compared, and the places assistive technology cannot reach are pointed out by line. For someone looking at the page and someone listening to it to get the same thing, images need names, inputs need labels, and a repeated menu needs a way past it. The HTML is neither stored nor sent.",
"공공 웹 화면의 HTML을 문서 기반·제목 구조·대체 텍스트·표 구성·입력 레이블·링크 이름·키보드·변화 알림의 여덟 신호로 판정하고, 보조기술로 닿지 않는 자리를 줄 번호로 짚는 정적 페이지입니다. HTML을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a public web page's HTML on eight signals — page basis, headings, text alternatives, tables, form labels, link names, keyboard and change alerts — and points out the places assistive technology cannot reach, by line. It neither stores the HTML nor sends it anywhere.",
"기준": "Rules",
"낮음": "Low",
"내 마크업 넣기": "Try my own markup",
"높은 지적": "high findings",
"높음": "High",
"누구에게나 닿는가": "reach this page",
"대체 텍스트": "Text alternatives",
"대체 텍스트 없음": "no text alternative",
"레이블 없음": "no label",
"마크업": "Markup",
"마크업 넣기로 바로 가기": "Skip to the markup",
"막대 하나가 요소 종류 하나이고, 길이는 그 종류에 붙은 지적 수입니다. 표는 지적이 붙은 요소를 줄 번호 순서로 늘어놓습니다 — 고칠 때는 위에서부터 내려가며 그 줄을 찾으면 됩니다. 같은 줄에 지적이 둘이면 두 번 나옵니다.": "Each bar is one kind of element and its length is the number of findings on that kind. The table lists the flagged elements in line order — fix from the top down, finding each line. Two findings on one line appear twice.",
"막힌 자리": "Blocked",
"만든 사람": "Made by",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문서 기반": "Page basis",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(검사한 요소 수, 적용한 지침과 그 근거)을 함께 적습니다. 이 보고서는 마크업을 대신 고치지 않고, 웹 접근성 품질인증 사전 점검과 발주처 보고에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many elements were checked, which guidelines and on what basis. This report does not fix the markup; it leaves only the grounds for a pre-check before accessibility certification and a report to the client.",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "version",
"보고서": "Report",
"보통": "Medium",
"브라우저에서 화면 원본을 열고(Ctrl+U 또는 마우스 오른쪽 → 페이지 소스 보기) 전체를 복사해 붙여넣으면 됩니다. 서버가 그리는 화면이라면 결과 HTML을 저장해 넣으세요. 판정은 붙여넣은 문자열만 읽고, 그 화면을 실행하지는 않습니다 — 스크립트는 돌지 않습니다.": "Open the page source in a browser (Ctrl+U, or right-click → View page source), copy it all and paste it here. If the page is rendered on a server, save the resulting HTML and paste that. The check reads the string only and does not run the page — no script executes.",
"비우기": "Clear",
"사용 안내": "Guide",
"숫자에 조건을 붙여": "Numbers with their conditions",
"신호별 점수는 요소마다의 충족 비율을 합한 값입니다. 여기에 높은 지적 하나에 2점씩(최대 16점) 감점을 적용합니다 — 대체 텍스트 없는 이미지 하나, 레이블 없는 입력 하나가 그 화면 전체의 신뢰를 깎기 때문입니다. 기계적으로 확인되지 않는 항목(명도 대비 실측·스크린리더 동작)은 점수에 넣지 않습니다.": "Each signal score sums the pass rate across elements. A deduction of 2 points per high finding (up to 16) is then applied — one image without a text alternative or one input without a label undermines trust in the whole page. Items a machine cannot confirm (measured contrast, screen reader behaviour) are not scored.",
"심각도": "Severity",
"심각도 필터": "Severity filter",
"어느 요소에서, 몇 번째 줄에서 막히는가": "Which element, and which line, blocks the way",
"언어 없음": "no language",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"영역": "Area",
"요소": "Element",
"요소 종류별 지적": "Findings by element kind",
"원칙": "principles",
"이 도구는 붙여넣은 HTML 문자열만 읽습니다. 화면이 실제로 그려진 뒤의 상태, 자바스크립트가 만든 요소, 명도 대비 실측, 스크린리더의 낭독 순서, 영상 자막의 정확성은 확인하지 못합니다. 접근성 인증은 사람이 도구와 보조기술로 확인하는 절차이므로, 이 점수는 그 전에 빠진 것을 줄이는 데 쓰세요.": "This tool reads the pasted HTML string only. It cannot see the page after rendering, elements a script creates, measured contrast, the order a screen reader reads, or whether captions are accurate. Accessibility certification is a human procedure with tools and assistive technology; use this score to remove what is missing before that.",
"이 도구는 브라우저에서 마크업을 셉니다. JavaScript를 켜 주세요.": "This tool counts the markup in your browser. Please turn on JavaScript.",
"이 마크업은 보조기술로 닿는가": "Can assistive technology reach this page",
"이 화면은": "Can everyone",
"이미지에는 이름을, 표에는 머리글을": "Names for images, headers for tables",
"이번에 바꿀 세 가지": "Three things to change now",
"인쇄 · PDF": "Print · PDF",
"입력에는 레이블을, 링크에는 용도를": "Labels for inputs, purpose for links",
"전송": "sent",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 새로 만드는 일보다 먼저, 이미 배포된 화면에서 대체 텍스트와 레이블을 채우는 것이 순서입니다 — 그 두 가지가 빠지면 나머지가 좋아도 화면을 쓸 수 없는 사람이 남습니다. 고친 뒤 같은 마크업을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before building anything new, fill text alternatives and labels on the page already live — without those two, people who cannot use the page remain however good the rest is. After fixing, put the same markup back in and record how the score moved.",
"접근성 점수": "Accessibility score",
"제목 구조": "Headings",
"주요 섹션": "Main sections",
"줄": "Line",
"줄 번호별 지적": "Findings by line",
"지적": "Issue",
"지적 8건": "8 findings",
"지적 없음": "no finding",
"지적 있음": "findings",
"지적 줄": "flagged lines",
"키보드": "Keyboard",
"키보드로 닿고, 반복은 건너뛰고, 저절로 움직이지 않게": "Reachable by keyboard, skippable, and still unless asked",
"통과율": "pass rate",
"통과율 %": "pass rate %",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛기록원 누리집 마크업": "Sample · Hanbit Records Centre, page markup",
"표본 — 갖춘 화면": "Sample — a page that holds up",
"표본 — 흔한 결함이 있는 화면": "Sample — a page with common defects",
"표본 공공 웹 마크업의 판정 요약": "Verdict summary of the sample markup",
"표본은 한빛기록원(가상) 누리집의 마크업입니다. 전체 문서가 아니어도 됩니다 — 붙여넣은 범위 안에서만 셉니다. 표본에는 이미지 대체 텍스트·레이블·건너뛰기 같은 흔한 결함이 일부러 들어 있습니다.": "The sample is the markup of a fictional Hanbit Records Centre page. A whole document is not required — only what you paste is counted. The sample deliberately contains common defects: missing image alternatives, missing labels, no skip link.",
"할 일": "To do",
"화면의 HTML을 그대로 넣으세요": "Paste the page's HTML as it is",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Accesscheck — can everyone reach this page";
  var META_EN = {"og:locale": "en_US", "og:title": "Can everyone reach this page", "og:description": "Paste a public web page's HTML and Accesscheck judges page basis, heading structure, text alternatives, tables, form labels, link names, keyboard and change alerts — with the places assistive technology cannot reach pointed out by line. The HTML is never sent.", "twitter:title": "Accesscheck — can everyone reach this page", "twitter:description": "An image without alt, an input without a label, a menu without a skip link — by line. In the browser only.", "description": "Judge a public web page's markup on page basis, heading structure, text alternatives, tables, form labels, link names, keyboard and change alerts, and see the places assistive technology cannot reach, by line. The HTML never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
