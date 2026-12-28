(function () {
  const BLOGGER_FEED_URL =
    "https://apnasarkariresulthindi2026.blogspot.com/feeds/posts/default?alt=json&max-results=18";
  const SAVED_KEY = "sr_hindi_saved_ids_v1";
  const THEME_KEY = "sr_hindi_theme_v1";

  let allItems = Array.isArray(window.SR_ITEMS) ? window.SR_ITEMS.slice() : [];
  let activeCategory = "all";
  let searchQuery = "";
  let currentModalItem = null;

  const categories = Array.isArray(window.SR_CATEGORIES) ? window.SR_CATEGORIES : [];
  const catLabelMap = {};
  categories.forEach((c) => {
    catLabelMap[c.id] = c.label;
  });

  function loadSavedIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveIds(ids) {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
    } catch {
      // ignore storage errors
    }
    updateSavedCount();
  }

  function updateSavedCount() {
    const badge = document.getElementById("savedCount");
    if (badge) badge.textContent = String(loadSavedIds().length);
  }

  function toggleSave(id) {
    const ids = loadSavedIds();
    const idx = ids.indexOf(id);
    if (idx >= 0) ids.splice(idx, 1);
    else ids.push(id);
    saveIds(ids);
    return idx < 0;
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (ch) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function mapBloggerLabelToCategory(label) {
    const l = String(label || "").toLowerCase();
    if (l.includes("result")) return "result";
    if (l.includes("admit")) return "admit-card";
    if (l.includes("job")) return "latest-job";
    if (l.includes("answer")) return "answer-key";
    if (l.includes("syllabus")) return "syllabus";
    if (l.includes("admission")) return "admission";
    if (l.includes("yojana") || l.includes("scheme") || l.includes("ayushman") || l.includes("kamal")) return "yojana";
    return "latest-job";
  }

  function renderTicker() {
    const el = document.getElementById("tickerInner");
    if (!el) return;
    const yojanaPicks = allItems.filter((it) => it.highlight && it.category === "yojana");
    const otherPicks = allItems.filter((it) => it.highlight && it.category !== "yojana");
    const picks = yojanaPicks.concat(otherPicks).slice(0, 8);
    const list = picks.length ? picks : allItems.slice(0, 8);
    el.innerHTML = "";
    list.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `● ${item.title}`;
      btn.addEventListener("click", () => openDetailModal(item));
      el.appendChild(btn);
    });
  }

  function renderQuickGrid() {
    const grid = document.getElementById("quickGrid");
    if (!grid) return;
    const yojanaPicks = allItems.filter((it) => it.highlight && it.category === "yojana");
    const otherPicks = allItems.filter((it) => it.highlight && it.category !== "yojana");
    const picks = yojanaPicks.concat(otherPicks).slice(0, 8);
    const fill = picks.length >= 8 ? picks : allItems.slice(0, 8);
    grid.innerHTML = "";
    fill.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sr-qcard qc-${idx % 8}`;
      btn.innerHTML = `<span>${escapeHtml(item.title)}</span><small>${escapeHtml(item.org)}</small>`;
      btn.addEventListener("click", () => openDetailModal(item));
      grid.appendChild(btn);
    });
  }

  function matchesFilter(item, catId) {
    if (catId !== "all" && item.category !== catId) return false;
    if (!searchQuery) return true;
    const hay = `${item.title} ${item.org} ${item.summary} ${catLabelMap[item.category] || ""}`.toLowerCase();
    return hay.includes(searchQuery.toLowerCase());
  }

  function renderCategories() {
    const grid = document.getElementById("categoryGrid");
    const status = document.getElementById("filterStatus");
    if (!grid) return;

    const visibleCats =
      activeCategory === "all"
        ? categories
        : categories.filter((c) => c.id === activeCategory);

    let totalMatches = 0;
    grid.innerHTML = "";

    visibleCats.forEach((cat) => {
      const items = allItems.filter((it) => matchesFilter(it, cat.id));
      totalMatches += items.length;

      const box = document.createElement("section");
      const isWide = visibleCats.length === 1 || cat.id === "yojana";
      box.className = "sr-cat-box" + (isWide ? " single-wide" : "");

      const head = document.createElement("div");
      head.className = "sr-cat-head";
      head.textContent = cat.label;
      box.appendChild(head);

      const ul = document.createElement("ul");
      ul.className = "sr-cat-list";

      if (!items.length) {
        const li = document.createElement("li");
        li.className = "sr-cat-empty";
        li.textContent = searchQuery
          ? "इस खोज से जुड़ा कोई अपडेट नहीं मिला।"
          : "जल्द ही नए अपडेट जोड़े जाएंगे।";
        ul.appendChild(li);
      } else {
        const limit = activeCategory === "all" && !searchQuery ? 6 : 50;
        items.slice(0, limit).forEach((item) => {
          const li = document.createElement("li");
          li.className = "sr-cat-item";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sr-item-btn";
          btn.textContent = item.title;
          btn.addEventListener("click", () => openDetailModal(item));
          li.appendChild(btn);

          const meta = document.createElement("div");
          meta.className = "sr-item-meta";
          meta.innerHTML = `<span class="sr-org-tag">${escapeHtml(item.org)}</span>${
            item.isLivePost ? '<span class="sr-new-tag">BLOG</span>' : ""
          }`;
          li.appendChild(meta);
          ul.appendChild(li);
        });
      }

      box.appendChild(ul);

      if (activeCategory === "all" && items.length > 0) {
        const foot = document.createElement("div");
        foot.className = "sr-cat-foot";
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "sr-more-btn";
        moreBtn.textContent = "सभी देखें »";
        moreBtn.addEventListener("click", () => setCategory(cat.id));
        foot.appendChild(moreBtn);
        box.appendChild(foot);
      }

      grid.appendChild(box);
    });

    if (status) {
      if (searchQuery || activeCategory !== "all") {
        status.hidden = false;
        const label = activeCategory === "all" ? "सभी श्रेणियां" : catLabelMap[activeCategory];
        status.textContent = searchQuery
          ? `"${searchQuery}" के लिए ${totalMatches} परिणाम (${label})`
          : `दिखा रहा है: ${label} (${totalMatches} लिंक)`;
      } else {
        status.hidden = true;
      }
    }
  }

  function setCategory(catId) {
    activeCategory = catId;
    document.querySelectorAll(".sr-nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === catId);
    });
    renderCategories();
    const grid = document.getElementById("categoryGrid");
    if (grid && catId !== "all") {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openDetailModal(item) {
    currentModalItem = item;
    const modal = document.getElementById("detailModal");
    const badge = document.getElementById("modalCatBadge");
    const title = document.getElementById("modalTitle");
    const body = document.getElementById("modalBody");
    const official = document.getElementById("modalOfficialLink");
    const blogLink = document.getElementById("modalBlogLink");
    const saveBtn = document.getElementById("modalSaveBtn");
    const waShare = document.getElementById("modalWaShare");

    if (!modal || !badge || !title || !body || !official || !saveBtn || !waShare) return;

    badge.textContent = catLabelMap[item.category] || item.org;
    title.textContent = item.title;
    official.href = item.officialUrl;

    if (blogLink) {
      const blogLabelMap = {
        result: "Result",
        "admit-card": "Admit Card",
        "latest-job": "Latest Job",
        "answer-key": "Answer Key",
        syllabus: "Syllabus",
        admission: "Admission",
      };
      if (item.isLivePost) {
        blogLink.href = item.officialUrl;
      } else if (blogLabelMap[item.category]) {
        blogLink.href =
          "https://apnasarkariresulthindi2026.blogspot.com/search/label/" +
          encodeURIComponent(blogLabelMap[item.category]);
      } else {
        blogLink.href = "https://apnasarkariresulthindi2026.blogspot.com/";
      }
    }

    const stepsHtml =
      Array.isArray(item.steps) && item.steps.length
        ? `<h4>कैसे जांचें / आवेदन करें</h4><ol>${item.steps
            .map((s) => `<li>${escapeHtml(s)}</li>`)
            .join("")}</ol>`
        : "";
    const docsHtml =
      Array.isArray(item.docs) && item.docs.length
        ? `<h4>जरूरी जानकारी / दस्तावेज़</h4><ul>${item.docs
            .map((d) => `<li>${escapeHtml(d)}</li>`)
            .join("")}</ul>`
        : "";

    body.innerHTML = `
      <p>${escapeHtml(item.summary)}</p>
      <table class="sr-detail-table">
        <tr><th>विभाग / संस्था</th><td>${escapeHtml(item.org)}</td></tr>
        <tr><th>श्रेणी</th><td>${escapeHtml(catLabelMap[item.category] || "")}</td></tr>
        <tr><th>आधिकारिक लिंक</th><td><a href="${escapeHtml(item.officialUrl)}" target="_blank" rel="noopener">${escapeHtml(item.officialUrl)}</a></td></tr>
      </table>
      ${stepsHtml}
      ${docsHtml}
    `;

    const isSaved = loadSavedIds().includes(item.id);
    saveBtn.textContent = isSaved ? "★ सेव हो चुका (हटाएं)" : "☆ सेव करें";

    const shareText = encodeURIComponent(
      `${item.title}\nआधिकारिक लिंक: ${item.officialUrl}\n(अपना सरकारी रिजल्ट हिंदी: https://darkshanu.github.io/sarkari-result-hindi/)`
    );
    waShare.href = `https://api.whatsapp.com/send?text=${shareText}`;

    modal.hidden = false;
  }

  function closeDetailModal() {
    const modal = document.getElementById("detailModal");
    if (modal) modal.hidden = true;
    currentModalItem = null;
  }

  function openSavedModal() {
    const modal = document.getElementById("savedModal");
    const body = document.getElementById("savedListBody");
    if (!modal || !body) return;

    const ids = loadSavedIds();
    const savedItems = allItems.filter((it) => ids.includes(it.id));

    if (!savedItems.length) {
      body.innerHTML =
        '<p class="sr-cat-empty">अभी कोई लिंक सेव नहीं किया गया है। किसी भी कार्ड को खोलकर "☆ सेव करें" दबाएं।</p>';
    } else {
      body.innerHTML = "";
      const ul = document.createElement("ul");
      ul.className = "sr-cat-list";
      savedItems.forEach((item) => {
        const li = document.createElement("li");
        li.className = "sr-cat-item";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sr-item-btn";
        btn.textContent = item.title;
        btn.addEventListener("click", () => {
          modal.hidden = true;
          openDetailModal(item);
        });
        li.appendChild(btn);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    modal.hidden = false;
  }

  function setupAgeCalculator() {
    const dobEl = document.getElementById("dobInput");
    const asOfEl = document.getElementById("asOfInput");
    const btn = document.getElementById("calcAgeBtn");
    const out = document.getElementById("ageResult");
    if (!dobEl || !asOfEl || !btn || !out) return;

    const today = new Date().toISOString().split("T")[0];
    asOfEl.value = today;

    btn.addEventListener("click", () => {
      if (!dobEl.value || !asOfEl.value) {
        out.hidden = false;
        out.textContent = "कृपया जन्म तिथि और गणना तिथि दोनों चुनें।";
        return;
      }
      const d1 = new Date(dobEl.value + "T00:00:00");
      const d2 = new Date(asOfEl.value + "T00:00:00");
      if (d2 < d1) {
        out.hidden = false;
        out.textContent = "गणना तिथि जन्म तिथि से बड़ी होनी चाहिए।";
        return;
      }
      let years = d2.getFullYear() - d1.getFullYear();
      let months = d2.getMonth() - d1.getMonth();
      let days = d2.getDate() - d1.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }

      out.hidden = false;
      out.textContent = `आपकी सटीक उम्र: ${years} वर्ष, ${months} महीने, ${days} दिन`;
    });
  }

  function setupTheme() {
    const btn = document.getElementById("themeBtn");
    const apply = (mode) => {
      document.documentElement.setAttribute("data-theme", mode);
      if (btn) btn.textContent = mode === "dark" ? "☀️ लाइट" : "🌙 डार्क";
    };
    let saved = "light";
    try {
      saved = localStorage.getItem(THEME_KEY) || "light";
    } catch {
      saved = "light";
    }
    apply(saved);
    if (btn) {
      btn.addEventListener("click", () => {
        const next =
          document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // ignore
        }
        apply(next);
      });
    }
  }

  // Live Blogger feed sync via JSONP (avoids cross-origin CORS errors on GitHub Pages)
  function trySyncBloggerFeed() {
    const pill = document.getElementById("bloggerSyncStatus");
    const cbName = "__srBloggerFeedCb_" + Date.now();
    const script = document.createElement("script");
    let settled = false;

    const cleanup = () => {
      try {
        delete window[cbName];
      } catch {
        window[cbName] = undefined;
      }
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    window[cbName] = function (data) {
      if (settled) return;
      settled = true;
      cleanup();

      const entries = data && data.feed && Array.isArray(data.feed.entry) ? data.feed.entry : [];
      if (!entries.length) return;
      const existingTitles = new Set(allItems.map((i) => i.title.trim().toLowerCase()));
      let added = 0;

      entries.forEach((entry, idx) => {
        const title = entry.title && entry.title.$t ? entry.title.$t.trim() : "";
        if (!title || existingTitles.has(title.toLowerCase())) return;
        const altLink = Array.isArray(entry.link)
          ? entry.link.find((l) => l.rel === "alternate")
          : null;
        if (!altLink || !altLink.href) return;
        const firstTerm =
          Array.isArray(entry.category) && entry.category[0] ? entry.category[0].term : "Job";

        allItems.unshift({
          id: `blog-${idx}-${title.slice(0, 12)}`,
          category: mapBloggerLabelToCategory(firstTerm),
          org: "Blogger हिंदी",
          title,
          officialUrl: altLink.href,
          highlight: false,
          isLivePost: true,
          summary: "अपना सरकारी रिजल्ट हिंदी ब्लॉग पर प्रकाशित गाइड लेख। पूरा विवरण पढ़ने के लिए नीचे आधिकारिक लिंक खोलें।",
          steps: ["नीचे दिए गए लिंक पर क्लिक करके पूरा हिंदी लेख पढ़ें।"],
          docs: [],
        });
        added += 1;
      });

      if (added > 0) {
        if (pill) pill.hidden = false;
        renderCategories();
      }
    };

    script.src = BLOGGER_FEED_URL.replace("alt=json", "alt=json-in-script") + "&callback=" + cbName;
    script.async = true;
    script.onerror = function () {
      if (settled) return;
      settled = true;
      cleanup();
    };
    document.head.appendChild(script);
  }

  function init() {
    setupTheme();
    updateSavedCount();
    renderTicker();
    renderQuickGrid();
    renderCategories();
    setupAgeCalculator();

    document.querySelectorAll(".sr-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => setCategory(btn.dataset.filter || "all"));
    });

    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    if (searchInput && clearBtn) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim();
        clearBtn.hidden = !searchQuery;
        renderCategories();
      });
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        clearBtn.hidden = true;
        renderCategories();
      });
    }

    document.getElementById("savedBtn")?.addEventListener("click", openSavedModal);
    document.getElementById("modalSaveBtn")?.addEventListener("click", () => {
      if (!currentModalItem) return;
      const nowSaved = toggleSave(currentModalItem.id);
      const saveBtn = document.getElementById("modalSaveBtn");
      if (saveBtn) saveBtn.textContent = nowSaved ? "★ सेव हो चुका (हटाएं)" : "☆ सेव करें";
    });

    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeDetailModal);
    });
    document.querySelectorAll("[data-close-saved]").forEach((el) => {
      el.addEventListener("click", () => {
        const m = document.getElementById("savedModal");
        if (m) m.hidden = true;
      });
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        closeDetailModal();
        const sm = document.getElementById("savedModal");
        if (sm) sm.hidden = true;
      }
    });

    trySyncBloggerFeed();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
