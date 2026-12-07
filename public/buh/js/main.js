(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};

  function t(key) {
    return window.I18N && typeof window.I18N.t === "function" ? window.I18N.t(key) : "";
  }

  function digitsPhone(phone) {
    return String(phone || "").replace(/\D/g, "");
  }

  function waLink(text) {
    var num = digitsPhone(cfg.whatsapp || cfg.phone);
    var base = "https://wa.me/" + num;
    if (text) base += "?text=" + encodeURIComponent(text);
    return base;
  }

  function telLink() {
    return "tel:+" + digitsPhone(cfg.phone);
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function setText(sel, value) {
    $all(sel).forEach(function (el) {
      el.textContent = value;
    });
  }

  function setHref(sel, href) {
    $all(sel).forEach(function (el) {
      el.setAttribute("href", href);
    });
  }

  function showIf(sel, condition) {
    $all(sel).forEach(function (el) {
      el.hidden = !condition;
    });
  }

  /* ——— Bind config to DOM ——— */
  function applyConfig() {
    if (cfg.fullName) setText("[data-config='fullName']", cfg.fullName);
    if (cfg.shortName) setText("[data-config='shortName']", cfg.shortName);
    setText("[data-config='role']", t("config.role") || cfg.role || "");
    setText("[data-config='tagline']", t("config.tagline") || cfg.tagline || "");
    if (cfg.copyrightOrg) setText("[data-config='copyrightOrg']", cfg.copyrightOrg);
    if (cfg.year) setText("[data-config='year']", String(cfg.year));

    var hasPhone = Boolean(cfg.phone);
    showIf("[data-show='phone']", hasPhone);
    if (hasPhone) {
      setText("[data-config='phone']", cfg.phone);
      setHref("[data-config-href='phone']", telLink());
    }

    setHref("[data-config-href='whatsapp']", waLink());
    setHref(
      "[data-config-href='whatsapp-consult']",
      waLink(t("wa.consult") || "Здравствуйте! Хочу получить консультацию по бухгалтерским/налоговым вопросам.")
    );

    var igUser = String(cfg.instagram || "").replace(/^@/, "").trim();
    var hasInstagram = Boolean(igUser);
    showIf("[data-show='instagram']", hasInstagram);
    if (hasInstagram) {
      var igUrl = "https://www.instagram.com/" + igUser + "/";
      setText("[data-config='instagram']", "@" + igUser);
      setHref("[data-config-href='instagram']", igUrl);
    }

    var ttUser = String(cfg.tiktok || "").replace(/^@/, "").trim();
    var hasTiktok = Boolean(ttUser);
    showIf("[data-show='tiktok']", hasTiktok);
    if (hasTiktok) {
      var ttUrl = "https://www.tiktok.com/@" + ttUser;
      setText("[data-config='tiktok']", "@" + ttUser);
      setHref("[data-config-href='tiktok']", ttUrl);
    }

    var hasEmail = Boolean(cfg.email);
    showIf("[data-show='email']", hasEmail);
    if (hasEmail) {
      setText("[data-config='email']", cfg.email);
      setHref("[data-config-href='email']", "mailto:" + cfg.email);
    }

    var officeAddress = String(cfg.officeAddress || "").trim();
    var hasOffice = Boolean(officeAddress);
    showIf("[data-show='officeAddress']", hasOffice);
    if (hasOffice) {
      setText("[data-config='officeAddress']", officeAddress);
      if (cfg.mapUrl) setHref("[data-config-href='map']", cfg.mapUrl);
    }

    renderNews();

    var hasCity = Boolean(cfg.city);
    showIf("[data-show='city']", hasCity);
    if (hasCity) setText("[data-config='city']", t("config.city") || cfg.city);

    var about = cfg.about || {};
    var bioEl = $("[data-config='aboutBio']");
    var noteEl = $("[data-about-placeholder]");
    var introEl = $("[data-about-intro]");
    var bioParagraphs = [];
    var i;
    var translated;
    if (Array.isArray(about.bio)) {
      for (i = 0; i < about.bio.length; i++) {
        translated = t("about.bio." + i);
        bioParagraphs.push(translated || String(about.bio[i] || "").trim());
      }
      bioParagraphs = bioParagraphs.filter(Boolean);
    } else if (about.bio) {
      bioParagraphs = String(about.bio)
        .split(/\n\s*\n/)
        .map(function (p) {
          return p.trim();
        })
        .filter(Boolean);
    }
    if (bioEl) {
      if (bioParagraphs.length) {
        bioEl.hidden = false;
        bioEl.innerHTML = "";
        bioParagraphs.forEach(function (text, idx) {
          var p = document.createElement("p");
          p.textContent = text;
          if (idx === 0) p.className = "about-bio-lead";
          bioEl.appendChild(p);
        });
        if (noteEl) noteEl.hidden = true;
        if (introEl) introEl.hidden = true;
      } else {
        bioEl.hidden = true;
        bioEl.innerHTML = "";
        if (noteEl) noteEl.hidden = false;
        if (introEl) introEl.hidden = false;
      }
    }

    var factsList = $("[data-config='aboutFacts']");
    if (factsList) {
      factsList.innerHTML = "";
      var facts = Array.isArray(about.facts) ? about.facts.filter(Boolean) : [];
      if (facts.length) {
        facts.forEach(function (fact, idx) {
          var li = document.createElement("li");
          li.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
          li.querySelector("span").textContent = t("about.fact." + idx) || fact;
          factsList.appendChild(li);
        });
        factsList.hidden = false;
      } else {
        factsList.hidden = true;
      }
    }
  }

  function formatNewsDate(iso) {
    if (!iso) return "";
    var parts = String(iso).split("-");
    if (parts.length < 3) return iso;
    var monthNum = parseInt(parts[1], 10);
    var month = t("month." + monthNum) || "";
    var day = parseInt(parts[2], 10);
    var lang = window.I18N && window.I18N.getLang ? window.I18N.getLang() : "ru";
    if (lang === "en") {
      return month + " " + day + ", " + parts[0];
    }
    return day + " " + month + " " + parts[0];
  }

  function renderNews() {
    var feed = $("[data-config='newsFeed']");
    if (!feed) return;
    feed.innerHTML = "";
    var posts = Array.isArray(cfg.news) ? cfg.news.filter(Boolean).slice(0, 3) : [];
    if (!posts.length) {
      feed.innerHTML =
        '<p class="news-empty">' +
        (t("news.empty") ||
          "Свежие публикации появятся здесь. Пока можно смотреть ленту в Instagram.") +
        "</p>";
      return;
    }
    posts.forEach(function (post, index) {
      var href = post.url || (cfg.instagram ? "https://www.instagram.com/" + cfg.instagram + "/" : "#");
      var imgBase = post.image || "";
      var article = document.createElement("a");
      article.className = "news-card reveal" + (index ? " reveal-delay-" + Math.min(index, 3) : "");
      article.href = href;
      article.target = "_blank";
      article.rel = "noopener noreferrer";
      article.innerHTML =
        '<div class="news-card__media">' +
        (imgBase
          ? '<picture><source srcset="' +
            imgBase +
            '.webp" type="image/webp" /><img src="' +
            imgBase +
            '.jpg" alt="" width="720" height="1280" loading="lazy" /></picture>'
          : "") +
        '<span class="news-card__badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg></span>' +
        "</div>" +
        '<div class="news-card__body">' +
        (post.date ? '<time datetime="' + post.date + '">' + formatNewsDate(post.date) + "</time>" : "") +
        "<p></p>" +
        '<span class="news-card__more">' +
        (t("news.more") || "Смотреть в Instagram") +
        "</span>" +
        "</div>";
      var p = article.querySelector(".news-card__body p");
      if (p) {
        p.textContent =
          t("news." + index) || post.caption || t("news.fallback") || "Публикация в Instagram";
      }
      feed.appendChild(article);
    });
  }

  function headerOffset() {
    var raw = getComputedStyle(document.documentElement).getPropertyValue("--header-h");
    var n = parseFloat(raw);
    return isNaN(n) ? 72 : n;
  }

  function revealIn(root) {
    if (!root) return;
    var scope = root.classList && root.classList.contains("reveal") ? root : null;
    if (scope) scope.classList.add("is-visible");
    $all(".reveal", root).forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function scrollToTarget(target) {
    if (!target) return;
    revealIn(target.closest("section") || target);
    revealIn(target);
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  /* ——— Header scroll + mobile menu ——— */
  function initHeader() {
    var header = $(".site-header");
    var toggle = $(".menu-toggle");
    var nav = $("#site-nav");
    if (!header) return;

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      if (!toggle || !nav) return;
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? t("menu.close") || "Закрыть меню" : t("menu.open") || "Открыть меню"
      );
      document.body.style.overflow = open ? "hidden" : "";
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        setMenu(!nav.classList.contains("is-open"));
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setMenu(false);
      });
    }

    $all('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href");
        if (!href || href === "#" || href === "#top") {
          if (href === "#top") {
            e.preventDefault();
            setMenu(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
          return;
        }
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        setMenu(false);
        requestAnimationFrame(function () {
          scrollToTarget(target);
          if (history.replaceState) history.replaceState(null, "", href);
        });
      });
    });
  }

  /* ——— Reveal on scroll ——— */
  function initReveal() {
    var items = $all(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach(function (el) {
      io.observe(el);
    });

    if (location.hash) {
      var hashed = document.querySelector(location.hash);
      if (hashed) {
        revealIn(hashed.closest("section") || hashed);
        requestAnimationFrame(function () {
          scrollToTarget(hashed);
        });
      }
    }
  }

  /* ——— ИП / ТОО tabs ——— */
  function initServiceTabs() {
    var tabs = $all('[role="tab"]', $("#services"));
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("aria-controls");
        tabs.forEach(function (t) {
          t.setAttribute("aria-selected", t === tab ? "true" : "false");
        });
        $all('[role="tabpanel"]', $("#services")).forEach(function (panel) {
          panel.hidden = panel.id !== target;
        });
      });
    });
  }

  /* ——— Forms → WhatsApp ——— */
  function buildMessage(form) {
    var data = new FormData(form);
    var lines = [];
    var title = form.getAttribute("data-wa-title") || "Заявка с сайта";
    lines.push(title);
    lines.push("");
    data.forEach(function (value, key) {
      if (String(value).trim()) {
        var label = form.querySelector('[name="' + key + '"]');
        var nice =
          (label && label.getAttribute("data-label")) ||
          (label && label.getAttribute("aria-label")) ||
          key;
        lines.push(nice + ": " + String(value).trim());
      }
    });
    return lines.join("\n");
  }

  function initForms() {
    $all("form[data-wa-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        var msg = buildMessage(form);
        window.open(waLink(msg), "_blank", "noopener,noreferrer");
      });
    });
  }

  /* ——— Back to top ——— */
  function initBackTop() {
    var btn = $(".back-top");
    if (!btn) return;

    function sync() {
      btn.classList.toggle("is-visible", window.scrollY > 500);
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ——— Current year fallback ——— */
  function initYear() {
    if (!cfg.year) setText("[data-config='year']", String(new Date().getFullYear()));
  }

  function refreshLocalized() {
    applyConfig();
    initYear();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.I18N && typeof window.I18N.init === "function") {
      window.I18N.init();
    }
    refreshLocalized();
    initHeader();
    initReveal();
    initServiceTabs();
    initForms();
    initBackTop();
  });

  document.addEventListener("buh:langchange", function () {
    refreshLocalized();
  });
})();
