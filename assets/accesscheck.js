/*!
 * accesscheck.js — 공공 웹 화면의 접근성 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓰고, HTML은 브라우저 밖으로 나가지 않는다.
 *
 * 근거는 「한국형 웹 콘텐츠 접근성 지침 2.2」(KWCAG 2.2, KS X OT0003:2022)로,
 * 4개 원칙·14개 지침·33개 검사항목 가운데 **붙여넣은 HTML에서 기계적으로 확인되는 것만** 센다.
 * 원칙 — 인식의 용이성(대체 텍스트·표의 구성), 운용의 용이성(키보드·건너뛰기·정지),
 *        이해의 용이성(기본 언어·레이블·적절한 링크 텍스트), 견고성(마크업).
 * 외부 도구·서버 없이 문자열만 읽으므로, 스크린리더 실사용·명도 대비 실측·동작 검사는 하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "basis", ko: "문서 기반", en: "Page basis", max: 10 },
  { key: "headings", ko: "제목 구조", en: "Headings", max: 12 },
  { key: "alt", ko: "대체 텍스트", en: "Text alternatives", max: 16 },
  { key: "table", ko: "표 구성", en: "Tables", max: 12 },
  { key: "form", ko: "입력 레이블", en: "Form labels", max: 14 },
  { key: "links", ko: "링크·버튼 이름", en: "Link names", max: 12 },
  { key: "keyboard", ko: "키보드·건너뛰기", en: "Keyboard", max: 12 },
  { key: "notice", ko: "변화·알림", en: "Change alerts", max: 12 },
];

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const RAW = new Set(["script", "style", "textarea"]);
const INTERACTIVE = new Set(["a", "button", "input", "select", "textarea", "summary", "label", "option"]);
const VAGUE = /^(여기|자세히|더\s*보기|더보기|바로\s*가기|바로가기|클릭|누르세요|보기|링크|click\s*here|here|more|read\s*more|details|link)$/i;

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);
const d1 = (v) => Math.round(v * 10) / 10;

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export function decode(s) {
  return String(s || "").replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, g) => {
    if (g[0] === "#") {
      const code = g[1].toLowerCase() === "x" ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    const k = g.toLowerCase();
    return Object.prototype.hasOwnProperty.call(ENT, k) ? ENT[k] : m;
  });
}

/* ── 아주 작은 HTML 스캐너 ─────────────────────────────────── */
function parseAttrs(src) {
  const out = {};
  const re = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(src))) {
    const name = m[1].toLowerCase();
    if (name === "/") continue;
    const value = m[2] != null ? m[2] : m[3] != null ? m[3] : m[4] != null ? m[4] : "";
    out[name] = decode(value);
  }
  return out;
}

export function tokenize(html) {
  const s = String(html || "").replace(/\r\n?/g, "\n");
  const starts = [0];
  for (let i = 0; i < s.length; i++) if (s[i] === "\n") starts.push(i + 1);
  const lineAt = (idx) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= idx) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };

  const els = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  let m;
  let skipTo = -1;
  while ((m = re.exec(s))) {
    if (m.index < skipTo) continue;
    if (m[0].startsWith("<!--") || m[0].startsWith("<!")) continue;
    if (m[1]) {
      const name = m[1].toLowerCase();
      for (let k = stack.length - 1; k >= 0; k--) {
        const el = stack[k];
        if (el.tag === name) {
          for (let j = stack.length - 1; j >= k; j--) {
            const x = stack[j];
            x.closeStart = m.index;
            x.closeEnd = re.lastIndex;
            x.end = re.lastIndex;
            x.closed = true;
          }
          stack.length = k;
          break;
        }
      }
      continue;
    }
    const tag = m[2].toLowerCase();
    const attrSrc = m[3] || "";
    const selfClosing = /\/\s*$/.test(attrSrc) || VOID.has(tag);
    const el = {
      tag, attrs: parseAttrs(attrSrc), line: lineAt(m.index),
      start: m.index, openEnd: re.lastIndex, end: null, closeStart: null, closed: false,
      parent: stack.length ? stack[stack.length - 1] : null,
      children: [],
    };
    if (el.parent) el.parent.children.push(el);
    els.push(el);
    if (selfClosing) {
      el.closeStart = re.lastIndex;
      el.end = re.lastIndex;
      el.closed = true;
    } else if (RAW.has(tag)) {
      const closeRe = new RegExp("</" + tag + "\\s*>", "ig");
      closeRe.lastIndex = re.lastIndex;
      const cm = closeRe.exec(s);
      if (cm) {
        el.closeStart = cm.index;
        el.end = closeRe.lastIndex;
        el.closeEnd = closeRe.lastIndex;
        el.closed = true;
        re.lastIndex = closeRe.lastIndex;
      } else {
        el.closeStart = s.length;
        el.end = s.length;
        skipTo = s.length;
      }
    } else {
      stack.push(el);
    }
  }
  for (const el of stack) {
    el.closeStart = el.closeStart == null ? s.length : el.closeStart;
    el.end = s.length;
  }
  return { html: s, els, lineAt };
}

function stripTags(s) {
  return s
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ");
}

export function elementText(src, el) {
  if (el.text != null) return el.text;
  const from = el.openEnd;
  const to = el.closeStart == null ? el.end ?? el.openEnd : el.closeStart;
  el.text = norm(decode(stripTags(src.slice(from, to))));
  return el.text;
}

function closest(el, pred) {
  let p = el.parent;
  while (p) {
    if (pred(p)) return p;
    p = p.parent;
  }
  return null;
}

function hasLabel(el, byId) {
  const a = el.attrs;
  if (a["aria-label"] && norm(a["aria-label"])) return true;
  if (a["aria-labelledby"] && norm(a["aria-labelledby"])) return true;
  if (a.title && norm(a.title)) return true;
  if (a.id && byId.has(a.id)) return true;
  if (closest(el, (p) => p.tag === "label")) return true;
  return false;
}

function accessibleName(src, el, byId) {
  const a = el.attrs;
  if (a["aria-label"] && norm(a["aria-label"])) return norm(a["aria-label"]);
  if (a["aria-labelledby"] && norm(a["aria-labelledby"])) {
    const ids = norm(a["aria-labelledby"]).split(/\s+/);
    const txt = ids.map((id) => (byId.get(id) ? elementText(src, byId.get(id)) : "")).join(" ");
    if (norm(txt)) return norm(txt);
  }
  const own = elementText(src, el);
  if (own) return own;
  for (const c of el.children) {
    if (c.tag === "img" && norm(c.attrs.alt)) return norm(c.attrs.alt);
  }
  if (a.title && norm(a.title)) return norm(a.title);
  return "";
}

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(html, opts = {}) {
  const src = String(html || "");
  if (!norm(src)) return { ok: false, error: "empty" };
  if (src.length > 800000) return { ok: false, error: "large" };

  const { els } = tokenize(src);
  if (!els.length) return { ok: false, error: "nothtml" };

  const byId = new Map();
  for (const el of els) if (el.attrs.id) byId.set(el.attrs.id, el);

  const findings = [];
  const add = (code, severity, axis, el, data = {}) => {
    findings.push({ code, severity, axis, line: el ? el.line : 0, tag: el ? el.tag : "", data });
  };
  const checks = { basis: 0, headings: 0, alt: 0, table: 0, form: 0, links: 0, keyboard: 0, notice: 0 };
  const bad = { basis: 0, headings: 0, alt: 0, table: 0, form: 0, links: 0, keyboard: 0, notice: 0 };
  const miss = (code, severity, axis, el, data) => { checks[axis] += 1; bad[axis] += 1; add(code, severity, axis, el, data); };
  const pass = (axis) => { checks[axis] += 1; };

  /* 1. 문서 기반 */
  const htmlEl = els.find((e) => e.tag === "html");
  if (htmlEl && norm(htmlEl.attrs.lang)) pass("basis");
  else miss("html_no_lang", "high", "basis", htmlEl || null);
  const titleEl = els.find((e) => e.tag === "title");
  if (titleEl && norm(elementText(src, titleEl))) pass("basis");
  else miss("title_missing", "high", "basis", titleEl || null);
  const viewport = els.find((e) => e.tag === "meta" && norm(e.attrs.name).toLowerCase() === "viewport");
  if (viewport) pass("basis");
  else miss("viewport_missing", "med", "basis", null);

  /* 2. 제목 구조 */
  const headings = els.filter((e) => /^h[1-6]$/.test(e.tag));
  if (!headings.length) miss("no_heading", "high", "headings", null);
  else pass("headings");
  const h1s = headings.filter((h) => h.tag === "h1");
  if (h1s.length === 1) pass("headings");
  else miss("h1_count", h1s.length ? "med" : "high", "headings", (h1s[1] || headings[0] || null), { n: h1s.length });
  let prev = 0;
  let skipReported = 0;
  for (const h of headings) {
    const lv = Number(h.tag[1]);
    if (prev && lv > prev + 1) { skipReported += 1; add("heading_skip", "med", "headings", h, { from: prev, to: lv }); }
    prev = lv;
  }
  checks.headings += 1;
  if (skipReported) bad.headings += 1; else pass("headings");

  /* 3. 대체 텍스트 */
  for (const el of els) {
    if (el.tag === "img") {
      if (Object.prototype.hasOwnProperty.call(el.attrs, "alt")) pass("alt");
      else miss("img_no_alt", "high", "alt", el, { src: norm(el.attrs.src || "").slice(0, 60) });
    }
  }
  for (const el of els) {
    if (el.tag === "input" && norm(el.attrs.type).toLowerCase() === "image") {
      if (norm(el.attrs.alt)) pass("alt");
      else miss("input_image_no_alt", "high", "alt", el);
    }
  }
  for (const el of els) {
    if (el.tag === "area") {
      if (Object.prototype.hasOwnProperty.call(el.attrs, "alt")) pass("alt");
      else miss("area_no_alt", "med", "alt", el);
    }
  }
  for (const el of els) {
    if (el.tag === "svg") {
      const hidden = norm(el.attrs["aria-hidden"]).toLowerCase() === "true" || norm(el.attrs.role).toLowerCase() === "presentation";
      const named = norm(el.attrs["aria-label"]) || norm(el.attrs["aria-labelledby"]) || el.children.some((c) => c.tag === "title" && norm(elementText(src, c)));
      if (hidden || named) pass("alt");
      else miss("svg_no_name", "med", "alt", el);
    }
  }

  /* 4. 표 구성 */
  for (const el of els) {
    if (el.tag !== "table") continue;
    if (norm(el.attrs.role).toLowerCase() === "presentation" || norm(el.attrs.role).toLowerCase() === "none") continue;
    const all = els.filter((x) => x === el || closest(x, (p) => p === el));
    const ths = all.filter((x) => x.tag === "th");
    if (ths.length) pass("table");
    else miss("table_no_th", "med", "table", el);
    const caption = el.children.some((c) => c.tag === "caption" && norm(elementText(src, c)));
    if (caption || norm(el.attrs["aria-label"]) || norm(el.attrs["aria-labelledby"])) pass("table");
    else miss("table_no_caption", "low", "table", el);
    for (const th of ths) {
      if (norm(th.attrs.scope) || norm(th.attrs.headers) || norm(th.attrs.id)) pass("table");
      else miss("th_no_scope", "low", "table", th);
    }
  }

  /* 5. 입력 레이블 */
  const groupSeen = new Map();
  for (const el of els) {
    if (!["input", "select", "textarea"].includes(el.tag)) continue;
    const type = norm(el.attrs.type).toLowerCase();
    if (el.tag === "input" && ["hidden", "submit", "button", "reset", "image"].includes(type)) continue;
    if (norm(el.attrs["aria-hidden"]).toLowerCase() === "true") continue;
    checks.form += 1;
    if (hasLabel(el, byId)) pass("form");
    else { bad.form += 1; add("field_no_label", "high", "form", el, { type: type || el.tag }); }
    if ((type === "radio" || type === "checkbox") && el.attrs.name) {
      const key = `${type}:${el.attrs.name}`;
      if (!groupSeen.has(key)) {
        groupSeen.set(key, el);
        const grouped = els.filter((x) => x.tag === "input" && norm(x.attrs.type).toLowerCase() === type && x.attrs.name === el.attrs.name);
        if (grouped.length > 1) {
          const fs = closest(el, (p) => p.tag === "fieldset" && p.children.some((c) => c.tag === "legend" && norm(elementText(src, c))));
          checks.form += 1;
          if (fs) pass("form");
          else { bad.form += 1; add("group_no_legend", "med", "form", el, { name: el.attrs.name, n: grouped.length }); }
        }
      }
    }
  }

  /* 6. 링크·버튼 이름 */
  for (const el of els) {
    if (el.tag === "a" && Object.prototype.hasOwnProperty.call(el.attrs, "href")) {
      const name = accessibleName(src, el, byId);
      checks.links += 1;
      if (name) pass("links");
      else { bad.links += 1; add("link_empty", "high", "links", el, { href: norm(el.attrs.href).slice(0, 60) }); }
      checks.links += 1;
      if (name && VAGUE.test(name)) { bad.links += 1; add("link_vague", "med", "links", el, { name }); }
      else pass("links");
    }
    if (el.tag === "button") {
      checks.links += 1;
      const name = accessibleName(src, el, byId);
      if (name) pass("links");
      else { bad.links += 1; add("button_empty", "high", "links", el); }
    }
  }

  /* 7. 키보드·건너뛰기 */
  let tabSeen = 0;
  for (const el of els) {
    if (!Object.prototype.hasOwnProperty.call(el.attrs, "tabindex")) continue;
    const v = Number(el.attrs.tabindex);
    tabSeen += 1;
    checks.keyboard += 1;
    if (Number.isFinite(v) && v > 0) { bad.keyboard += 1; add("tabindex_positive", "med", "keyboard", el, { value: v }); }
    else pass("keyboard");
  }
  if (!tabSeen) pass("keyboard");
  let clickSeen = 0;
  for (const el of els) {
    const handler = el.attrs.onclick || el.attrs.onmousedown || el.attrs.onmouseup;
    if (!handler) continue;
    if (INTERACTIVE.has(el.tag)) continue;
    if (norm(el.attrs.role).toLowerCase() === "button" || norm(el.attrs.role).toLowerCase() === "link") continue;
    checks.keyboard += 1;
    bad.keyboard += 1;
    add("click_no_role", "high", "keyboard", el, { handler: handler.slice(0, 40) });
    clickSeen += 1;
  }
  if (!clickSeen) pass("keyboard");
  const skip = els.find((el) => {
    if (el.tag !== "a") return false;
    const href = norm(el.attrs.href);
    if (!href.startsWith("#")) return false;
    const name = `${accessibleName(src, el, byId)} ${norm(el.attrs["aria-label"])}`;
    return /건너뛰|바로\s*가기|skip/i.test(name);
  });
  checks.keyboard += 1;
  if (skip) pass("keyboard");
  else { bad.keyboard += 1; add("no_skip_link", "med", "keyboard", null); }

  /* 8. 변화·알림 */
  let refreshSeen = 0;
  for (const el of els) {
    if (el.tag === "meta" && norm(el.attrs["http-equiv"]).toLowerCase() === "refresh") { refreshSeen += 1; miss("meta_refresh", "med", "notice", el); }
  }
  if (!refreshSeen) pass("notice");
  let marqueeSeen = 0;
  for (const el of els) {
    if (el.tag === "marquee" || el.tag === "blink") { marqueeSeen += 1; miss("marquee", "low", "notice", el); }
  }
  if (!marqueeSeen) pass("notice");
  for (const el of els) {
    if (el.tag !== "a" || norm(el.attrs.target).toLowerCase() !== "_blank") continue;
    checks.notice += 1;
    const note = `${norm(el.attrs.title)} ${norm(el.attrs["aria-label"])}`;
    if (/새\s*창|새창|new window|opens/i.test(note)) pass("notice");
    else { bad.notice += 1; add("blank_no_notice", "low", "notice", el); }
  }
  for (const el of els) {
    if (!["video", "audio"].includes(el.tag)) continue;
    if (!Object.prototype.hasOwnProperty.call(el.attrs, "autoplay")) continue;
    checks.notice += 1;
    if (Object.prototype.hasOwnProperty.call(el.attrs, "muted")) pass("notice");
    else { bad.notice += 1; add("media_autoplay", "low", "notice", el); }
  }

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const penalty = Math.min(16, highCount * 2);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && highCount === 0 ? "ready" : score >= 75 ? "partial" : "poor";

  const totalChecks = Object.values(checks).reduce((a, b) => a + b, 0);
  const totalBad = Object.values(bad).reduce((a, b) => a + b, 0);

  const tagGroup = (tag) => {
    if (tag === "img" || tag === "svg" || tag === "area") return "image";
    if (tag === "a" || tag === "button") return "link";
    if (["input", "select", "textarea", "label", "fieldset"].includes(tag)) return "form";
    if (tag === "table" || tag === "th" || tag === "td" || tag === "caption") return "table";
    if (/^h[1-6]$/.test(tag) || tag === "html" || tag === "title") return "heading";
    return "other";
  };
  const groups = { image: 0, link: 0, form: 0, table: 0, heading: 0, other: 0 };
  for (const f of findings) groups[tagGroup(f.tag)] += 1;

  const rows = findings
    .filter((f) => f.line)
    .map((f) => ({ line: f.line, tag: f.tag || "—", code: f.code, severity: f.severity, axis: f.axis, data: f.data || {} }))
    .sort((a, b) => a.line - b.line);

  const stats = {
    elements: els.length,
    checks: totalChecks,
    bad: totalBad,
    passRate: totalChecks ? Math.round((1 - totalBad / totalChecks) * 1000) / 10 : 100,
    findings: findings.length,
    highCount,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    images: els.filter((e) => e.tag === "img").length,
    links: els.filter((e) => e.tag === "a" && Object.prototype.hasOwnProperty.call(e.attrs, "href")).length,
    fields: els.filter((e) => e.tag === "input" || e.tag === "select" || e.tag === "textarea").length,
    tables: els.filter((e) => e.tag === "table").length,
    rawScore,
    penalty,
    groups,
  };

  return {
    ok: true, score, grade, band, axes, findings, rows, stats,
    ruleDate: RULE_DATE, version: VERSION,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["line", "element", "axis", "issue", "severity", "note"]
    : ["줄", "요소", "영역", "지적", "심각도", "비고"];
  const axisName = (k) => (AXES.find((a) => a.key === k) || { ko: k, en: k })[lang === "en" ? "en" : "ko"];
  const sev = (s) => (lang === "en" ? { high: "high", med: "medium", low: "low" }[s] : { high: "높음", med: "보통", low: "낮음" }[s]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = r.findings.map((f) => [f.line || "", f.tag || "", axisName(f.axis), f.code, sev(f.severity), ""]);
  return [head, ...rows].map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
