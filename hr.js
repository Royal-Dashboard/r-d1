/* Human Resources workspace */
(function () {
  "use strict";
  const DEPARTMENTS = [
    "Front Office",
    "Housekeeping",
    "Food & Beverage",
    "Human Resources",
    "Information Technology",
    "Engineering",
    "Finance",
    "Sales & Marketing",
    "Security",
    "Spa & Recreation",
    "General Management",
  ];

  function hrDashboard() {
    const view = document.getElementById("view");
    const employees = store.list("employees");
    const hires = store.list("newHires");
    const anns = store.list("announcements");
    const recs = store.list("recognition");
    const byDept = {};
    employees.forEach(function (e) {
      byDept[e.department || "—"] = (byDept[e.department || "—"] || 0) + 1;
    });
    const max = Math.max.apply(
      null,
      Object.keys(byDept)
        .map(function (k) {
          return byDept[k];
        })
        .concat([1]),
    );

    view.innerHTML =
      ui.head({
        eyebrow: t("departments"),
        title: t("hr"),
        subtitle: t("hrSubtitle"),
        actions: ui.button(t("addAnnouncement"), {
          icon: "fa-bullhorn",
          href: "hr-announcements.html",
        }),
      }) +
      '<div class="stat-grid">' +
      ui.stat({
        icon: "fa-user-plus",
        label: t("newHiresThisMonth"),
        value: hires.length,
        meta: t("newHires"),
        tone: "green",
        href: "hr-new-hires.html",
      }) +
      ui.stat({
        icon: "fa-bullhorn",
        label: t("openAnnouncements"),
        value: anns.length,
        meta: t("announcements"),
        tone: "gold",
        href: "hr-announcements.html",
      }) +
      ui.stat({
        icon: "fa-award",
        label: t("recognitions"),
        value: recs.length,
        meta: t("employeeOfMonth"),
        tone: "blue",
        href: "hr-recognition.html",
      }) +
      "</div>" +
      '<div class="dashboard-grid"><div class="stack">' +
      ui.card({
        title: t("departmentOverview"),
        subtitle: t("employeeSubtitle"),
        body: Object.keys(byDept).length
          ? Object.keys(byDept)
              .sort()
              .map(function (k) {
                return (
                  '<div class="bar-row"><span>' +
                  esc(k) +
                  '</span><div class="progress"><span style="width:' +
                  Math.round((byDept[k] / max) * 100) +
                  '%"></span></div><span>' +
                  byDept[k] +
                  "</span></div>"
                );
              })
              .join("")
          : ui.empty({
              icon: "fa-chart-simple",
              title: t("noEmployees"),
              text: t("noEmployeesText"),
              action: ui.button(t("addNewHire"), {
                icon: "fa-plus",
                href: "hr-new-hires.html",
              }),
            }),
      }) +
      ui.card({
        title: t("quickActions"),
        body:
          '<div class="card-grid">' +
          [
            ["hr-new-hires", "fa-user-plus", "manageNewHires"],
            ["hr-recognition", "fa-award", "manageRecognition"],
            ["hr-announcements", "fa-bullhorn", "manageAnnouncements"],
            ["hr-motivations", "fa-quote-left", "manageMotivations"],
          ]
            .map(function (q) {
              return (
                '<a class="person-card" href="' +
                q[0] +
                '.html"><div class="person-card-top"><span class="app-tile-icon"><i class="fa-solid ' +
                q[1] +
                '"></i></span><div><strong>' +
                esc(t(q[2])) +
                "</strong><small>" +
                esc(t("viewAll")) +
                "</small></div></div></a>"
              );
            })
            .join("") +
          "</div>",
      }) +
      '</div><div class="hr-side-grid">' +
      ui.card({
        title: t("recentAnnouncements"),
        actions:
          '<a class="link-btn" href="hr-announcements.html">' +
          esc(t("viewAll")) +
          "</a>",
        body: anns.length
          ? '<div class="list announcement-list">' +
            anns
              .slice(0, 4)
              .map(function (a) {
                return (
                  '<div class="list-item">' +
                  (a.photo
                    ? '<img class="announcement-thumb" src="' +
                      esc(a.photo) +
                      '" alt="" loading="lazy">'
                    : '<span class="list-icon"><i class="fa-solid fa-bullhorn"></i></span>') +
                  '<div class="list-copy"><strong>' +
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
          : ui.empty({
              icon: "fa-bullhorn",
              title: t("noAnnouncements"),
              text: t("noAnnouncementsText"),
              action: ui.button(t("addAnnouncement"), {
                icon: "fa-plus",
                href: "hr-announcements.html",
              }),
            }),
      }) +
      ui.card({
        title: t("newHires"),
        actions:
          '<a class="link-btn" href="hr-new-hires.html">' +
          esc(t("viewAll")) +
          "</a>",
        body: hires.length
          ? '<div class="list">' +
            hires
              .slice(0, 3)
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
                  esc(formatDate(h.startDate)) +
                  "</small></div></div>"
                );
              })
              .join("") +
            "</div>"
          : ui.empty({
              icon: "fa-user-plus",
              title: t("noNewHires"),
              text: t("noNewHiresText"),
            }),
      }) +
      "</div></div>";
  }

  const employeesPage = ui.crudPage({
    collection: "employees",
    eyebrow: "hr",
    title: "employees",
    subtitle: "employeeSubtitle",
    addLabel: "addEmployee",
    editLabel: "editEmployee",
    emptyIcon: "fa-users",
    emptyTitle: "noEmployees",
    emptyText: "noEmployeesText",
    searchLabel: "searchEmployees",
    searchKeys: ["name", "nameAr", "empNo", "title", "department", "email"],
    titleKey: "name",
    columns: [
      {
        key: "name",
        label: "fullName",
        render: function (r) {
          return (
            '<div class="cell-person">' +
            ui.avatar(r.name, r.photo) +
            "<div><strong>" +
            esc(r.name) +
            "</strong><small>" +
            esc(r.empNo || "") +
            "</small></div></div>"
          );
        },
      },
      { key: "title", label: "jobTitle" },
      { key: "department", label: "department" },
      { key: "email", label: "email" },
      {
        key: "status",
        label: "status",
        render: function (r) {
          return ui.badge(
            t(
              r.status === "on-leave"
                ? "onLeave"
                : r.status === "inactive"
                  ? "inactive"
                  : "active",
            ),
            r.status === "active"
              ? "success"
              : r.status === "on-leave"
                ? "warning"
                : "neutral",
          );
        },
      },
    ],
    fields: [
      { key: "name", label: "fullName", type: "text", required: true },
      { key: "nameAr", label: "fullNameAr", type: "text" },
      { key: "empNo", label: "employeeNo", type: "text" },
      { key: "title", label: "jobTitle", type: "text" },
      { key: "titleAr", label: "jobTitleAr", type: "text" },
      {
        key: "department",
        label: "department",
        type: "select",
        options: DEPARTMENTS,
      },
      { key: "email", label: "email", type: "email" },
      { key: "phone", label: "phone", type: "tel" },
      { key: "ext", label: "extension", type: "text" },
      { key: "joinDate", label: "joinDate", type: "date" },
      {
        key: "status",
        label: "status",
        type: "select",
        options: [
          { value: "active", label: "Active" },
          { value: "on-leave", label: "On leave" },
          { value: "inactive", label: "Inactive" },
        ],
      },
      { key: "manager", label: "manager", type: "text" },
      {
        key: "photo",
        label: "changePhoto",
        type: "url",
        wide: true,
        hint: "imageHint",
      },
    ],
    defaults: { status: "active" },
    csvImport: true,
    csvMap: {
      name: ["name", "Name", "fullName"],
      nameAr: ["nameAr", "NameAr"],
      empNo: ["empNo", "Employee No", "employeeNo"],
      title: ["title", "Title", "position"],
      department: ["department", "Department"],
      email: ["email", "Email"],
      phone: ["phone", "Phone"],
      ext: ["ext", "Ext", "extension"],
      joinDate: ["joinDate", "Join Date"],
      status: ["status", "Status"],
    },
  });

  const newHiresPage = ui.crudPage({
    collection: "newHires",
    eyebrow: "hr",
    title: "manageNewHires",
    subtitle: "newHireSubtitle",
    addLabel: "manageNewHires",
    editLabel: "edit",
    emptyIcon: "fa-user-plus",
    emptyTitle: "noNewHires",
    emptyText: "noNewHiresText",
    layout: "cards",
    titleKey: "name",
    fields: [
      { key: "name", label: "fullName", type: "text", required: true },
      { key: "title", label: "position", type: "text" },
      {
        key: "department",
        label: "department",
        type: "select",
        options: DEPARTMENTS,
      },
      { key: "startDate", label: "startDate", type: "date" },
      { key: "message", label: "welcomeMessage", type: "textarea", wide: true },
      { key: "photo", label: "photoUrl", type: "url", wide: true },
    ],
    cardRender: function (rows) {
      return (
        '<div class="card-grid">' +
        rows
          .map(function (h) {
            return (
              '<div class="person-card"><div class="person-card-top">' +
              ui.avatar(h.name, h.photo, "lg") +
              "<div><strong>" +
              esc(h.name) +
              "</strong><small>" +
              esc(loc(h, "title")) +
              " · " +
              esc(departmentLabel(h.department)) +
              "</small></div></div>" +
              (loc(h, "message")
                ? '<p class="muted" style="font-size:12px">' +
                  esc(loc(h, "message")) +
                  "</p>"
                : "") +
              '<div class="person-card-foot"><span>' +
              esc(t("startDate") + ": " + formatDate(h.startDate)) +
              "</span><span>" +
              '<button class="icon-btn" data-edit="' +
              esc(h.id) +
              '"><i class="fa-solid fa-pen"></i></button><button class="icon-btn danger" data-del="' +
              esc(h.id) +
              '"><i class="fa-solid fa-trash"></i></button></span></div></div>'
            );
          })
          .join("") +
        "</div>"
      );
    },
    csvImport: true,
    csvMap: {
      name: ["name", "Name", "fullName"],
      title: ["title", "Title", "position"],
      department: ["department", "Department"],
      startDate: ["startDate", "Start Date"],
      message: ["message", "Message"],
      photo: ["photo", "Photo"],
    },
  });

  const recognitionPage = ui.crudPage({
    collection: "recognition",
    eyebrow: "hr",
    title: "manageRecognition",
    subtitle: "recognitionSubtitle",
    addLabel: "manageRecognition",
    editLabel: "edit",
    emptyIcon: "fa-award",
    emptyTitle: "noRecognition",
    emptyText: "noRecognitionText",
    layout: "cards",
    titleKey: "name",
    fields: [
      { key: "name", label: "awardee", type: "text", required: true },
      { key: "title", label: "jobTitle", type: "text" },
      {
        key: "department",
        label: "department",
        type: "select",
        options: DEPARTMENTS,
      },
      { key: "month", label: "awardMonth", type: "month" },
      { key: "message", label: "message", type: "textarea", wide: true },
      { key: "photo", label: "photoUrl", type: "url", wide: true },
    ],
    cardRender: function (rows) {
      return (
        '<div class="card-grid">' +
        rows
          .map(function (r) {
            return (
              '<div class="person-card"><div class="recognition-feature">' +
              ui.avatar(r.name, r.photo, "xl") +
              "<h3>" +
              esc(r.name) +
              "</h3><span>" +
              esc(r.title || "") +
              "</span>" +
              '<span class="badge tone-wine month-chip">' +
              esc(r.month || "") +
              "</span>" +
              (r.message ? '<p>"' + esc(r.message) + '"</p>' : "") +
              "</div>" +
              '<div class="person-card-foot"><span>' +
              esc(r.department || "") +
              '</span><span><button class="icon-btn" data-edit="' +
              esc(r.id) +
              '"><i class="fa-solid fa-pen"></i></button><button class="icon-btn danger" data-del="' +
              esc(r.id) +
              '"><i class="fa-solid fa-trash"></i></button></span></div></div>'
            );
          })
          .join("") +
        "</div>"
      );
    },
    csvImport: true,
    csvMap: {
      name: ["name", "Name"],
      title: ["title", "Title", "position"],
      department: ["department", "Department"],
      month: ["month", "Month"],
      message: ["message", "Message"],
      photo: ["photo", "Photo"],
    },
  });

  const announcementsPage = ui.crudPage({
    collection: "announcements",
    eyebrow: "hr",
    title: "manageAnnouncements",
    subtitle: "announcementSubtitle",
    addLabel: "addAnnouncement",
    editLabel: "edit",
    emptyIcon: "fa-bullhorn",
    emptyTitle: "noAnnouncements",
    emptyText: "noAnnouncementsText",
    layout: "cards",
    titleKey: "title",
    searchKeys: ["title", "body", "category", "author"],
    fields: [
      {
        key: "title",
        label: "title",
        type: "text",
        required: true,
        wide: true,
      },
      {
        key: "body",
        label: "body",
        type: "textarea",
        required: true,
        wide: true,
      },
      {
        key: "category",
        label: "category",
        type: "select",
        options: [
          "Operations",
          "Human Resources",
          "Information Technology",
          "Front Office",
          "General",
        ],
      },
      {
        key: "priority",
        label: "priority",
        type: "select",
        options: [
          { value: "normal", label: "Normal" },
          { value: "important", label: "Important" },
          { value: "urgent", label: "Urgent" },
        ],
      },
      { key: "author", label: "author", type: "text" },
      { key: "date", label: "date", type: "date" },
      {
        key: "photo",
        label: "photoUrl",
        type: "image",
        wide: true,
        hint: "imageFormats",
      },
      {
        key: "pinned",
        label: "pinned",
        type: "select",
        options: [
          { value: "no", label: "No" },
          { value: "yes", label: "Yes" },
        ],
      },
    ],
    defaults: {
      priority: "normal",
      date: new Date().toISOString().slice(0, 10),
      pinned: "no",
      author: "HR Department",
    },
    cardRender: function (rows) {
      return (
        '<div class="card-grid">' +
        rows
          .map(function (a) {
            const tone =
              a.priority === "urgent"
                ? "danger"
                : a.priority === "important"
                  ? "warning"
                  : "neutral";
            return (
              '<div class="person-card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center">' +
              ui.badge(t(a.priority || "normal"), tone) +
              (a.pinned === "yes" ? ui.badge(t("pinned"), "wine") : "") +
              "</div>" +
              (a.photo
                ? '<img class="announcement-card-image" src="' +
                  esc(a.photo) +
                  '" alt="" loading="lazy">'
                : "") +
              '<div><strong style="font-size:13.5px">' +
              esc(loc(a, "title")) +
              '</strong><p class="muted" style="font-size:12px;margin-top:5px">' +
              esc(loc(a, "body")) +
              "</p></div>" +
              '<div class="person-card-foot"><span>' +
              esc(a.author || "") +
              " · " +
              esc(formatDate(a.date, false)) +
              '</span><span><button class="icon-btn" data-edit="' +
              esc(a.id) +
              '"><i class="fa-solid fa-pen"></i></button><button class="icon-btn danger" data-del="' +
              esc(a.id) +
              '"><i class="fa-solid fa-trash"></i></button></span></div></div>'
            );
          })
          .join("") +
        "</div>"
      );
    },
    csvImport: true,
    csvMap: {
      title: ["title", "Title"],
      body: ["body", "Body", "message"],
      category: ["category", "Category"],
      priority: ["priority", "Priority"],
      author: ["author", "Author"],
      date: ["date", "Date"],
      pinned: ["pinned", "Pinned"],
      photo: ["photo", "Photo", "image", "Image", "photoUrl"],
    },
  });

  Pages.hr = hrDashboard;
  Pages["hr-employees"] = employeesPage;
  Pages["hr-new-hires"] = newHiresPage;
  Pages["hr-recognition"] = recognitionPage;
  Pages["hr-announcements"] = announcementsPage;
})();
