// 예산안 점검 도구 만들기 (Claude, 2026-12-01): node design/tool-src/예산안_점검도구.build.js → node design/배치넣기.js 예산안_점검도구.html
// 계산·화면 코드의 원본은 본예산 길라잡이(D:\project\GitHub_Pages\budget\교행e의 본예산 길라잡이.html)의
//   <style id="jbtool-css">, <section id="jbtool">, '/* ===== 전북 예산도구' 스크립트 — 여기서는 그대로 복사만 한다(두 사이트 계산 결과 같게).
// 계산을 고칠 때: 본예산 HTML을 고친 뒤 이 파일을 다시 실행 → 배치넣기.js.
// 틀(공통 화면 스타일·brand-tool-2026 색 블록·안내띠·크레딧)은 원문공개율 도구 것을 빌림(첨부파일 변환기와 같은 방식).
const fs = require("fs"), path = require("path");
const design = path.join(__dirname, ".."), root = path.join(design, ".."), idxPath = path.join(root, "index.html");
const BUDGET = [path.join(root, "..", "..", "GitHub_Pages", "budget", "교행e의 본예산 길라잡이.html"), "D:/project/GitHub_Pages/budget/교행e의 본예산 길라잡이.html"].find(f => fs.existsSync(f)); // 폴더가 바로가기(링크)로 옮겨져도 찾게
const NAME = "예산안_점검도구.html", TITLE = "예산안 점검 (전북 예산도구)";
// 줄바꿈: 작업본은 CRLF(git autocrlf), 올라간 것은 LF → 읽을 때 LF로 맞춰 아래 정규식·split이 둘 다 되게 (2026-12-07)
const lf = t => t.replace(/\r\n/g, "\n");
const shell = lf(fs.readFileSync(path.join(design, "tools", "원문공개율_자체점검_도우미.html"), "utf8"));
const src = lf(fs.readFileSync(BUDGET, "utf8"));

function pick(re, what){ const m = src.match(re); if (!m) throw new Error("본예산 HTML에서 못 찾음: " + what); return m[0]; }
// 1) 색 변수(본예산 :root) + 도구 배치 CSS
const vars = pick(/:root\{[\s\S]*?\}/, ":root 색 변수");
let css = pick(/<style id="jbtool-css">[\s\S]*?<\/style>/, "jbtool-css")
  .replace('<style id="jbtool-css">', "").replace("</style>", "")
  .split(/\r?\n/).filter(l => !/^\.pick|^@media \(max-width:900px\)\{\.pick|^\.tb-|^@media \(max-width:760px\)\{\.tb-list|^\.jb-back/.test(l)).join("\n");
// 2) 화면(섹션): 숨김·제목·도구함 돌아가기 줄 빼기
let sec = pick(/<section id="jbtool" hidden>[\s\S]*?<\/section>/, "section#jbtool")
  .replace('<section id="jbtool" hidden>', '<section id="jbtool">')
  .replace(/\s*<p class="jb-back">[\s\S]*?<\/p>/, "")
  .replace(/\s*<div class="jb-head">[\s\S]*?<\/div>/, "");
// 3) 스크립트
const js = pick(/<script>\r?\n\/\* ===== 전북 예산도구[\s\S]*?<\/script>/, "전북 예산도구 스크립트");

const style = `<style id="jbtool-src">
/* 본예산 길라잡이 전북 예산도구와 같은 배치·색 변수 (복사본 — 원본은 본예산 HTML) */
${vars}
body{background:var(--bg);color:var(--ink);font:15px/1.65 "Pretendard","Malgun Gothic","맑은 고딕",system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
${css}
@media print{.brand-tool-strip,.brand-tool-footer,.design-author-credit,.wrap>header,#lib-fail{display:none!important}}
</style>
`;
const libs = '<script src="../lib/xlsx.full.min.js"></script>\n<script src="../lib/exceljs.min.js"></script>\n';
const libCheck = (shell.match(/<script>\/\* 라이브러리는 사이트 안[\s\S]*?<\/script>/) || [""])[0].replace('(["XLSX"])', '(["XLSX","ExcelJS"])');
if (!libCheck.includes("ExcelJS")) throw new Error("원문공개율 라이브러리 확인 줄 구조가 바뀜");

const head = shell.slice(0, shell.indexOf("<body"))
  .replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`)
  .replace(/<style id="tool-layout-2026">[\s\S]*?<\/style>\r?\n?/, "")
  .replace(/<script src="\.\.\/lib\/[^"]*"><\/script>\r?\n?/g, "")
  .replace(/<script>\/\* 라이브러리는 사이트 안[\s\S]*?<\/script>\r?\n?/, "");
const strip = shell.match(/<div class="brand-tool-strip[^"]*">[\s\S]*?<\/div>\r?\n/)[0]
  .replace(/ tl-merge/, "").replace(/<strong>[^<]*<\/strong>/, `<strong>${TITLE}</strong>`);
const credit = shell.slice(shell.indexOf('<footer class="design-author-credit"'));
if (!strip || credit.length > 2000) throw new Error("원문공개율 틀 구조가 바뀜 — 확인 필요");

const body = `<div class="wrap">
<header>
  <h1>예산안 점검</h1>
  <p>전북교육청 공문의 학교기본운영비·통합교부사업비(구 총액배분사업비) 현황 엑셀로 우리 학교 배분액과 지침 편성액(도서구입비·학생자치경비 등)을 계산해요.</p>
</header>
${sec}
</div>
`;
const html = head + style + libs + libCheck + "\n<body class=\"jb-on\">" + strip + body + js + "\n" + credit;
fs.writeFileSync(path.join(design, "tools", NAME), html);
bumpToolV(idxPath);
console.log("만듦:", NAME, html.length);

function bumpToolV(idxPath){let idx=fs.readFileSync(idxPath,"utf8");const v=new Date(Date.now()+324e5).toISOString().replace(/[-:T]/g,"").slice(0,12);const re=/window.TOOL_V='[^']*'/;if(!re.test(idx))throw new Error("index.html에 TOOL_V 없음");fs.writeFileSync(idxPath,idx.replace(re,"window.TOOL_V='"+v+"'"));console.log("TOOL_V:",v);}
