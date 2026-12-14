/* Role handling. Frontend preview only: production must verify roles on the server. */
(function () {
  "use strict";
  const ROLES = {
    admin: { label: "admin", pages: ["hr", "it", "front-office"] },
    hr: { label: "hr", pages: ["hr"] },
    it: { label: "it", pages: ["it"] },
    fo: { label: "fo", pages: ["fo"] },
    employee: { label: "employee", pages: [] },
  };
  const PAGE_DEPARTMENT = {
    hr: "hr",
    "hr-new-hires": "hr",
    "hr-recognition": "hr",
    "hr-announcements": "hr",
    "hr-motivations": "hr",
    "it-motivations": "hr",
    it: "it",
    "it-applications": "it",
    "it-categories": "it",
    "it-appearance": "it",
    "fo-occupancy": "fo",
  };
  const auth = {
    roles: ROLES,
    role: localStorage.getItem("lr_role") || "employee",
    profile: {
      name: localStorage.getItem("lr_user_name") || "",
      department: "",
      title: "",
    },
    isLoggedIn: function () {
      return (
        auth.role === "employee" || localStorage.getItem("lr_session") === "1"
      );
    },
    login: function (role, name) {
      if (!ROLES[role] || role === "employee") return false;
      auth.role = role;
      auth.profile.name = String(name || "").trim();
      localStorage.setItem("lr_role", role);
      localStorage.setItem("lr_user_name", auth.profile.name);
      localStorage.setItem("lr_session", "1");
      return true;
    },
    logout: function () {
      localStorage.removeItem("lr_session");
      localStorage.removeItem("lr_role");
      localStorage.removeItem("lr_user_name");
      auth.role = "employee";
      auth.profile.name = "";
      location.href = "index.html";
    },
    setRole: function (role) {
      if (!ROLES[role]) return;
      auth.role = role;
      localStorage.setItem("lr_role", role);
      document.dispatchEvent(new CustomEvent("portal:role"));
    },
    setName: function (name) {
      auth.profile.name = name;
      localStorage.setItem("lr_user_name", name);
    },
    roleLabel: function () {
      return t(ROLES[auth.role] ? ROLES[auth.role].label : "employee");
    },
    can: function (page) {
      const dept = PAGE_DEPARTMENT[page];
      if (!dept) return true;
      if (auth.role === "admin") return auth.isLoggedIn();
      return ROLES[auth.role] && ROLES[auth.role].pages.indexOf(dept) >= 0;
    },
  };
  window.auth = auth;
})();
