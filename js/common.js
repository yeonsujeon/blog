/* 다크모드, 마크다운 매니페스트/프론트매터 처리 등 index.html·post.html 공통 유틸 */

var THEME_KEY = "blog-theme";

function getStoredTheme() {
  return localStorage.getItem(THEME_KEY);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

/* head 인라인 스크립트가 이미 초기 테마를 적용해 두므로,
   여기서는 토글 버튼에 현재 상태를 반영하고 클릭 이벤트만 연결한다. */
function initThemeToggle(button) {
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  function updateButton() {
    var isDark = currentTheme() === "dark";
    button.textContent = isDark ? "☀️" : "🌙";
    button.setAttribute(
      "aria-label",
      isDark ? "라이트 모드로 전환" : "다크 모드로 전환"
    );
  }

  updateButton();
  button.addEventListener("click", function () {
    setTheme(currentTheme() === "dark" ? "light" : "dark");
    updateButton();
  });
}

/* ---------- 마크다운 파일 fetch ---------- */

async function fetchManifest() {
  var res = await fetch("posts/index.json");
  if (!res.ok) {
    throw new Error("글 목록(posts/index.json)을 불러오지 못했습니다.");
  }
  return res.json();
}

/* ---------- 프론트매터 파서 ---------- */

function parseFrontmatter(raw) {
  var match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!match) {
    return { meta: {}, body: raw };
  }

  var meta = {};
  var lines = match[1].split(/\r?\n/);

  lines.forEach(function (line) {
    var idx = line.indexOf(":");
    if (idx === -1) return;

    var key = line.slice(0, idx).trim();
    var value = line.slice(idx + 1).trim();

    if (!key) return;

    if (
      value.length >= 2 &&
      ((value[0] === '"' && value[value.length - 1] === '"') ||
        (value[0] === "'" && value[value.length - 1] === "'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key === "tags") {
      value = value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .split(",")
        .map(function (t) {
          return t.trim().replace(/^["']|["']$/g, "");
        })
        .filter(Boolean);
    }

    meta[key] = value;
  });

  var body = raw.slice(match[0].length);
  return { meta: meta, body: body };
}

/* ---------- 날짜 / 요약 유틸 ---------- */

function formatDate(dateStr) {
  if (!dateStr) return "";
  var date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function makeExcerpt(body, maxLength) {
  maxLength = maxLength || 150;
  var text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

/* ---------- 글 목록 / 개별 글 로딩 ---------- */

async function loadPost(filename) {
  var res = await fetch("posts/" + filename);
  if (!res.ok) {
    throw new Error("글을 찾을 수 없습니다: " + filename);
  }
  var raw = await res.text();
  var parsed = parseFrontmatter(raw);
  var meta = parsed.meta;
  var slug = filename.replace(/\.md$/, "");

  return {
    slug: slug,
    file: filename,
    title: meta.title || slug,
    date: meta.date || "",
    tags: meta.tags || [],
    excerpt: meta.excerpt || makeExcerpt(parsed.body),
    body: parsed.body,
  };
}

async function loadAllPosts() {
  var files = await fetchManifest();
  var posts = await Promise.all(files.map(loadPost));
  posts.sort(function (a, b) {
    if (a.date < b.date) return 1;
    if (a.date > b.date) return -1;
    return 0;
  });
  return posts;
}
