/*!
 * app.js — Accesscheck 화면. 셈은 accesscheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./accesscheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `요소 ${NF.format(s.stats.elements)}개 · 검사 ${NF.format(s.stats.checks)}항목 · 지적 ${NF.format(s.stats.findings)}건 · 규칙 ${s.ruleDate}`,
    empty: "마크업을 기다리는 중입니다.",
    noDoc: "판정할 마크업이 없습니다.",
    noHtml: "HTML로 읽히는 요소가 없습니다. 화면 원본을 그대로 붙여넣어 주세요.",
    tooLarge: "800KB를 넘습니다. 문제가 되는 화면 한 부분만 잘라 붙여넣어 주세요.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "기계적으로 확인되는 결함이 없습니다. 남은 것은 명도 대비 실측과 보조기술 실사용 확인입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    groups: { image: "이미지", link: "링크·버튼", form: "입력", table: "표", heading: "제목", other: "기타" },
    code: {
      html_no_lang: { title: () => "문서 언어가 없습니다", text: () => "html 요소에 lang이 없습니다. 스크린리더가 어떤 언어로 읽을지 정하지 못해 발음과 억양이 무너집니다. lang=\"ko\"를 넣으세요." },
      title_missing: { title: () => "문서 제목이 없습니다", text: () => "title이 비어 있습니다. 탭·즐겨찾기·스크린리더의 첫 낭독이 모두 이 제목을 씁니다." },
      viewport_missing: { title: () => "viewport 메타가 없습니다", text: () => "모바일에서 화면이 축소돼 확대 없이는 읽기 어려워집니다. width=device-width를 넣으세요." },
      no_heading: { title: () => "제목이 하나도 없습니다", text: () => "h1~h6이 없습니다. 스크린리더 사용자는 제목 목록으로 문서를 훑기 때문에, 제목이 없으면 처음부터 끝까지 들어야 합니다." },
      h1_count: { title: () => "h1이 하나가 아닙니다", text: (d) => `h1이 ${NF.format(d.n)}개입니다. 문서의 주제 하나를 h1으로 두고 나머지는 h2 이하로 내리세요.` },
      heading_skip: { title: () => "제목 단계를 건너뜁니다", text: (d) => `h${d.from} 다음이 h${d.to}입니다(줄 ${d.line}). 단계가 비면 문서 구조를 잘못 짐작합니다.` },
      img_no_alt: { title: () => "이미지에 대체 텍스트가 없습니다", text: (d) => `줄 ${d.line}의 이미지(${d.src || "src 없음"})에 alt가 없습니다. 장식용이면 alt=""로 비워 두세요.` },
      input_image_no_alt: { title: () => "이미지 버튼에 대체 텍스트가 없습니다", text: (d) => `줄 ${d.line}의 input type="image"에 alt가 없습니다. 버튼 이름을 알 수 없습니다.` },
      area_no_alt: { title: () => "이미지맵 영역에 대체 텍스트가 없습니다", text: (d) => `줄 ${d.line}의 area에 alt가 없습니다.` },
      svg_no_name: { title: () => "SVG에 이름이 없습니다", text: (d) => `줄 ${d.line}의 svg에 aria-label이나 title이 없습니다. 장식용이면 aria-hidden="true"를 넣으세요.` },
      table_no_th: { title: () => "표에 머리글이 없습니다", text: (d) => `줄 ${d.line}의 표에 th가 없습니다. 셀만으로는 어느 값이 무엇인지 알 수 없습니다.` },
      table_no_caption: { title: () => "표에 제목이 없습니다", text: (d) => `줄 ${d.line}의 표에 caption이나 aria-label이 없습니다.` },
      th_no_scope: { title: () => "머리글에 scope가 없습니다", text: (d) => `줄 ${d.line}의 th에 scope가 없습니다. 행·열 머리글을 구분하지 못합니다.` },
      field_no_label: { title: () => "입력에 레이블이 없습니다", text: (d) => `줄 ${d.line}의 ${d.type} 입력에 label·aria-label이 없습니다. 무엇을 넣는 칸인지 들리지 않습니다.` },
      group_no_legend: { title: () => "묶음 입력에 legend가 없습니다", text: (d) => `줄 ${d.line}의 ${d.type} 묶음(name="${d.name}", ${NF.format(d.n)}개)에 fieldset·legend가 없습니다.` },
      link_empty: { title: () => "링크에 이름이 없습니다", text: (d) => `줄 ${d.line}의 링크(${d.href || "href 없음"})에 읽을 이름이 없습니다. 이미지 링크라면 그림에 alt를 주세요.` },
      link_vague: { title: () => "링크 이름이 용도를 말하지 않습니다", text: (d) => `줄 ${d.line}의 링크 이름이 “${d.name}”입니다. 링크만 모아 읽었을 때 어디로 가는지 알 수 있게 쓰세요.` },
      button_empty: { title: () => "버튼에 이름이 없습니다", text: (d) => `줄 ${d.line}의 버튼에 텍스트가 없습니다. 무슨 동작인지 알 수 없습니다.` },
      tabindex_positive: { title: () => "양수 tabindex가 있습니다", text: (d) => `줄 ${d.line}의 tabindex="${d.value}"는 탭 순서를 화면 순서와 다르게 만듭니다. 0이나 -1로 두고 DOM 순서를 고치세요.` },
      click_no_role: { title: () => "클릭만 붙은 요소입니다", text: (d) => `줄 ${d.line}의 ${d.tag}에 ${d.handler}가 있지만 역할·키보드 조작이 없습니다. button으로 바꾸세요.` },
      no_skip_link: { title: () => "본문 건너뛰기가 없습니다", text: () => "메뉴가 반복되는 화면에는 본문으로 바로 가는 링크를 두세요. 키보드 사용자가 메뉴를 매번 지나야 합니다." },
      meta_refresh: { title: () => "자동 새로고침이 있습니다", text: (d) => `줄 ${d.line}의 meta refresh가 화면을 저절로 넘깁니다. 읽는 속도를 사용자가 정할 수 없습니다.` },
      marquee: { title: () => "움직이는 글자가 있습니다", text: (d) => `줄 ${d.line}의 ${d.tag}는 멈출 수 없는 움직임을 만듭니다.` },
      blank_no_notice: { title: () => "새 창 열림을 알리지 않습니다", text: (d) => `줄 ${d.line}의 링크가 target="_blank"인데 title이나 aria-label에 새 창 표시가 없습니다.` },
      media_autoplay: { title: () => "소리가 저절로 납니다", text: (d) => `줄 ${d.line}의 ${d.tag}가 autoplay인데 muted가 아닙니다.` },
    },
    penaltyNote: (d) => `감점 −${NF.format(d.penalty)}점 · 높은 지적 ${NF.format(d.highCount)}건 × 2점(최대 16)`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 명도 대비 실측과 보조기술 실사용 확인입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      basis: "html에 lang을 넣고 title을 채우세요. viewport 메타가 없으면 모바일에서 두 손가락 확대부터 해야 합니다.",
      headings: "h1을 하나 두고, 제목 단계를 하나씩 내려가세요. h3 다음에 h5를 쓰지 말고 h4를 쓰세요.",
      alt: "이미지마다 alt를 넣고, 장식용은 alt=\"\"로 비우세요. 이미지 링크는 그림의 alt가 링크 이름이 됩니다.",
      table: "표에 caption과 th를 넣고, th마다 scope=\"col\" 또는 \"row\"를 붙이세요.",
      form: "입력마다 label[for]이나 aria-label을 붙이고, 라디오·체크박스 묶음은 fieldset과 legend로 감싸세요.",
      links: "‘여기’·‘자세히’ 대신 목적지를 말하는 이름을 쓰세요. 아이콘 버튼에는 aria-label을 붙이세요.",
      keyboard: "양수 tabindex를 없애고, 클릭만 붙은 div는 button으로 바꾸고, 메뉴 앞에 본문 건너뛰기를 두세요.",
      notice: "meta refresh와 marquee를 걷어내고, 새 창 링크에는 표시를, 영상은 muted나 정지 버튼을 두세요.",
    },
    mapNote: (n) => `${NF.format(n)}가지`,
    chainNote: (n) => `${NF.format(n)}건`,
    chainHint: (n) => (n ? `${NF.format(n)}개 지적을 줄 번호 순서로 보여 줍니다. 같은 줄에 둘이면 두 번 나옵니다.` : "—"),
    verdict: { ok: "정상", high: "고침", med: "확인", low: "참고" },
    band: {
      ready: "보조기술로 닿는 마크업 — 남은 것은 실사용 확인",
      partial: "손볼 자리가 있는 마크업 — 대체 텍스트와 레이블부터",
      poor: "닿지 않는 자리가 많은 마크업 — 이미지·입력부터",
    },
    headers: { line: "줄", tag: "요소", axis: "영역", issue: "지적", sev: "심각도" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `붙여넣은 마크업의 요소 ${NF.format(r.stats.elements)}개를 검사 항목 ${NF.format(r.stats.checks)}가지에 견주었습니다(규칙 ${r.ruleDate}).`,
        `지적은 모두 ${NF.format(r.findings.length)}건(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 검사 항목 통과율은 ${r.stats.passRate.toFixed(1)}%입니다.`,
        `신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적 ${NF.format(r.stats.highCount)}건에 ${NF.format(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        `기준은 「한국형 웹 콘텐츠 접근성 지침 2.2」(KWCAG 2.2, KS X OT0003:2022)의 4원칙·14지침·33검사항목 가운데 HTML 문자열로 확인되는 항목입니다. 명도 대비 실측·보조기술 낭독·동작 검사는 이 도구가 하지 않으므로, 인증 전 점검이나 발주처 보고의 보조 자료로 쓰세요.`,
      ];
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}줄을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.elements)} elements · ${NF.format(s.stats.checks)} checks · ${NF.format(s.stats.findings)} findings · rules ${s.ruleDate}`,
    empty: "Waiting for markup.",
    noDoc: "No markup to judge.",
    noHtml: "No HTML element could be read. Paste the page source as it is.",
    tooLarge: "The input is over 800 KB. Paste just the part of the page that matters.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing a machine can confirm is broken. What remains is measuring contrast and testing with assistive technology.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    groups: { image: "Images", link: "Links", form: "Forms", table: "Tables", heading: "Headings", other: "Other" },
    code: {
      html_no_lang: { title: () => "No page language", text: () => "The html element has no lang. A screen reader cannot choose a language, so pronunciation breaks. Add lang=\"en\"." },
      title_missing: { title: () => "No page title", text: () => "The title is empty. Tabs, bookmarks and the first thing a screen reader announces all use it." },
      viewport_missing: { title: () => "No viewport meta", text: () => "On a phone the page shrinks and needs pinch-zoom. Add width=device-width." },
      no_heading: { title: () => "No headings at all", text: () => "There is no h1–h6. Screen reader users skim by heading list; without headings they must listen end to end." },
      h1_count: { title: () => "Not exactly one h1", text: (d) => `There are ${NF.format(d.n)} h1 elements. Keep one subject as h1 and move the rest to h2 or below.` },
      heading_skip: { title: () => "A heading level is skipped", text: (d) => `h${d.from} is followed by h${d.to} (line ${d.line}). A missing level makes the structure read wrongly.` },
      img_no_alt: { title: () => "An image has no text alternative", text: (d) => `The image on line ${d.line} (${d.src || "no src"}) has no alt. If it is decorative, leave alt="".` },
      input_image_no_alt: { title: () => "An image button has no text alternative", text: (d) => `The input type="image" on line ${d.line} has no alt, so the button has no name.` },
      area_no_alt: { title: () => "An image map area has no text alternative", text: (d) => `The area on line ${d.line} has no alt.` },
      svg_no_name: { title: () => "An SVG has no name", text: (d) => `The svg on line ${d.line} has no aria-label or title. If it is decorative, add aria-hidden="true".` },
      table_no_th: { title: () => "A table has no header cells", text: (d) => `The table on line ${d.line} has no th. Cells alone do not say what each value is.` },
      table_no_caption: { title: () => "A table has no caption", text: (d) => `The table on line ${d.line} has no caption or aria-label.` },
      th_no_scope: { title: () => "A header cell has no scope", text: (d) => `The th on line ${d.line} has no scope, so row and column headers cannot be told apart.` },
      field_no_label: { title: () => "An input has no label", text: (d) => `The ${d.type} field on line ${d.line} has no label or aria-label. What goes in it is never announced.` },
      group_no_legend: { title: () => "A group of inputs has no legend", text: (d) => `The ${d.type} group on line ${d.line} (name="${d.name}", ${NF.format(d.n)} inputs) has no fieldset or legend.` },
      link_empty: { title: () => "A link has no name", text: (d) => `The link on line ${d.line} (${d.href || "no href"}) has nothing to read. If it wraps an image, give the image alt text.` },
      link_vague: { title: () => "A link name does not say where it goes", text: (d) => `The link on line ${d.line} is named “${d.name}”. Make sense when links are read as a list.` },
      button_empty: { title: () => "A button has no name", text: (d) => `The button on line ${d.line} has no text, so its action is unknown.` },
      tabindex_positive: { title: () => "A positive tabindex is present", text: (d) => `tabindex="${d.value}" on line ${d.line} puts tab order out of document order. Use 0 or -1 and fix the DOM order.` },
      click_no_role: { title: () => "A click-only element", text: (d) => `The ${d.tag} on line ${d.line} has ${d.handler} but no role or keyboard handling. Use a button.` },
      no_skip_link: { title: () => "No skip link", text: () => "A page with a repeated menu needs a link straight to the content; keyboard users otherwise pass the menu every time." },
      meta_refresh: { title: () => "The page refreshes itself", text: (d) => `The meta refresh on line ${d.line} moves the page on its own. The reader cannot set the pace.` },
      marquee: { title: () => "Moving text", text: (d) => `The ${d.tag} on line ${d.line} makes motion that cannot be paused.` },
      blank_no_notice: { title: () => "A new window is not announced", text: (d) => `The link on line ${d.line} has target="_blank" without a new-window note in title or aria-label.` },
      media_autoplay: { title: () => "Sound starts on its own", text: (d) => `The ${d.tag} on line ${d.line} autoplays without muted.` },
    },
    penaltyNote: (d) => `−${NF.format(d.penalty)} pts · ${NF.format(d.highCount)} high findings × 2 (max 16)`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is measuring contrast and testing with assistive technology.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      basis: "Add lang to html and fill the title. Without a viewport meta a phone starts at pinch-zoom.",
      headings: "Keep one h1 and step down one level at a time. Do not jump from h3 to h5; use h4.",
      alt: "Give every image alt text, and leave alt=\"\" for decoration. In an image link the image alt is the link name.",
      table: "Add a caption and th cells, and give each th scope=\"col\" or \"row\".",
      form: "Give every input a label[for] or aria-label, and wrap radio and checkbox groups in fieldset and legend.",
      links: "Name the destination instead of “here” or “more”. Give icon buttons an aria-label.",
      keyboard: "Remove positive tabindex, turn click-only divs into buttons, and put a skip link before the menu.",
      notice: "Remove meta refresh and marquee, mark new-window links, and mute or pause autoplaying media.",
    },
    mapNote: (n) => `${NF.format(n)} kinds`,
    chainNote: (n) => `${NF.format(n)} rows`,
    chainHint: (n) => (n ? `${NF.format(n)} findings in line order. Two on the same line appear twice.` : "—"),
    verdict: { ok: "ok", high: "fix", med: "check", low: "note" },
    band: {
      ready: "Markup assistive technology can reach — what remains is a real-user test",
      partial: "Markup with places to fix — text alternatives and labels first",
      poor: "Markup with many unreachable places — images and inputs first",
    },
    headers: { line: "Line", tag: "Element", axis: "Area", issue: "Issue", sev: "Severity" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `${NF.format(r.stats.elements)} elements of the pasted markup were judged on ${NF.format(r.stats.checks)} checks (rules ${r.ruleDate}).`,
        `${NF.format(r.findings.length)} findings were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the check pass rate is ${r.stats.passRate.toFixed(1)}%.`,
        `From a signal total of ${d1(r.stats.rawScore)}, ${NF.format(r.stats.penalty)} points were deducted for ${NF.format(r.stats.highCount)} high findings, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "The rules follow the Korean Web Content Accessibility Guidelines 2.2 (KWCAG 2.2, KS X OT0003:2022) — 4 principles, 14 guidelines, 33 checks — limited to what an HTML string can show. Contrast measurement, screen reader reading and behaviour tests are not done here; use this as a pre-check before certification or a report to the client.",
      ];
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} lines.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-elements", "#k-checks", "#k-rate", "#k-lines"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#chain-note").textContent = "—";
  $("#chain-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "empty") $("#input-status").textContent = t.empty;
    else if (r && r.error === "nothtml") $("#input-status").textContent = t.noHtml;
    else if (r && r.error === "large") $("#input-status").textContent = t.tooLarge;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderBlocked(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...(f.data || {}), line: f.line, tag: f.tag };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = f.line ? `<${f.tag}> · ${f.line}${EN ? "" : "줄"}` : f.tag || "—";
    head.appendChild(where);
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderBlocked(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  const keys = ["image", "link", "form", "table", "heading", "other"];
  $("#map-note").textContent = t.mapNote(keys.filter((k) => r.stats.groups[k] > 0).length);
  const max = Math.max(1, ...keys.map((k) => r.stats.groups[k]));
  const highByGroup = {};
  for (const f of r.findings) {
    if (f.severity !== "high") continue;
    const g = groupOf(f.tag);
    highByGroup[g] = (highByGroup[g] || 0) + 1;
  }
  for (const k of keys) {
    const n = r.stats.groups[k];
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = highByGroup[k] ? "tight" : n ? "watch" : "ok";
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = t.groups[k];
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(2, Math.min(100, (n / max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${NF.format(n)}`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-elements").textContent = NF.format(r.stats.elements);
  $("#k-checks").textContent = NF.format(r.stats.checks);
  $("#k-rate").textContent = r.stats.passRate.toFixed(1);
  $("#k-lines").textContent = NF.format(r.rows.length);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.rows.length);
  $("#chain-hint").textContent = t.chainHint(r.rows.length);
  for (const d of r.rows) {
    const c = t.code[d.code] || { title: () => d.code };
    const cells = [
      [String(d.line), "num"],
      [`<${d.tag}>`, "name"],
      [signalName(d.axis), ""],
      [c.title({ ...d.data, line: d.line, tag: d.tag }), ""],
      [t.sev[d.severity], d.severity === "high" ? "bad" : d.severity === "med" ? "" : ""],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function groupOf(tag) {
  if (tag === "img" || tag === "svg" || tag === "area") return "image";
  if (tag === "a" || tag === "button") return "link";
  if (["input", "select", "textarea", "label", "fieldset"].includes(tag)) return "form";
  if (tag === "table" || tag === "th" || tag === "td" || tag === "caption") return "table";
  if (/^h[1-6]$/.test(tag) || tag === "html" || tag === "title") return "heading";
  return "other";
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).length);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Web accessibility check — Accesscheck" : "공공 웹 접근성 판정 — Accesscheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("accesscheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("accesscheck-findings.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
