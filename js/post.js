/* post.html: 쿼리 파라미터로 글을 식별해 fetch 후 렌더링 */

document.addEventListener("DOMContentLoaded", init);

async function init() {
  var toggleBtn = document.getElementById("theme-toggle");
  initThemeToggle(toggleBtn);

  var container = document.getElementById("post-container");
  var slug = new URLSearchParams(location.search).get("post");

  if (!slug) {
    renderError(container, "글을 지정하는 파라미터가 없습니다. 목록으로 돌아가 다시 시도해 주세요.");
    return;
  }

  var files;
  try {
    files = await fetchManifest();
  } catch (err) {
    renderError(container, err.message);
    return;
  }

  var filename = slug + ".md";
  if (files.indexOf(filename) === -1) {
    renderError(container, "존재하지 않는 글입니다: " + slug);
    return;
  }

  var post;
  try {
    post = await loadPost(filename);
  } catch (err) {
    renderError(container, err.message);
    return;
  }

  renderPost(container, post);
}

function renderError(container, message) {
  container.innerHTML = "";
  var p = document.createElement("p");
  p.className = "error-state";
  p.textContent = message;
  container.appendChild(p);
}

function renderPost(container, post) {
  document.title = post.title + " - 블로그";
  container.innerHTML = "";

  var header = document.createElement("div");
  header.className = "post-header";

  var titleEl = document.createElement("h1");
  titleEl.className = "post-title";
  titleEl.textContent = post.title;

  var metaEl = document.createElement("p");
  metaEl.className = "post-meta";
  metaEl.textContent = formatDate(post.date);

  header.appendChild(titleEl);
  header.appendChild(metaEl);

  if (post.tags.length) {
    var tagsEl = document.createElement("div");
    tagsEl.className = "post-tags";
    post.tags.forEach(function (tag) {
      var span = document.createElement("span");
      span.className = "tag-pill";
      span.textContent = tag;
      tagsEl.appendChild(span);
    });
    header.appendChild(tagsEl);
  }

  var articleEl = document.createElement("article");
  articleEl.className = "post-content";
  articleEl.innerHTML = marked.parse(post.body);

  container.appendChild(header);
  container.appendChild(articleEl);
}
