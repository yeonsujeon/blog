/* index.html: 글 목록 렌더링 + 태그 필터 */

document.addEventListener("DOMContentLoaded", init);

async function init() {
  var toggleBtn = document.getElementById("theme-toggle");
  initThemeToggle(toggleBtn);

  var listContainer = document.getElementById("post-list-container");
  var tagFilterEl = document.getElementById("tag-filter");

  var posts;
  try {
    posts = await loadAllPosts();
  } catch (err) {
    listContainer.innerHTML = "";
    var errorEl = document.createElement("p");
    errorEl.className = "error-state";
    errorEl.textContent = err.message;
    listContainer.appendChild(errorEl);
    return;
  }

  var allTags = getAllTags(posts);
  var activeTag = new URLSearchParams(location.search).get("tag");

  function setActiveTag(tag) {
    activeTag = tag;
    var params = new URLSearchParams(location.search);
    if (tag) {
      params.set("tag", tag);
    } else {
      params.delete("tag");
    }
    var query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : ""));
    renderTagFilter(tagFilterEl, allTags, activeTag, setActiveTag);
    renderPostList(listContainer, posts, activeTag);
  }

  renderTagFilter(tagFilterEl, allTags, activeTag, setActiveTag);
  renderPostList(listContainer, posts, activeTag);
}

function getAllTags(posts) {
  var seen = new Set();
  posts.forEach(function (post) {
    post.tags.forEach(function (tag) {
      seen.add(tag);
    });
  });
  return Array.from(seen);
}

function renderTagFilter(el, tags, activeTag, onSelect) {
  el.innerHTML = "";
  if (tags.length === 0) return;

  var allItem = document.createElement("li");
  var allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "tag-pill" + (!activeTag ? " active" : "");
  allBtn.textContent = "전체";
  allBtn.addEventListener("click", function () {
    onSelect(null);
  });
  allItem.appendChild(allBtn);
  el.appendChild(allItem);

  tags.forEach(function (tag) {
    var item = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tag-pill" + (activeTag === tag ? " active" : "");
    btn.textContent = tag;
    btn.addEventListener("click", function () {
      onSelect(activeTag === tag ? null : tag);
    });
    item.appendChild(btn);
    el.appendChild(item);
  });
}

function renderPostList(container, posts, activeTag) {
  var filtered = activeTag
    ? posts.filter(function (post) {
        return post.tags.indexOf(activeTag) !== -1;
      })
    : posts;

  container.innerHTML = "";

  if (filtered.length === 0) {
    var emptyEl = document.createElement("p");
    emptyEl.className = "empty-state";
    emptyEl.textContent = "해당하는 글이 없습니다.";
    container.appendChild(emptyEl);
    return;
  }

  var list = document.createElement("ul");
  list.className = "post-list";

  filtered.forEach(function (post) {
    var item = document.createElement("li");
    item.className = "post-card";

    var titleEl = document.createElement("h2");
    titleEl.className = "post-card-title";
    var link = document.createElement("a");
    link.href = "post.html?post=" + encodeURIComponent(post.slug);
    link.textContent = post.title;
    titleEl.appendChild(link);

    var metaEl = document.createElement("p");
    metaEl.className = "post-card-meta";
    metaEl.textContent = formatDate(post.date);

    var excerptEl = document.createElement("p");
    excerptEl.className = "post-card-excerpt";
    excerptEl.textContent = post.excerpt;

    item.appendChild(titleEl);
    item.appendChild(metaEl);
    item.appendChild(excerptEl);

    if (post.tags.length) {
      var tagsEl = document.createElement("div");
      tagsEl.className = "post-card-tags";
      post.tags.forEach(function (tag) {
        var span = document.createElement("span");
        span.className = "tag-pill";
        span.textContent = tag;
        tagsEl.appendChild(span);
      });
      item.appendChild(tagsEl);
    }

    list.appendChild(item);
  });

  container.appendChild(list);
}
