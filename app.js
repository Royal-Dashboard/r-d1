/* Portal pages: dashboard, directory, profile, settings, personal settings */
(function () {
  "use strict";
  const state = { tab: "all", q: "", dirQ: "", dirDept: "" };

  function activeMotivations() {
    return store
      .list("motivations")
      .filter(function (m) {
        return !(
          m.active === false ||
          String(m.active).toLowerCase() === "false" ||
          String(m.active) === "0"
        );
      })
      .sort(function (a, b) {
        return Number(a.order || 0) - Number(b.order || 0);
      })
      .filter(function (m) {
        return m.text || m.textAr;
      });
  }

  function motivationText(record) {
    return currentLang === "ar"
      ? record.textAr || record.text || ""
      : record.text || record.textAr || "";
  }

  function dailyMotivation() {
    const items = activeMotivations();
    if (!items.length) return null;
    const start = new Date(new Date().getFullYear(), 0, 0);
    const day = Math.floor((new Date() - start) / 86400000);
    return items[day % items.length];
  }

  function motivationMarkup() {
    const item = dailyMotivation();
    if (!item) return "";
    return (
      '<div class="motivation-strip"><span class="motivation-icon"><i class="fa-solid fa-quote-left"></i></span><span data-motivation-text>' +
      esc(motivationText(item)) +
      "</span></div>"
    );
  }

  function renderMotivation(index) {
    const strip = document.querySelector(".motivation-strip");
    const items = activeMotivations();
    if (!strip || !items.length) return;
    const item = items[index % items.length];
    const text = strip.querySelector("[data-motivation-text]");
    if (text) text.textContent = motivationText(item);
  }

  function startMotivationRotation() {
    clearInterval(window.__motivationTimer);
    const item = dailyMotivation();
    const text = document.querySelector("[data-motivation-text]");
    if (item && text) text.textContent = motivationText(item);
  }

  /* ---------------- shared bits ---------------- */
  function companyLinks() {
    return store.list("apps").map(function (a) {
      return {
        id: a.id,
        title: a.title,
        url: a.url,
        icon: a.icon || "fa-link",
        meta: store.categoryName(a.categoryId),
        type: "company",
      };
    });
  }
  function personalLinks() {
    const p = store.personal();
    return p.links.map(function (l) {
      return {
        id: l.id,
        title: l.title,
        url: l.url,
        icon: l.icon || "fa-link",
        meta: l.section || t("generalSection"),
        type: "personal",
        section: l.section || t("generalSection"),
      };
    });
  }
  function allLinks() {
    return companyLinks().concat(personalLinks());
  }
  function favorites() {
    return store.personal().favorites || [];
  }

  function tile(link, withActions) {
    const fav = favorites().indexOf(link.id) >= 0;
    const actions = !withActions
      ? ""
      : '<div class="app-tile-actions">' +
        '<button class="icon-btn ' +
        (fav ? "starred" : "") +
        '" data-fav="' +
        esc(link.id) +
        '" title="' +
        esc(t("favorites")) +
        '"><i class="fa-' +
        (fav ? "solid" : "regular") +
        ' fa-star"></i></button>' +
        (link.type === "personal"
          ? '<button class="icon-btn" data-move="' +
            esc(link.id) +
            '" title="' +
            esc(t("moveTo")) +
            '"><i class="fa-solid fa-folder-tree"></i></button>' +
            '<button class="icon-btn" data-edit-link="' +
            esc(link.id) +
            '" title="' +
            esc(t("edit")) +
            '"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="icon-btn danger" data-del-link="' +
            esc(link.id) +
            '" title="' +
            esc(t("delete")) +
            '"><i class="fa-solid fa-trash"></i></button>'
          : "") +
        "</div>";
    return (
      '<div class="app-tile">' +
      actions +
      '<a class="app-tile-link" href="' +
      esc(link.url) +
      '" target="_blank" rel="noopener noreferrer">' +
      '<span class="app-tile-icon"><i class="fa-solid ' +
      esc(link.icon) +
      '"></i></span>' +
      '<span class="app-tile-title">' +
      esc(link.title) +
      '</span><span class="app-tile-meta">' +
      esc(link.meta) +
      "</span></a></div>"
    );
  }

  function emptyBox(icon, title, text, action) {
    return ui.empty({
      icon: icon,
      title: title,
      text: text,
      action: action || "",
    });
  }

  /* ---------------- dashboard ---------------- */
  function managerCard(kind, data, icon, shiftKey) {
    const assigned = data && data.name;
    return (
      '<div class="duty-card"><div class="duty-head"><span class="duty-icon"><i class="fa-solid ' +
      icon +
      '"></i></span>' +
      "<div><strong>" +
      esc(t(kind)) +
      "</strong><small>" +
      '<span dir="ltr">' +
      esc(
        (data && data.start ? data.start : "—") +
          " – " +
          (data && data.end ? data.end : "—"),
      ) +
      "</span>" +
      "</small></div>" +
      (assigned
        ? ui.badge(t("onDuty"), "success")
        : ui.badge(t("notAssigned"), "neutral")) +
      "</div>" +
      (assigned
        ? '<div class="duty-person"><span class="avatar lg">' +
          esc(initials(data.name)) +
          '</span><div class="duty-person-copy"><strong>' +
          esc(data.name) +
          "</strong><span>" +
          esc(data.department || t("department")) +
          "</span></div></div>" +
          '<div class="duty-rows"><div><i class="fa-solid fa-phone"></i><span dir="ltr">' +
          esc(data.phone || "—") +
          '</span></div><div><i class="fa-solid fa-clock"></i><span>' +
          esc(t(shiftKey)) +
          "</span></div></div>"
        : '<div class="duty-empty"><span class="avatar lg"><i class="fa-solid fa-user"></i></span><div><strong>' +
          esc(t("noDutyAssigned")) +
          "</strong><small>" +
          esc(t("rosterSubtitle")) +
          "</small></div></div>") +
      "</div>"
    );
  }

  function dashboard() {
    clearInterval(window.__motivationTimer);
    const ops = store.data.operations || {};
    const apps = companyLinks();
    const anns = store
      .list("announcements")
      .slice()
      .sort(function (a, b) {
        return (
          (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
          String(b.date).localeCompare(String(a.date))
        );
      });
    const rec = store.list("recognition")[0];
    const hires = store.list("newHires").slice(0, 3);
    const employees = store.list("employees");
    const canOperate = auth.can("fo-occupancy");

    const view = document.getElementById("view");
    const showWelcome =
      !employees.length &&
      !anns.length &&
      localStorage.getItem("lr_welcome_dismissed") !== "1";
    view.innerHTML =
      (showWelcome
        ? '<div class="welcome-banner"><span class="welcome-icon"><i class="fa-solid fa-hotel"></i></span>' +
          '<div class="welcome-copy"><strong>' +
          esc(t("welcomeTitle")) +
          "</strong><p>" +
          esc(t("welcomeText")) +
          "</p></div>" +
          '<div class="welcome-actions"><button class="btn ghost sm" data-load-preview><i class="fa-solid fa-wand-magic-sparkles"></i><span>' +
          esc(t("loadPreview")) +
          "</span></button>" +
          '<button class="icon-btn ghost" data-dismiss-welcome aria-label="' +
          esc(t("close")) +
          '"><i class="fa-solid fa-xmark"></i></button></div></div>'
        : "") +
      ui.head({
        eyebrow: t("workspace"),
        title: auth.profile.name
          ? greeting() + ", " + auth.profile.name
          : greeting(),
        subtitle: "",
        actions:
          ui.button(t("customizePortal"), {
            variant: "ghost",
            icon: "fa-sliders",
            attrs: "data-customize",
          }) +
          ui.button(t("addLink"), { icon: "fa-plus", attrs: "data-add-link" }),
      }) +
      '<div class="dashboard-context"><div class="dashboard-date-card"><span class="dashboard-date-icon"><i class="fa-solid fa-calendar-days"></i></span><div><strong>' +
      esc(formatDashboardDate()) +
      '</strong><small><i class="fa-solid fa-clock"></i> <span id="dashboardTime">--:--</span></small></div></div>' +
      motivationMarkup() +
      "</div>" +
      '<div class="stat-grid">' +
      ui.stat({
        icon: "fa-user-tie",
        label: t("dutyManager"),
        value: (ops.duty && ops.duty.name) || t("notAssigned"),
        metaHtml:
          ops.duty && ops.duty.start
            ? '<span dir="ltr">' +
              esc(ops.duty.start + " – " + ops.duty.end) +
              "</span>"
            : "—",
        tone: "wine",
        href: canOperate ? "fo-occupancy.html#roster" : "",
      }) +
      ui.stat({
        icon: "fa-moon",
        label: t("nightManager"),
        value: (ops.night && ops.night.name) || t("notAssigned"),
        metaHtml:
          ops.night && ops.night.start
            ? '<span dir="ltr">' +
              esc(ops.night.start + " – " + ops.night.end) +
              "</span>"
            : "—",
        tone: "blue",
        href: canOperate ? "fo-occupancy.html#roster" : "",
      }) +
      ui.stat({
        icon: "fa-bed",
        label: t("occupancyToday"),
        value: ops.occupancyToday ? ops.occupancyToday + "%" : "—",
        meta:
          t("occupancyYesterday") +
          ": " +
          (ops.occupancyYesterday ? ops.occupancyYesterday + "%" : "—"),
        tone: "gold",
        href: canOperate ? "fo-occupancy.html" : "",
      }) +
      ui.stat({
        icon: "fa-calendar-check",
        label: t("bookingsRate"),
        value: ops.bookingsRate ? ops.bookingsRate + " / 10" : "—",
        meta: t("bookingComRating"),
        tone: "green",
        href: canOperate ? "fo-occupancy.html" : "",
      }) +
      "</div>" +
      '<div class="dashboard-grid"><div class="stack">' +
      ui.card({
        title: t("quickAccess"),
        subtitle: t("quickAccessSubtitle"),
        actions:
          '<a class="link-btn" href="#workspace">' +
          esc(t("viewAll")) +
          ' <i class="fa-solid fa-arrow-right"></i></a>',
        body: apps.length
          ? '<div class="apps-grid">' +
            apps
              .slice(0, 10)
              .map(function (a) {
                return tile(a, false);
              })
              .join("") +
            "</div>"
          : emptyBox(
              "fa-layer-group",
              t("noApps"),
              t("noAppsText"),
              auth.can("it")
                ? ui.button(t("addApp"), {
                    variant: "ghost",
                    icon: "fa-plus",
                    href: "it-applications.html",
                  })
                : "",
            ),
      }) +
      '<section class="card" id="workspace">' +
      '<div class="card-head"><div><h2>' +
      esc(t("portalWorkspace")) +
      "</h2><p>" +
      esc(t("portalWorkspaceSubtitle")) +
      "</p></div>" +
      '<div class="card-actions"><button class="btn ghost sm" data-add-section><i class="fa-solid fa-folder-plus"></i><span>' +
      esc(t("addSection")) +
      "</span></button>" +
      '<button class="btn primary sm" data-add-link><i class="fa-solid fa-plus"></i><span>' +
      esc(t("addLink")) +
      '</span></button><button class="btn ghost sm" data-backup><i class="fa-solid fa-download"></i><span>' +
      esc(t("backupData")) +
      '</span></button><button class="btn ghost sm" data-restore><i class="fa-solid fa-upload"></i><span>' +
      esc(t("restoreData")) +
      '</span></button><input type="file" id="restoreFile" accept="application/json,.json" hidden></div></div>' +
      '<div class="card-body"><div id="wsTabs"></div><div id="wsGrid"></div></div></section>' +
      '</div><div class="dashboard-lower-grid">' +
      ui.card({
        title: t("announcements"),
        actions:
          '<a class="link-btn" href="' +
          (auth.can("hr-announcements")
            ? "hr-announcements.html"
            : "index.html#recognition") +
          '">' +
          esc(t("viewAll")) +
          "</a>",
        body: anns.length
          ? '<div class="list announcement-list">' +
            anns
              .slice(0, 3)
              .map(function (a) {
                return (
                  '<div class="list-item">' +
                  (a.photo
                    ? '<img class="announcement-thumb" src="' +
                      esc(a.photo) +
                      '" alt="" loading="lazy">'
                    : '<span class="list-icon"><i class="fa-solid fa-bullhorn"></i></span>') +
                  '<div class="list-copy">' +
                  (a.pinned
                    ? '<span class="badge tone-wine">' +
                      esc(t("pinned")) +
                      "</span>"
                    : "") +
                  "<strong>" +
                  esc(loc(a, "title")) +
                  "</strong><p>" +
                  esc(loc(a, "body")) +
                  "</p><small>" +
                  esc(a.author || "") +
                  " · " +
                  esc(formatDate(a.date, false)) +
                  "</small></div></div>"
                );
              })
              .join("") +
            "</div>"
          : emptyBox(
              "fa-bullhorn",
              t("noAnnouncements"),
              t("noAnnouncementsText"),
              auth.can("hr-announcements")
                ? ui.button(t("addAnnouncement"), {
                    variant: "ghost",
                    icon: "fa-plus",
                    href: "hr-announcements.html",
                  })
                : "",
            ),
      }) +
      '<section class="card" id="recognition">' +
      '<div class="card-head"><div><h2>' +
      esc(t("recognition")) +
      "</h2><p>" +
      esc(t("employeeOfMonth")) +
      "</p></div></div>" +
      '<div class="card-body">' +
      (rec
        ? '<div class="recognition-feature">' +
          ui.avatar(rec.name, rec.photo, "xl") +
          "<h3>" +
          esc(rec.name) +
          "</h3><span>" +
          esc(rec.title || "") +
          "</span>" +
          '<span class="badge tone-wine month-chip">' +
          esc(rec.month || "") +
          "</span>" +
          (rec.message ? '<p>"' + esc(rec.message) + '"</p>' : "") +
          "</div>"
        : emptyBox(
            "fa-award",
            t("noRecognition"),
            t("noRecognitionText"),
            auth.can("hr-recognition")
              ? ui.button(t("manageRecognition"), {
                  variant: "ghost",
                  href: "hr-recognition.html",
                })
              : "",
          )) +
      "</div></section>" +
      '<section class="card"><div class="card-head"><div><h2>' +
      esc(t("newHires")) +
      "</h2></div>" +
      (auth.can("hr-new-hires")
        ? '<a class="link-btn" href="hr-new-hires.html">' +
          esc(t("viewAll")) +
          "</a>"
        : "") +
      "</div>" +
      '<div class="card-body">' +
      (hires.length
        ? '<div class="list">' +
          hires
            .map(function (h) {
              return (
                '<div class="list-item">' +
                ui.avatar(h.name, h.photo) +
                '<div class="list-copy"><strong>' +
                esc(h.name) +
                "</strong><p>" +
                esc(loc(h, "title")) +
                " · " +
                esc(departmentLabel(h.department)) +
                "</p><small>" +
                esc(t("startDate") + ": " + formatDate(h.startDate)) +
                "</small></div></div>"
              );
            })
            .join("") +
          "</div>"
        : emptyBox("fa-user-plus", t("noNewHires"), t("noNewHiresText"))) +
      "</div></section>" +
      "</div></div>";

    view.querySelectorAll("[data-add-link]").forEach(function (b) {
      b.addEventListener("click", function () {
        linkForm();
      });
    });
    const previewBtn = view.querySelector("[data-load-preview]");
    if (previewBtn)
      previewBtn.addEventListener("click", function () {
        store.loadPreview();
        toast(t("previewLoaded"));
        renderPage(false);
      });
    const dismissBtn = view.querySelector("[data-dismiss-welcome]");
    if (dismissBtn)
      dismissBtn.addEventListener("click", function () {
        localStorage.setItem("lr_welcome_dismissed", "1");
        renderPage(false);
      });
    view.querySelectorAll("[data-add-section]").forEach(function (b) {
      b.addEventListener("click", function () {
        sectionForm();
      });
    });
    const backup = view.querySelector("[data-backup]");
    if (backup) backup.addEventListener("click", store.downloadBackup);
    const restore = view.querySelector("[data-restore]");
    const restoreFile = view.querySelector("#restoreFile");
    if (restore && restoreFile) {
      restore.addEventListener("click", function () {
        restoreFile.click();
      });
      restoreFile.addEventListener("change", function () {
        const file = restoreFile.files && restoreFile.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            store.importAll(reader.result);
            toast(t("backupRestored"));
            renderPage(false);
          } catch (e) {
            toast(t("invalidFile"), "error");
          }
        };
        reader.readAsText(file);
      });
    }
    const customize = view.querySelector("[data-customize]");
    if (customize)
      customize.addEventListener("click", function () {
        document
          .getElementById("workspace")
          .scrollIntoView({ behavior: "smooth" });
      });
    renderWorkspace();
    startMotivationRotation();
  }

  function renderWorkspace() {
    const tabsBox = document.getElementById("wsTabs");
    const gridBox = document.getElementById("wsGrid");
    if (!tabsBox || !gridBox) return;
    const hadFocus =
      document.activeElement && document.activeElement.id === "wsSearch";
    const p = store.personal();
    const tabs = [
      { id: "all", label: t("allApps"), count: allLinks().length },
      { id: "favorites", label: t("favorites"), count: p.favorites.length },
      { id: "personal", label: t("myLinks"), count: p.links.length },
    ].concat(
      p.sections.map(function (s) {
        return {
          id: "sec:" + s,
          label: s,
          count: p.links.filter(function (l) {
            return (l.section || t("generalSection")) === s;
          }).length,
          section: true,
        };
      }),
    );
    if (
      tabs.every(function (tb) {
        return tb.id !== state.tab;
      })
    )
      state.tab = "all";
    tabsBox.innerHTML =
      '<div class="tabs">' +
      tabs
        .map(function (tb) {
          return (
            '<div class="tab ' +
            (state.tab === tb.id ? "active" : "") +
            '" data-tab="' +
            esc(tb.id) +
            '" role="button" tabindex="0">' +
            esc(tb.label) +
            '<span class="count">' +
            tb.count +
            "</span>" +
            (tb.section
              ? '<button type="button" class="tab-delete" data-delete-section="' +
                esc(tb.label) +
                '" title="' +
                esc(t("deleteSection")) +
                '"><i class="fa-solid fa-xmark"></i></button>'
              : "") +
            "</div>"
          );
        })
        .join("") +
      '<button class="tab" data-new-section><i class="fa-solid fa-plus"></i></button></div>' +
      '<div class="toolbar"><div class="search-inline"><i class="fa-solid fa-magnifying-glass"></i><input id="wsSearch" placeholder="' +
      esc(t("searchLinks")) +
      '" value="' +
      esc(state.q) +
      '"></div>' +
      '<button class="btn ghost sm" data-import-bookmarks><i class="fa-solid fa-bookmark"></i><span>' +
      esc(t("importBookmarks")) +
      "</span></button>" +
      '<button class="btn ghost sm" data-export-links><i class="fa-solid fa-download"></i><span>' +
      esc(t("exportBookmarks")) +
      "</span></button></div>";

    let links = allLinks();
    if (state.tab === "favorites")
      links = links.filter(function (l) {
        return p.favorites.indexOf(l.id) >= 0;
      });
    if (state.tab === "personal")
      links = links.filter(function (l) {
        return l.type === "personal";
      });
    if (state.tab.indexOf("sec:") === 0)
      links = links.filter(function (l) {
        return (
          l.type === "personal" &&
          (l.section || t("generalSection")) === state.tab.slice(4)
        );
      });
    if (state.q) {
      const q = state.q.toLowerCase();
      links = links.filter(function (l) {
        return (l.title + " " + l.meta).toLowerCase().indexOf(q) >= 0;
      });
    }

    gridBox.innerHTML = links.length
      ? '<div class="apps-grid">' +
        links
          .map(function (l) {
            return tile(l, true);
          })
          .join("") +
        "</div>"
      : emptyBox(
          "fa-bookmark",
          state.tab === "favorites" ? t("noFavorites") : t("noPersonalLinks"),
          state.tab === "favorites"
            ? t("noFavoritesText")
            : t("noPersonalLinksText"),
          state.tab === "favorites"
            ? ui.button(t("allApps"), {
                variant: "ghost",
                icon: "fa-layer-group",
                attrs: "data-all-apps",
              })
            : ui.button(t("addFirstLink"), {
                icon: "fa-plus",
                attrs: "data-add-link",
              }),
        );

    tabsBox.querySelectorAll("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.tab = b.dataset.tab;
        state.q = "";
        renderWorkspace();
      });
    });
    tabsBox.querySelectorAll("[data-new-section]").forEach(function (b) {
      b.addEventListener("click", function () {
        sectionForm();
      });
    });
    tabsBox.querySelectorAll("[data-delete-section]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        const section = b.dataset.deleteSection;
        const target = String(section || "").trim();
        store.removePersonalSection(target, t("generalSection"));
        state.q = "";
        state.tab = "all";
        toast(t("sectionDeleted"));
        renderWorkspace();
      });
    });
    const search = tabsBox.querySelector("#wsSearch");
    search.addEventListener(
      "input",
      debounce(function () {
        state.q = search.value;
        renderWorkspace();
      }, 180),
    );
    tabsBox
      .querySelector("[data-import-bookmarks]")
      .addEventListener("click", importBookmarks);
    tabsBox
      .querySelector("[data-export-links]")
      .addEventListener("click", exportBookmarks);
    gridBox.querySelectorAll("[data-add-link]").forEach(function (b) {
      b.addEventListener("click", function () {
        linkForm();
      });
    });
    gridBox.querySelectorAll("[data-all-apps]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.tab = "all";
        renderWorkspace();
      });
    });
    gridBox.addEventListener("click", function (e) {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        e.preventDefault();
        const p2 = store.personal();
        const id = favBtn.dataset.fav;
        p2.favorites =
          p2.favorites.indexOf(id) >= 0
            ? p2.favorites.filter(function (x) {
                return x !== id;
              })
            : p2.favorites.concat(id);
        store.savePersonal(p2);
        renderWorkspace();
        return;
      }
      const editBtn = e.target.closest("[data-edit-link]");
      if (editBtn) {
        const link = store.personal().links.filter(function (l) {
          return l.id === editBtn.dataset.editLink;
        })[0];
        if (link) linkForm(link);
        return;
      }
      const moveBtn = e.target.closest("[data-move]");
      if (moveBtn) {
        moveForm(moveBtn.dataset.move);
        return;
      }
      const delBtn = e.target.closest("[data-del-link]");
      if (delBtn) {
        confirmDialog(t("confirmDelete"), t("confirmDeleteText")).then(
          function (ok) {
            if (!ok) return;
            const p2 = store.personal();
            p2.links = p2.links.filter(function (l) {
              return l.id !== delBtn.dataset.delLink;
            });
            p2.favorites = p2.favorites.filter(function (x) {
              return x !== delBtn.dataset.delLink;
            });
            store.savePersonal(p2);
            toast(t("linkDeleted"));
            renderWorkspace();
          },
        );
      }
    });
    if (hadFocus) {
      const again = document.getElementById("wsSearch");
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    }
  }

  function sectionOptions() {
    return store.personal().sections.map(function (s) {
      return { value: s, label: s };
    });
  }

  function linkForm(link) {
    const sections = sectionOptions();
    if (!sections.length)
      sections.push({ value: t("generalSection"), label: t("generalSection") });
    ui.formModal({
      title: link ? t("edit") + " · " + link.title : t("addLink"),
      eyebrow: "portalWorkspace",
      fields: [
        {
          key: "title",
          label: "linkTitle",
          type: "text",
          required: true,
          wide: true,
        },
        {
          key: "url",
          label: "linkUrl",
          type: "url",
          required: true,
          wide: true,
          placeholderText: "https://",
        },
        {
          key: "section",
          label: "linkSection",
          type: "select",
          options: sections,
          wide: true,
        },
      ],
      values: link || { section: t("generalSection") },
      onSubmit: function (values) {
        values.url = normalizeUrl(values.url);
        if (!isValidUrl(values.url)) {
          toast(t("invalidUrl"), "error");
          return;
        }
        const p = store.personal();
        if (link) {
          p.links = p.links.map(function (l) {
            return l.id === link.id ? Object.assign({}, l, values) : l;
          });
        } else {
          p.links.push({
            id: uid("link"),
            title: values.title,
            url: values.url,
            section: values.section,
            icon: "fa-link",
          });
        }
        store.savePersonal(p);
        toast(t("linkSaved"));
        renderWorkspace();
      },
    });
  }

  function sectionForm() {
    ui.formModal({
      title: t("newSection"),
      eyebrow: "portalWorkspace",
      fields: [
        {
          key: "name",
          label: "sectionName",
          type: "text",
          required: true,
          wide: true,
          placeholderText: t("sectionPlaceholder"),
        },
      ],
      onSubmit: function (values) {
        values.name = String(values.name || "").trim();
        const p = store.personal();
        if (
          p.sections.some(function (section) {
            return (
              String(section || "")
                .trim()
                .toLocaleLowerCase() === values.name.toLocaleLowerCase()
            );
          })
        ) {
          toast(t("duplicateSection"), "error");
          return;
        }
        p.sections.push(values.name);
        store.savePersonal(p);
        state.tab = "sec:" + values.name;
        toast(t("sectionCreated"));
        renderWorkspace();
      },
    });
  }

  function moveForm(id) {
    const sections = sectionOptions();
    ui.formModal({
      title: t("moveTo"),
      eyebrow: "portalWorkspace",
      fields: [
        {
          key: "section",
          label: "linkSection",
          type: "select",
          options: sections,
          wide: true,
        },
      ],
      onSubmit: function (values) {
        const p = store.personal();
        p.links = p.links.map(function (l) {
          return l.id === id
            ? Object.assign({}, l, { section: values.section })
            : l;
        });
        store.savePersonal(p);
        toast(t("recordSaved"));
        renderWorkspace();
      },
    });
  }

  function importBookmarks() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".html,.htm";
    input.addEventListener("change", function () {
      const file = input.files[0];
      if (!file) return;
      readFile(file).then(function (text) {
        const doc = new DOMParser().parseFromString(text, "text/html");
        const anchors = Array.prototype.slice.call(doc.querySelectorAll("a"));
        const p = store.personal();
        let count = 0;
        anchors.forEach(function (a) {
          const href = a.getAttribute("href") || "";
          if (!/^https?:/i.test(href)) return;
          p.links.push({
            id: uid("link"),
            title: (a.textContent || "").trim() || href,
            url: href,
            section: t("generalSection"),
            icon: "fa-globe",
          });
          count++;
        });
        store.savePersonal(p);
        toast(count + " " + t("bookmarksImported"));
        renderWorkspace();
      });
    });
    input.click();
  }

  function exportBookmarks() {
    const p = store.personal();
    csvDownload(
      "le-royal-my-links.csv",
      p.links.map(function (l) {
        return {
          title: l.title,
          url: l.url,
          section: l.section || t("generalSection"),
        };
      }),
    );
  }

  /* ---------------- phone directory ---------------- */
  function phoneDirectory() {
    const view = document.getElementById("view");
    const records = store.list("phonebook");
    const departments = records
      .map(function (record) {
        return record.department || "";
      })
      .filter(function (department, index, all) {
        return department && all.indexOf(department) === index;
      })
      .sort();
    const ready = Boolean(state.dirDept || state.dirQ.trim());
    let list = state.dirDept
      ? records.filter(function (record) {
          return record.department === state.dirDept;
        })
      : records.slice();
    if (state.dirQ.trim()) {
      const q = state.dirQ.toLowerCase();
      list = list.filter(function (e) {
        return ["ext", "position", "name", "number", "phone"].some(
          function (k) {
            return (
              String(e[k] || "")
                .toLowerCase()
                .indexOf(q) >= 0
            );
          },
        );
      });
    }
    const canImport = auth.role === "fo" || auth.role === "admin";
    const actions = canImport
      ? ui.button(t("addPhoneRecord"), {
          icon: "fa-plus",
          attrs: "data-add-phone",
        }) +
        ui.button(t("importCsv"), {
          variant: "ghost",
          icon: "fa-file-csv",
          attrs: "data-import-phone",
        }) +
        ui.button(t("importGoogleSheet"), {
          variant: "ghost",
          icon: "fa-table",
          attrs: "data-import-sheet-phone",
        }) +
        ui.button(t("clearPhoneDirectory"), {
          variant: "ghost danger",
          icon: "fa-trash-can",
          attrs: "data-delete-all-phone",
        })
      : "";
    const hadFocus =
      document.activeElement && document.activeElement.id === "dirSearch";
    view.innerHTML =
      ui.head({
        eyebrow: t("people"),
        title: t("phoneDirectory"),
        subtitle: t("phoneDirectorySubtitle"),
        actions: actions,
      }) +
      '<section class="card phone-directory-card" dir="' +
      (currentLang === "ar" ? "rtl" : "ltr") +
      '"><div class="card-body"><div class="toolbar"><select class="input select phone-department-select" id="dirDept"><option value="">' +
      esc(t("selectPhoneDepartment")) +
      "</option>" +
      departments
        .map(function (department) {
          return (
            '<option value="' +
            esc(department) +
            '"' +
            (state.dirDept === department ? " selected" : "") +
            ">" +
            esc(department) +
            "</option>"
          );
        })
        .join("") +
      '</select><div class="search-inline"><i class="fa-solid fa-magnifying-glass"></i><input id="dirSearch" placeholder="' +
      esc(t("searchPhoneDirectory")) +
      '" value="' +
      esc(state.dirQ) +
      '"></div>' +
      "</div>" +
      (ready && list.length
        ? '<div class="table-wrap"><table class="data-table phone-table"><thead><tr><th>' +
          esc(t("extension")) +
          "</th><th>" +
          esc(t("position")) +
          "</th><th>" +
          esc(t("fullName")) +
          "</th><th>" +
          esc(t("number")) +
          "</th><th>" +
          (canImport ? esc(t("actions")) : "") +
          "</th></tr></thead><tbody>" +
          list
            .map(function (r) {
              return (
                '<tr><td data-label="' +
                esc(t("extension")) +
                '" dir="ltr">' +
                esc(r.ext || r.extension || r.Extension || "—") +
                '</td><td data-label="' +
                esc(t("position")) +
                '">' +
                esc(r.position || "—") +
                '</td><td data-label="' +
                esc(t("fullName")) +
                '"><strong>' +
                esc(r.name || "—") +
                '</strong></td><td data-label="' +
                esc(t("number")) +
                '" dir="ltr">' +
                esc(r.number || r.phone || "—") +
                '</td><td class="td-actions">' +
                (canImport
                  ? '<button class="icon-btn" data-edit-phone="' +
                    esc(r.id) +
                    '"><i class="fa-solid fa-pen"></i></button><button class="icon-btn danger" data-del-phone="' +
                    esc(r.id) +
                    '"><i class="fa-solid fa-trash"></i></button>'
                  : "") +
                "</td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div>"
        : emptyBox(
            "fa-address-book",
            ready ? t("noPhoneRecords") : t("selectPhoneDepartment"),
            ready ? t("noPhoneRecordsText") : t("selectPhoneSearch"),
            "",
          )) +
      "</div></section>";
    const search = view.querySelector("#dirSearch");
    search.addEventListener(
      "input",
      debounce(function () {
        state.dirQ = search.value;
        phoneDirectory();
      }, 200),
    );
    view.querySelector("#dirDept").addEventListener("change", function (event) {
      state.dirDept = event.target.value;
      phoneDirectory();
    });
    if (hadFocus) {
      const again = view.querySelector("#dirSearch");
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    }
    function saveRows(rows) {
      let count = 0;
      rows.forEach(function (r) {
        const record = {
          id: r.id || uid("phone"),
          ext: csvValue(r, ["ext", "extension"]),
          position: csvValue(r, ["position", "title"]),
          name: csvValue(r, ["name", "full name"]),
          number: csvValue(r, ["number", "dect", "phone"]),
          department: csvValue(r, ["department", "dept"]),
        };
        if (record.name || record.ext || record.position || record.number) {
          store.upsert("phonebook", record);
          count++;
        }
      });
      toast(count + " " + t("importedRows"));
      phoneDirectory();
    }
    function phoneForm(record) {
      ui.formModal({
        title: record ? t("edit") : t("addPhoneRecord"),
        eyebrow: "phoneDirectory",
        fields: [
          {
            key: "department",
            label: "department",
            type: "select",
            options: departments.map(function (department) {
              return { value: department, label: department };
            }),
            required: true,
          },
          { key: "ext", label: "extension", type: "text" },
          { key: "position", label: "position", type: "text" },
          { key: "name", label: "fullName", type: "text", required: true },
          { key: "number", label: "number", type: "tel" },
        ],
        values: Object.assign({}, record || {}, {
          number: (record && (record.number || record.phone)) || "",
        }),
        onSubmit: function (v) {
          store.upsert(
            "phonebook",
            Object.assign({}, record || {}, v, {
              id: (record && record.id) || uid("phone"),
            }),
          );
          toast(t("recordSaved"));
          phoneDirectory();
        },
      });
    }
    function importFile() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".csv,.tsv,.txt";
      input.onchange = function () {
        if (input.files[0])
          csvRowsFromFile(input.files[0])
            .then(saveRows)
            .catch(function () {
              toast(t("csvImportFailed"), "error");
            });
      };
      input.click();
    }
    function importSheet() {
      const modal = openModal(
        '<div class="modal-head"><div><p class="eyebrow">' +
          esc(t("phoneDirectory")) +
          "</p><h3>" +
          esc(t("importGoogleSheet")) +
          '</h3></div><button class="icon-btn" data-close type="button"><i class="fa-solid fa-xmark"></i></button></div><form id="phoneSheet"><div class="field"><label>' +
          esc(t("googleSheetUrl")) +
          '</label><input class="input" name="url" type="url" required placeholder="https://docs.google.com/spreadsheets/d/..." dir="ltr"></div><div class="modal-foot"><button class="btn ghost" data-close type="button">' +
          esc(t("cancel")) +
          '</button><button class="btn primary" type="submit">' +
          esc(t("importData")) +
          "</button></div></form>",
        "md",
      );
      modal.querySelector("#phoneSheet").onsubmit = function (e) {
        e.preventDefault();
        csvRowsFromUrl(e.currentTarget.url.value)
          .then(function (rows) {
            closeModal();
            saveRows(rows);
          })
          .catch(function () {
            toast(t("csvImportFailed"), "error");
          });
      };
    }
    view.querySelectorAll("[data-add-phone]").forEach(function (b) {
      b.onclick = function () {
        phoneForm();
      };
    });
    view.querySelectorAll("[data-import-phone]").forEach(function (b) {
      b.onclick = importFile;
    });
    view.querySelectorAll("[data-import-sheet-phone]").forEach(function (b) {
      b.onclick = importSheet;
    });
    view.querySelectorAll("[data-delete-all-phone]").forEach(function (b) {
      b.onclick = function () {
        confirmDialog(
          t("clearPhoneDirectory"),
          t("deleteAllPhoneConfirm"),
        ).then(function (ok) {
          if (!ok) return;
          store.data.phonebook = [];
          store.save();
          state.dirDept = "";
          state.dirQ = "";
          toast(t("recordDeleted"));
          phoneDirectory();
        });
      };
    });
    view.querySelectorAll("[data-edit-phone]").forEach(function (b) {
      b.onclick = function () {
        phoneForm(store.find("phonebook", b.dataset.editPhone));
      };
    });
    view.querySelectorAll("[data-del-phone]").forEach(function (b) {
      b.onclick = function () {
        confirmDialog(t("confirmDelete"), t("confirmDeleteText")).then(
          function (ok) {
            if (ok) {
              store.remove("phonebook", b.dataset.delPhone);
              phoneDirectory();
            }
          },
        );
      };
    });
  }

  /* ---------------- settings ---------------- */
  function settings() {
    const view = document.getElementById("view");
    const s = store.data.settings || {};
    const roleOptions = ["admin", "hr", "it", "fo", "employee"].map(
      function (r) {
        return { value: r, label: t(r === "fo" ? "operations" : r) };
      },
    );
    view.innerHTML =
      ui.head({
        eyebrow: t("account"),
        title: t("settings"),
        subtitle: t("settingsSubtitle"),
      }) +
      '<div class="grid-2">' +
      ui.card({
        title: t("general"),
        body:
          '<div class="form-grid">' +
          '<div class="field"><label>' +
          esc(t("displayName")) +
          '</label><input class="input" id="setName" value="' +
          esc(auth.profile.name) +
          '"></div>' +
          '<div class="field"><label>' +
          esc(t("language")) +
          '</label><select class="input" id="setLang"><option value="en"' +
          (currentLang === "en" ? " selected" : "") +
          '>English</option><option value="ar"' +
          (currentLang === "ar" ? " selected" : "") +
          ">العربية</option></select></div>" +
          '<div class="field"><label>' +
          esc(t("theme")) +
          '</label><select class="input" id="setTheme"><option value="light"' +
          (document.documentElement.dataset.theme !== "dark"
            ? " selected"
            : "") +
          ">" +
          esc(t("light")) +
          '</option><option value="dark"' +
          (document.documentElement.dataset.theme === "dark"
            ? " selected"
            : "") +
          ">" +
          esc(t("dark")) +
          "</option></select></div>" +
          '<div class="field"><label>' +
          esc(t("accentColor")) +
          '</label><select class="input" id="setAccent">' +
          ["burgundy", "gold", "navy", "forest", "charcoal"]
            .map(function (a) {
              return (
                '<option value="' +
                a +
                '"' +
                (s.accent === a ? " selected" : "") +
                ">" +
                esc(t(a)) +
                "</option>"
              );
            })
            .join("") +
          "</select></div>" +
          (auth.role === "admin"
            ? '<div class="field wide"><label>' +
              esc(t("previewRole")) +
              '</label><select class="input" id="setRole">' +
              roleOptions
                .map(function (r) {
                  return (
                    '<option value="' +
                    r.value +
                    '"' +
                    (auth.role === r.value ? " selected" : "") +
                    ">" +
                    esc(r.label) +
                    "</option>"
                  );
                })
                .join("") +
              "</select><small>" +
              esc(t("rolePreviewHint")) +
              "</small></div>"
            : "") +
          "</div>",
      }) +
      ui.card({
        title: t("dataManagement"),
        body:
          '<p class="muted" style="font-size:12.5px;margin-bottom:14px">' +
          esc(t("dataText")) +
          "</p>" +
          (store.find("employees", "emp_1")
            ? '<div class="section-note" style="margin-bottom:14px"><i class="fa-solid fa-circle-info"></i><span>' +
              esc(t("previewNote")) +
              "</span></div>"
            : "") +
          '<div class="page-actions">' +
          ui.button(t("exportAll"), {
            variant: "ghost",
            icon: "fa-download",
            attrs: 'id="exportAll"',
          }) +
          ui.button(t("importAll"), {
            variant: "ghost",
            icon: "fa-upload",
            attrs: 'id="importAll"',
          }) +
          "</div>" +
          '<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><div class="page-actions">' +
          ui.button(t("resetData"), {
            variant: "ghost",
            icon: "fa-rotate-left",
            attrs: 'id="resetAll"',
          }) +
          (store.find("employees", "emp_1")
            ? ""
            : ui.button(t("loadPreview"), {
                variant: "ghost",
                icon: "fa-wand-magic-sparkles",
                attrs: 'id="loadPreview"',
              })) +
          "</div></div>" +
          '<input type="file" id="importFile" accept="application/json" hidden>',
      }) +
      "</div>" +
      '<div style="margin-top:18px">' +
      ui.card({
        title: t("aboutPortal"),
        body:
          '<div class="info-row"><span>' +
          esc(t("hotel")) +
          '</span><strong>Amman, Jordan</strong></div><div class="info-row"><span>' +
          esc(t("version")) +
          '</span><strong>2.0</strong></div><div class="info-row"><span>HTML · CSS · JavaScript</span><strong>' +
          esc(t("tagline")) +
          "</strong></div>",
      }) +
      "</div>";

    view.querySelector("#setName").addEventListener("change", function (e) {
      auth.setName(e.target.value.trim());
      renderPage(false);
    });
    view.querySelector("#setLang").addEventListener("change", function (e) {
      setLanguage(e.target.value);
    });
    view.querySelector("#setTheme").addEventListener("change", function (e) {
      Portal.applyTheme(e.target.value);
    });
    view.querySelector("#setAccent").addEventListener("change", function (e) {
      store.data.settings.accent = e.target.value;
      store.save();
      document.documentElement.dataset.accent = e.target.value;
    });
    const roleSelect = view.querySelector("#setRole");
    if (roleSelect)
      roleSelect.addEventListener("change", function (e) {
        auth.setRole(e.target.value);
      });
    view.querySelector("#exportAll").addEventListener("click", function () {
      downloadFile("le-royal-portal-backup.json", store.exportAll());
      toast(t("exported"));
    });
    const file = view.querySelector("#importFile");
    view.querySelector("#importAll").addEventListener("click", function () {
      file.click();
    });
    file.addEventListener("change", function () {
      if (!file.files[0]) return;
      readFile(file.files[0])
        .then(function (text) {
          store.importAll(text);
          toast(t("imported"));
          renderPage(false);
        })
        .catch(function () {
          toast(t("importFailed"), "error");
        });
    });
    view.querySelector("#resetAll").addEventListener("click", function () {
      confirmDialog(t("resetData"), t("resetConfirm")).then(function (ok) {
        if (ok) {
          store.reset();
          toast(t("resetDone"));
          renderPage(false);
        }
      });
    });
    const preview = view.querySelector("#loadPreview");
    if (preview)
      preview.addEventListener("click", function () {
        store.loadPreview();
        toast(t("previewLoaded"));
        renderPage(false);
      });
  }

  /* ---------------- personal settings ---------------- */
  function personalSettings() {
    const view = document.getElementById("view");
    const p = store.personal();
    view.innerHTML =
      ui.head({
        eyebrow: t("account"),
        title: t("personalSettings"),
        subtitle: t("personalSubtitle"),
      }) +
      '<div class="grid-2">' +
      ui.card({
        title: t("preferences"),
        body:
          '<div class="form-grid">' +
          '<div class="field"><label>' +
          esc(t("displayName")) +
          '</label><input class="input" id="pName" value="' +
          esc(auth.profile.name) +
          '"></div>' +
          '<div class="field"><label>' +
          esc(t("language")) +
          '</label><select class="input" id="pLang"><option value="en"' +
          (currentLang === "en" ? " selected" : "") +
          '>English</option><option value="ar"' +
          (currentLang === "ar" ? " selected" : "") +
          ">العربية</option></select></div>" +
          '<div class="field"><label>' +
          esc(t("theme")) +
          '</label><select class="input" id="pTheme"><option value="light"' +
          (document.documentElement.dataset.theme !== "dark"
            ? " selected"
            : "") +
          ">" +
          esc(t("light")) +
          '</option><option value="dark"' +
          (document.documentElement.dataset.theme === "dark"
            ? " selected"
            : "") +
          ">" +
          esc(t("dark")) +
          "</option></select></div>" +
          '<div class="field"><label>' +
          esc(t("role")) +
          '</label><input class="input" value="' +
          esc(auth.roleLabel()) +
          '" disabled></div></div>',
      }) +
      ui.card({
        title: t("personalData"),
        body:
          '<p class="muted" style="font-size:12.5px;margin-bottom:14px">' +
          esc(t("personalDataText")) +
          "</p>" +
          '<div class="info-row"><span>' +
          esc(t("myLinks")) +
          "</span><strong>" +
          p.links.length +
          "</strong></div>" +
          '<div class="info-row"><span>' +
          esc(t("sections")) +
          "</span><strong>" +
          p.sections.length +
          "</strong></div>" +
          '<div class="info-row"><span>' +
          esc(t("favorites")) +
          "</span><strong>" +
          p.favorites.length +
          "</strong></div>" +
          '<div class="page-actions" style="margin-top:16px">' +
          ui.button(t("exportPersonal"), {
            variant: "ghost",
            icon: "fa-download",
            attrs: 'id="pExport"',
          }) +
          ui.button(t("importPersonal"), {
            variant: "ghost",
            icon: "fa-upload",
            attrs: 'id="pImport"',
          }) +
          "</div>" +
          '<input type="file" id="pFile" accept="application/json" hidden>',
      }) +
      "</div>";
    view.querySelector("#pName").addEventListener("change", function (e) {
      auth.setName(e.target.value.trim());
      renderPage(false);
    });
    view.querySelector("#pLang").addEventListener("change", function (e) {
      setLanguage(e.target.value);
    });
    view.querySelector("#pTheme").addEventListener("change", function (e) {
      Portal.applyTheme(e.target.value);
    });
    view.querySelector("#pExport").addEventListener("click", function () {
      csvDownload(
        "le-royal-personal-links.csv",
        store.personal().links.map(function (l) {
          return {
            title: l.title,
            url: l.url,
            section: l.section || t("generalSection"),
          };
        }),
      );
      toast(t("exported"));
    });
    const pFile = view.querySelector("#pFile");
    view.querySelector("#pImport").addEventListener("click", function () {
      pFile.click();
    });
    pFile.addEventListener("change", function () {
      if (!pFile.files[0]) return;
      readFile(pFile.files[0])
        .then(function (text) {
          const parsed = JSON.parse(text);
          if (!parsed || parsed.type !== "le-royal-personal" || !parsed.data)
            throw new Error("invalid");
          store.savePersonal(
            Object.assign(
              { links: [], sections: [], favorites: [] },
              parsed.data,
            ),
          );
          toast(t("imported"));
          renderPage(false);
        })
        .catch(function () {
          toast(t("importFailed"), "error");
        });
    });
  }

  Pages.index = dashboard;
  Pages["phone-directory"] = phoneDirectory;
  Pages.settings = settings;
  Pages["personal-settings"] = personalSettings;
})();
