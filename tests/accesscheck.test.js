import test from "node:test";
import assert from "node:assert/strict";
import { analyze, tokenize, decode, toCsv, AXES } from "../assets/accesscheck.js";
import { sample } from "../data/samples.js";

const page = (body, head = "") => `<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>시험 화면</title>\n${head}</head>\n<body>\n${body}\n</body>\n</html>`;

test("표본 — 흔한 결함: 68.6 D, 요소 43, 지적 8", () => {
  const r = analyze(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.equal(r.stats.elements, 43);
  assert.equal(r.stats.checks, 48);
  assert.equal(r.findings.length, 8);
  assert.deepEqual([r.stats.highCount, r.stats.medCount, r.stats.lowCount], [3, 3, 2]);
  assert.equal(r.score, 68.6);
  assert.equal(r.grade, "D");
  assert.equal(r.band, "poor");
});

test("표본 — 갖춘 화면: 100.0 A+, 지적 0", () => {
  const r = analyze(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
});

test("KO·EN 표본이 같은 점수·축·지적을 낸다", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = analyze(sample(kind, "ko"));
    const en = analyze(sample(kind, "en"));
    assert.equal(en.score, ko.score);
    assert.deepEqual(en.axes, ko.axes);
    assert.deepEqual(en.findings.map((f) => [f.code, f.severity, f.line]), ko.findings.map((f) => [f.code, f.severity, f.line]));
  }
});

test("여덟 축의 배점 합이 100", () => {
  assert.equal(AXES.length, 8);
  assert.equal(AXES.reduce((a, b) => a + b.max, 0), 100);
});

test("언어·제목이 없으면 높은 지적, viewport가 없으면 보통", () => {
  const r = analyze("<html><head></head><body><h1>제목</h1></body></html>");
  const by = Object.fromEntries(r.findings.map((f) => [f.code, f.severity]));
  assert.equal(by.html_no_lang, "high");
  assert.equal(by.title_missing, "high");
  assert.equal(by.viewport_missing, "med");
});

test("제목 단계 건너뜀과 h1 개수를 센다", () => {
  const r = analyze(page("<h1>하나</h1><h3>셋</h3>"));
  const skip = r.findings.find((f) => f.code === "heading_skip");
  assert.ok(skip);
  assert.deepEqual(skip.data, { from: 1, to: 3 });
  const two = analyze(page("<h1>하나</h1><h1>둘</h1>"));
  assert.equal(two.findings.find((f) => f.code === "h1_count").data.n, 2);
});

test("alt·aria-hidden·이름 있는 svg는 통과, 없는 이미지는 높은 지적", () => {
  const r = analyze(page('<img src="a.png" alt=""><img src="b.png"><svg></svg><svg aria-hidden="true"></svg><svg aria-label="지도"></svg>'));
  const imgs = r.findings.filter((f) => f.code === "img_no_alt");
  assert.equal(imgs.length, 1);
  assert.equal(imgs[0].line, 9);
  assert.equal(r.findings.filter((f) => f.code === "svg_no_name").length, 1);
});

test("표 — th·caption·scope를 각각 센다", () => {
  const r = analyze(page('<table><tr><td>1</td></tr></table>'));
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("table_no_th"));
  assert.ok(codes.includes("table_no_caption"));
  const ok = analyze(page('<table><caption>표</caption><tr><th scope="col">번호</th></tr><tr><td>1</td></tr></table>'));
  assert.equal(ok.findings.filter((f) => f.axis === "table").length, 0);
});

test("입력 레이블 — label[for]·aria-label·label 감싸기를 인정한다", () => {
  const r = analyze(page('<label for="a">가</label><input id="a"><input aria-label="나"><label>다<input></label><input><select name="s"></select>'));
  const fields = r.findings.filter((f) => f.code === "field_no_label");
  assert.equal(fields.length, 2);
  assert.equal(fields[0].tag, "input");
  assert.equal(fields[1].tag, "select");
});

test("라디오 묶음에 fieldset·legend가 없으면 보통 지적", () => {
  const r = analyze(page('<input type="radio" name="x" aria-label="가"><input type="radio" name="x" aria-label="나">'));
  const g = r.findings.find((f) => f.code === "group_no_legend");
  assert.ok(g);
  assert.equal(g.data.n, 2);
  const ok = analyze(page('<fieldset><legend>고르기</legend><input type="radio" name="x" aria-label="가"><input type="radio" name="x" aria-label="나"></fieldset>'));
  assert.equal(ok.findings.filter((f) => f.code === "group_no_legend").length, 0);
});

test("링크 — 이름 없음·모호한 이름·빈 버튼", () => {
  const r = analyze(page('<a href="/x"></a><a href="/y">여기</a><a href="/z" aria-label="공지 목록">목록</a><button></button>'));
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("link_empty"));
  assert.ok(codes.includes("link_vague"));
  assert.ok(codes.includes("button_empty"));
  const vague = r.findings.find((f) => f.code === "link_vague");
  assert.equal(vague.data.name, "여기");
});

test("이미지 링크는 그림의 alt가 링크 이름이 된다", () => {
  const r = analyze(page('<a href="/"><img src="l.png" alt="한빛기록원 홈"></a>'));
  assert.equal(r.findings.filter((f) => f.code === "link_empty").length, 0);
});

test("키보드 — 양수 tabindex, 클릭만 붙은 div, 건너뛰기 링크", () => {
  const r = analyze(page('<div tabindex="3" onclick="go()">검색</div>'));
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("tabindex_positive"));
  assert.ok(codes.includes("click_no_role"));
  assert.ok(codes.includes("no_skip_link"));
  const ok = analyze(page('<a href="#main">본문 바로가기</a><button onclick="go()">검색</button><div tabindex="0">가</div>'));
  assert.equal(ok.findings.filter((f) => f.axis === "keyboard").length, 0);
});

test("변화·알림 — meta refresh, marquee, 새 창 표시, 무음 아닌 자동 재생", () => {
  const r = analyze(page('<a href="https://e.org" target="_blank">안내</a><video src="v.mp4" autoplay></video>', '<meta http-equiv="refresh" content="3">'));
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("meta_refresh"));
  assert.ok(codes.includes("blank_no_notice"));
  assert.ok(codes.includes("media_autoplay"));
  const ok = analyze(page('<a href="https://e.org" target="_blank" title="새 창">안내</a><video src="v.mp4" autoplay muted></video>'));
  assert.equal(ok.findings.filter((f) => f.axis === "notice").length, 0);
});

test("스캐너 — 주석·스크립트 안의 태그는 세지 않는다", () => {
  const html = page("<!-- <img src=x> -->\n<script>var s = '<img src=y>';</script>\n<p>본문</p>");
  const { els } = tokenize(html);
  const names = els.map((e) => e.tag);
  assert.equal(names.filter((n) => n === "img").length, 0);
  assert.ok(els.length > 0);
});

test("스캐너 — 줄 번호가 실제 줄과 맞는다", () => {
  const r = analyze(page('<img src="a.png">'));
  const f = r.findings.find((x) => x.code === "img_no_alt");
  assert.equal(f.line, 9);
});

test("값 해석 — 엔티티와 빈 입력", () => {
  assert.equal(decode("a &amp; b &#65; &lt;"), "a & b A <");
  assert.equal(analyze("").error, "empty");
  assert.equal(analyze("<p>텍스트만</p>").ok, true);
});

test("감점은 높은 지적 × 2, 최대 16", () => {
  const many = page(Array.from({ length: 12 }, (_, i) => `<img src="${i}.png">`).join(""));
  const r = analyze(many);
  assert.ok(r.stats.highCount >= 12);
  assert.equal(r.stats.penalty, 16);
  assert.ok(r.score >= 0);
});

test("CSV — 머리글과 지적 수, KO/EN", () => {
  const r = analyze(sample("bad", "ko"));
  const ko = toCsv(r, "ko").trim().split("\n");
  const en = toCsv(r, "en").trim().split("\n");
  assert.equal(ko.length, r.findings.length + 1);
  assert.ok(ko[0].startsWith("줄,"));
  assert.ok(en[0].startsWith("line,"));
});
