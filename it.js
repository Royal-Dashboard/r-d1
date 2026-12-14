/* Information Technology workspace */
(function () {
  "use strict";

  function categoryOptions() {
    return store.list("categories").map(function (c) {
      return {
        value: c.id,
        label: currentLang === "ar" && c.nameAr ? c.nameAr : c.name,
      };
    });
  }

  function itDashboard() {
    const view = document.getElementById("view");
    const apps = store.list("apps");
    const cats = store.list("categories");
    view.innerHTML =
      ui.head({
        eyebrow: t("departments"),
        title: t("it"),
        subtitle: t("itSubtitle"),
        actions:
          ui.button(t("manageCategories"), {
            variant: "ghost",
            icon: "fa-tags",
            href: "it-categories.html",
          }) +
          ui.button(t("addApp"), {
            icon: "fa-plus",
            href: "it-applications.html",
          }),
      }) +
      '<div class="stat-grid">' +
      ui.stat({
        icon: "fa-layer-group",
        label: t("totalApps"),
        value: apps.length,
        meta: t("manageApps"),
        tone: "wine",
        href: "it-applications.html",
      }) +
      ui.stat({
        icon: "fa-tags",
        label: t("categories"),
        value: cats.length,
        meta: t("manageCategories"),
        tone: "blue",
        href: "it-categories.html",
      }) +
      ui.stat({
        icon: "fa-circle-check",
        label: t("systemStatus"),
        value: t("operational"),
        meta: "v2.0",
        tone: "gold",
      }) +
      "</div>" +
      '<div class="dashboard-grid"><div class="stack">' +
      ui.card({
        title: t("manageApps"),
        subtitle: t("appSubtitle"),
        actions:
          '<a class="link-btn" href="it-applications.html">' +
          esc(t("viewAll")) +
          "</a>",
        body: apps.length
          ? '<div class="apps-grid">' +
            apps
              .slice(0, 12)
              .map(function (a) {
                return (
                  '<div class="app-tile"><a class="app-tile-link" href="' +
                  esc(a.url) +
                  '" target="_blank" rel="noopener"><span class="app-tile-icon"><i class="fa-solid ' +
                  esc(a.icon || "fa-link") +
                  '"></i></span><span class="app-tile-title">' +
                  esc(a.title) +
                  '</span><span class="app-tile-meta">' +
                  esc(store.categoryName(a.categoryId)) +
                  "</span></a></div>"
                );
              })
              .join("") +
            "</div>"
          : ui.empty({
              icon: "fa-layer-group",
              title: t("noAppsAdmin"),
              text: t("noAppsAdminText"),
              action: ui.button(t("addApp"), {
                icon: "fa-plus",
                href: "it-applications.html",
              }),
            }),
      }) +
      ui.card({
        title: t("manageCategories"),
        subtitle: t("categorySubtitle"),
        body: cats.length
          ? '<div class="list">' +
            cats
              .map(function (c) {
                const count = apps.filter(function (a) {
                  return a.categoryId === c.id;
                }).length;
                return (
                  '<div class="list-item"><span class="list-icon"><i class="fa-solid ' +
                  esc(c.icon || "fa-tag") +
                  '"></i></span><div class="list-copy"><strong>' +
                  esc(currentLang === "ar" && c.nameAr ? c.nameAr : c.name) +
                  "</strong><small>" +
                  count +
                  " " +
                  esc(t("applications")) +
                  "</small></div></div>"
                );
              })
              .join("") +
            "</div>"
          : ui.empty({
              icon: "fa-tags",
              title: t("noCategories"),
              text: t("noCategoriesText"),
              action: ui.button(t("addCategory"), {
                icon: "fa-plus",
                href: "it-categories.html",
              }),
            }),
      }) +
      '</div><div class="it-side-grid">' +
      ui.card({
        title: t("quickActions"),
        body:
          '<div class="list">' +
          '<a class="list-item" href="it-applications.html"><span class="list-icon"><i class="fa-solid fa-layer-group"></i></span><div class="list-copy"><strong>' +
          esc(t("manageApps")) +
          "</strong><small>" +
          esc(t("appSubtitle")) +
          "</small></div></a>" +
          '<a class="list-item" href="it-categories.html"><span class="list-icon"><i class="fa-solid fa-tags"></i></span><div class="list-copy"><strong>' +
          esc(t("manageCategories")) +
          "</strong><small>" +
          esc(t("categorySubtitle")) +
          "</small></div></a>" +
          '<a class="list-item" href="it-appearance.html"><span class="list-icon"><i class="fa-solid fa-palette"></i></span><div class="list-copy"><strong>' +
          esc(t("appearance")) +
          "</strong><small>" +
          esc(t("appearanceSubtitle")) +
          "</small></div></a>" +
          '<a class="list-item" href="settings.html"><span class="list-icon"><i class="fa-solid fa-database"></i></span><div class="list-copy"><strong>' +
          esc(t("dataManagement")) +
          "</strong><small>" +
          esc(t("dataText")) +
          "</small></div></a>" +
          "</div>",
      }) +
      ui.card({
        title: t("systemStatus"),
        body:
          '<div class="info-row"><span>' +
          esc(t("systemStatus")) +
          "</span><strong>" +
          ui.badge(t("operational"), "success") +
          "</strong></div>" +
          '<div class="info-row"><span>' +
          esc(t("version")) +
          "</span><strong>2.0</strong></div>" +
          '<div class="info-row"><span>HTML · CSS · JavaScript</span><strong>' +
          esc(t("builtFor")) +
          "</strong></div>",
      }) +
      "</div></div>";
  }

  const appsPage = ui.crudPage({
    collection: "apps",
    eyebrow: "it",
    title: "manageApps",
    subtitle: "appSubtitle",
    addLabel: "addApp",
    editLabel: "editApp",
    emptyIcon: "fa-layer-group",
    emptyTitle: "noAppsAdmin",
    emptyText: "noAppsAdminText",
    searchKeys: ["title", "description", "url"],
    titleKey: "title",
    columns: [
      {
        key: "title",
        label: "appName",
        render: function (r) {
          return (
            '<div class="cell-person"><span class="app-tile-icon" style="width:36px;height:36px;font-size:14px"><i class="fa-solid ' +
            esc(r.icon || "fa-link") +
            '"></i></span><div><strong>' +
            esc(r.title) +
            '</strong><small dir="ltr">' +
            esc(r.url) +
            "</small></div></div>"
          );
        },
      },
      {
        key: "categoryId",
        label: "category",
        render: function (r) {
          return ui.badge(store.categoryName(r.categoryId), "neutral");
        },
      },
      { key: "description", label: "appDescription" },
    ],
    fields: [
      { key: "title", label: "appName", type: "text", required: true },
      { key: "url", label: "appUrl", type: "url", required: true },
      {
        key: "categoryId",
        label: "category",
        type: "select",
        options: categoryOptions(),
        required: true,
      },
      { key: "description", label: "appDescription", type: "text" },
      { key: "icon", label: "appIcon", type: "icons", wide: true },
    ],
    defaults: { icon: "fa-link" },
    csvImport: true,
    csvMap: {
      title: ["title", "Title", "name"],
      url: ["url", "URL", "link"],
      categoryId: ["categoryId", "category", "Category"],
      description: ["description", "Description"],
      icon: ["icon", "Icon"],
    },
    csvTransform: function (r) {
      r.url = normalizeUrl(r.url);
      if (r.categoryId) {
        const category = store.list("categories").filter(function (c) {
          return (
            c.id === r.categoryId ||
            c.name === r.categoryId ||
            c.nameAr === r.categoryId
          );
        })[0];
        if (category) r.categoryId = category.id;
      }
      return r;
    },
  });

  const categoriesPage = ui.crudPage({
    collection: "categories",
    eyebrow: "it",
    title: "manageCategories",
    subtitle: "categorySubtitle",
    addLabel: "addCategory",
    editLabel: "edit",
    emptyIcon: "fa-tags",
    emptyTitle: "noCategories",
    emptyText: "noCategoriesText",
    searchKeys: ["name", "nameAr"],
    titleKey: "name",
    columns: [
      {
        key: "name",
        label: "categoryName",
        render: function (r) {
          return (
            '<div class="cell-person"><span class="app-tile-icon" style="width:36px;height:36px;font-size:14px"><i class="fa-solid ' +
            esc(r.icon || "fa-tag") +
            '"></i></span><div><strong>' +
            esc(r.name) +
            "</strong><small>" +
            esc(r.nameAr || "") +
            "</small></div></div>"
          );
        },
      },
      {
        key: "apps",
        label: "totalApps",
        render: function (r) {
          return String(
            store.list("apps").filter(function (a) {
              return a.categoryId === r.id;
            }).length,
          );
        },
      },
    ],
    fields: [
      { key: "name", label: "categoryName", type: "text", required: true },
      { key: "nameAr", label: "categoryName", type: "text" },
      { key: "icon", label: "categoryIcon", type: "icons", wide: true },
    ],
    defaults: { icon: "fa-tag" },
    csvImport: true,
    csvMap: {
      name: ["name", "Name", "category"],
      nameAr: ["nameAr", "NameAr"],
      icon: ["icon", "Icon"],
    },
    afterDelete: function (id) {
      store.data.apps = store.list("apps").map(function (a) {
        return a.categoryId === id
          ? Object.assign({}, a, { categoryId: "" })
          : a;
      });
      store.save();
    },
  });

  const motivationsPage = ui.crudPage({
    collection: "motivations",
    eyebrow: "hr",
    title: "manageMotivations",
    subtitle: "motivationSubtitle",
    addLabel: "addMotivation",
    editLabel: "edit",
    emptyIcon: "fa-quote-left",
    emptyTitle: "noRecords",
    emptyText: "motivationSubtitle",
    searchKeys: ["text", "textAr"],
    titleKey: "text",
    columns: [
      {
        key: "text",
        label: "phraseText",
        render: function (r) {
          return (
            '<div class="cell-person"><span class="app-tile-icon motivation-table-icon"><i class="fa-solid fa-quote-left"></i></span><div><strong>' +
            esc(r.text || "—") +
            "</strong><small>" +
            esc(r.textAr || "") +
            "</small></div></div>"
          );
        },
      },
      {
        key: "active",
        label: "active",
        render: function (r) {
          return ui.badge(
            r.active === false || r.active === "false" || r.active === "0"
              ? t("inactive")
              : t("active"),
            r.active === false || r.active === "false" || r.active === "0"
              ? "neutral"
              : "success",
          );
        },
      },
      {
        key: "order",
        label: "sortOrder",
        render: function (r) {
          return esc(r.order === undefined ? "0" : r.order);
        },
      },
    ],
    fields: [
      {
        key: "text",
        label: "phraseText",
        type: "textarea",
        required: true,
        wide: true,
        rows: 2,
      },
      {
        key: "textAr",
        label: "phraseTextAr",
        type: "textarea",
        wide: true,
        rows: 2,
      },
      {
        key: "active",
        label: "active",
        type: "select",
        options: [
          { value: "true", label: t("active") },
          { value: "false", label: t("inactive") },
        ],
      },
      { key: "order", label: "sortOrder", type: "number" },
    ],
    defaults: { active: "true", order: 0 },
    clearAll: true,
    clearAllLabel: "clearMotivations",
    clearAllConfirm: "clearMotivations",
    clearAllConfirmText: "clearMotivationsConfirm",
    csvImport: true,
    csvMap: {
      text: ["text", "Text", "phrase", "Phrase"],
      textAr: ["textAr", "TextAr", "phraseAr", "PhraseAr"],
      active: ["active", "Active", "enabled"],
      order: ["order", "Order", "sortOrder"],
    },
    csvTransform: function (r) {
      r.active = !(
        ["false", "0", "no", "inactive"].indexOf(
          String(r.active || "").toLowerCase(),
        ) >= 0
      );
      r.order = Number(r.order || 0);
      return r;
    },
  });

  function appearancePage() {
    const view = document.getElementById("view");
    const s = store.data.settings || {};
    const accents = [
      ["burgundy", "#8a1538"],
      ["gold", "#a9823c"],
      ["navy", "#1f3a5f"],
      ["forest", "#1f5a45"],
      ["charcoal", "#2c3238"],
    ];
    view.innerHTML =
      ui.head({
        eyebrow: t("it"),
        title: t("appearance"),
        subtitle: t("appearanceSubtitle"),
      }) +
      '<div class="grid-2"><div class="stack">' +
      ui.card({
        title: t("appearance"),
        body:
          '<div class="field" style="margin-bottom:16px"><label>' +
          esc(t("defaultTheme")) +
          '</label><select class="input" id="apTheme"><option value="light"' +
          (s.theme !== "dark" ? " selected" : "") +
          ">" +
          esc(t("light")) +
          '</option><option value="dark"' +
          (s.theme === "dark" ? " selected" : "") +
          ">" +
          esc(t("dark")) +
          "</option></select></div>" +
          '<div class="field" style="margin-bottom:16px"><label>' +
          esc(t("accentColor")) +
          '</label><div style="display:flex;gap:8px;flex-wrap:wrap">' +
          accents
            .map(function (a) {
              return (
                '<button type="button" class="tab" data-accent="' +
                a[0] +
                '" style="border-color:' +
                (s.accent === a[0] ? a[1] : "var(--line)") +
                '"><span style="width:12px;height:12px;border-radius:50%;background:' +
                a[1] +
                ';display:inline-block"></span>' +
                esc(t(a[0])) +
                "</button>"
              );
            })
            .join("") +
          "</div></div>" +
          '<div class="field" style="margin-bottom:16px"><label>' +
          esc(t("density")) +
          '</label><select class="input" id="apDensity"><option value="comfortable"' +
          (s.density !== "compact" ? " selected" : "") +
          ">" +
          esc(t("comfortable")) +
          '</option><option value="compact"' +
          (s.density === "compact" ? " selected" : "") +
          ">" +
          esc(t("compact")) +
          "</option></select></div>" +
          '<div class="page-actions">' +
          ui.button(t("saveAppearance"), {
            icon: "fa-check",
            attrs: 'id="apSave"',
          }) +
          ui.button(t("resetAppearance"), {
            variant: "ghost",
            attrs: 'id="apReset"',
          }) +
          "</div>",
      }) +
      '</div><div class="stack">' +
      ui.card({
        title: t("livePreview"),
        body:
          '<div class="duty-card"><div class="duty-empty"><span class="avatar lg"><i class="fa-solid fa-palette"></i></span><div><strong>' +
          esc(t("livePreview")) +
          "</strong><small>" +
          esc(t("appearanceSubtitle")) +
          "</small></div></div></div>",
      }) +
      "</div></div>";

    let draft = {
      accent: s.accent || "burgundy",
      theme: s.theme || "light",
      density: s.density || "comfortable",
    };
    view.querySelectorAll("[data-accent]").forEach(function (b) {
      b.addEventListener("click", function () {
        draft.accent = b.dataset.accent;
        document.documentElement.dataset.accent = draft.accent;
        view.querySelectorAll("[data-accent]").forEach(function (x) {
          x.style.borderColor =
            x.dataset.accent === draft.accent
              ? accents.filter(function (a) {
                  return a[0] === draft.accent;
                })[0][1]
              : "var(--line)";
        });
      });
    });
    view.querySelector("#apTheme").addEventListener("change", function (e) {
      draft.theme = e.target.value;
      Portal.applyTheme(draft.theme);
    });
    view.querySelector("#apDensity").addEventListener("change", function (e) {
      draft.density = e.target.value;
      document.documentElement.dataset.density = draft.density;
    });
    view.querySelector("#apSave").addEventListener("click", function () {
      store.data.settings = Object.assign({}, store.data.settings, draft);
      store.save();
      document.documentElement.dataset.accent = draft.accent;
      Portal.applyTheme(draft.theme);
      toast(t("appearanceSaved"));
    });
    view.querySelector("#apReset").addEventListener("click", function () {
      store.data.settings = {
        theme: "light",
        accent: "burgundy",
        density: "comfortable",
      };
      store.save();
      Portal.applyAppearance();
      toast(t("appearanceSaved"));
      renderPage(false);
    });
  }

  Pages.it = itDashboard;
  Pages["it-applications"] = appsPage;
  Pages["it-categories"] = categoriesPage;
  Pages["it-appearance"] = appearancePage;
  Pages["hr-motivations"] = motivationsPage;
  Pages["it-motivations"] = motivationsPage;
})();
