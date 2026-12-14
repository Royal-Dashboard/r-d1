/* Bootstrap shared by every page */
(function () {
  "use strict";
  function showSplash() {
    const navigation =
      window.performance && performance.getEntriesByType
        ? performance.getEntriesByType("navigation")[0]
        : null;
    const isRefresh = navigation && navigation.type === "reload";
    const isFirstVisit = !sessionStorage.getItem("lr_splash_seen");
    if (!isFirstVisit && !isRefresh) return;
    sessionStorage.setItem("lr_splash_seen", "1");
    if (document.getElementById("portalSplash")) return;
    const splash = document.createElement("div");
    splash.id = "portalSplash";
    splash.className = "portal-splash";
    splash.innerHTML =
      '<img src="le-royal-logo.png" alt="Le Royal Amman"><span class="splash-spinner"></span><strong>' +
      (currentLang === "ar" ? "جارٍ تحميل البوابة..." : "LOADING PORTAL...") +
      "</strong>";
    document.body.appendChild(splash);
    setTimeout(function () {
      splash.classList.add("is-hidden");
      setTimeout(function () {
        splash.remove();
      }, 350);
    }, 700);
  }
  function currentPage() {
    return document.body.dataset.page || "index";
  }

  function renderAccessDenied() {
    const view = document.getElementById("view");
    view.innerHTML =
      ui.head({
        eyebrow: t("departments"),
        title: t("accessDenied"),
        subtitle: t("accessDeniedText"),
      }) +
      '<section class="card"><div class="card-body">' +
      ui.empty({
        icon: "fa-lock",
        title: t("accessDenied"),
        text: t("accessDeniedText"),
        action:
          '<a class="btn primary" href="settings.html"><i class="fa-solid fa-sliders"></i><span>' +
          esc(t("goToSettings")) +
          "</span></a>",
      }) +
      "</div></section>";
  }

  function renderLogin() {
    const view =
      document.getElementById("view") || document.getElementById("app");
    const params = new URLSearchParams(location.search);
    const role = params.get("role") || "it";
    const roles = ["hr", "it", "fo"];
    view.innerHTML =
      '<div class="login-shell"><div class="login-card">' +
      '<div class="login-brand"><img src="le-royal-logo.png" alt="Le Royal Amman"><p class="eyebrow">' +
      esc(t("departmentLogin")) +
      "</p><h1>" +
      esc(t("secureDepartmentAccess")) +
      "</h1><p>" +
      esc(t("loginSubtitle")) +
      "</p></div>" +
      '<div class="login-departments">' +
      roles
        .map(function (r) {
          return (
            '<button class="login-dept ' +
            (role === r ? "active" : "") +
            '" data-login-role="' +
            r +
            '"><i class="fa-solid ' +
            (r === "hr"
              ? "fa-user-tie"
              : r === "it"
                ? "fa-laptop-code"
                : "fa-chart-line") +
            '"></i><span>' +
            esc(t(r === "fo" ? "operations" : r)) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>" +
      '<form id="loginForm"><div class="field"><label>' +
      esc(t("displayName")) +
      '</label><input class="input" name="name" required placeholder="' +
      esc(t("loginNamePlaceholder")) +
      '"></div><div class="field"><label>' +
      esc(t("password")) +
      '</label><div class="password-field"><input class="input" id="loginPassword" name="password" type="password" required placeholder="' +
      esc(t("passwordPlaceholder")) +
      '"><button class="password-toggle" type="button" id="togglePassword" aria-label="' +
      esc(t("showPassword")) +
      '"><i class="fa-solid fa-eye"></i></button></div></div><p class="login-note"><i class="fa-solid fa-circle-info"></i>' +
      esc(t("frontendLoginNote")) +
      '</p><button class="btn primary" type="submit"><i class="fa-solid fa-right-to-bracket"></i><span>' +
      esc(t("login")) +
      "</span></button></form>" +
      '<a class="login-back" href="index.html"><i class="fa-solid fa-arrow-left"></i>' +
      esc(t("backToPortal")) +
      "</a></div></div>";
    let selected = roles.indexOf(role) >= 0 ? role : "it";
    view
      .querySelector("#togglePassword")
      .addEventListener("click", function () {
        const input = view.querySelector("#loginPassword");
        const visible = input.type === "text";
        input.type = visible ? "password" : "text";
        this.innerHTML =
          '<i class="fa-solid ' +
          (visible ? "fa-eye" : "fa-eye-slash") +
          '"></i>';
        this.setAttribute(
          "aria-label",
          t(visible ? "showPassword" : "hidePassword"),
        );
      });
    view.querySelectorAll("[data-login-role]").forEach(function (b) {
      b.addEventListener("click", function () {
        selected = b.dataset.loginRole;
        view.querySelectorAll("[data-login-role]").forEach(function (x) {
          x.classList.toggle("active", x === b);
        });
      });
    });
    view.querySelector("#loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const name = String(fd.get("name") || "").trim();
      const password = String(fd.get("password") || "").trim();
      if (!name || !password) {
        toast(t("requiredFields"), "error");
        return;
      }
      auth.login(selected, name);
      location.href =
        params.get("return") ||
        (selected === "hr"
          ? "hr.html"
          : selected === "it"
            ? "it.html"
            : "fo-occupancy.html");
    });
  }

  function renderPage(scrollTop) {
    const page = currentPage();
    if (page === "login") {
      Portal.applyAppearance();
      applyLanguage();
      renderLogin();
      return;
    }
    Portal.applyAppearance();
    applyLanguage();
    if (auth.role !== "employee" && !auth.isLoggedIn()) {
      location.href =
        "login.html?role=" +
        encodeURIComponent(auth.role) +
        "&return=" +
        encodeURIComponent(location.pathname.split("/").pop() + location.hash);
      return;
    }
    Portal.renderShell(page);
    if (!auth.can(page)) {
      location.replace("index.html");
      return;
    }
    const renderer = Pages[page];
    if (renderer) renderer();
    Portal.tickClock();
    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target)
        setTimeout(function () {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
    }
  }

  window.renderPage = renderPage;

  document.addEventListener("DOMContentLoaded", function () {
    store.requestPersistence();
    showSplash();
    renderPage(false);
  });
  document.addEventListener("portal:language", function () {
    renderPage(false);
  });
  document.addEventListener("portal:role", function () {
    renderPage(false);
  });
  document.addEventListener("portal:data", function () {
    renderPage(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
      document.body.classList.remove("nav-open");
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      const s = document.getElementById("globalSearch");
      if (s) s.focus();
    }
  });
  document.addEventListener("click", function (e) {
    const image = e.target.closest(
      ".announcement-thumb, .announcement-card-image",
    );
    if (!image) return;
    e.preventDefault();
    openModal(
      '<div class="image-lightbox"><img src="' +
        esc(image.getAttribute("src")) +
        '" alt=""></div>',
      "xl",
    );
  });
})();
