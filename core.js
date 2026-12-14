/* Core helpers shared by every page */
(function () {
  "use strict";
  window.$ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  window.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  window.esc = function (value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };
  window.uid = function (prefix) {
    return (
      (prefix || "id") +
      "_" +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 7)
    );
  };
  window.normalizeUrl = function (value) {
    const v = String(value || "").trim();
    if (!v) return "";
    return /^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : "https://" + v;
  };
  window.parseCsv = function (text) {
    const rows = [],
      re = /("(?:[^"]|"")*"|[^,\r\n]*)(,|\r?\n|$)/g;
    let row = [],
      match,
      value;
    while ((match = re.exec(String(text || ""))) !== null) {
      value = match[1] || "";
      row.push(
        value.charAt(0) === '"' && value.charAt(value.length - 1) === '"'
          ? value.slice(1, -1).replace(/""/g, '"')
          : value,
      );
      if (match[2] === "\n" || match[2] === "\r\n" || match[2] === "") {
        rows.push(row);
        row = [];
      }
      if (match[2] === "") break;
    }
    if (!rows.length) return [];
    const headers = rows.shift().map(function (h) {
      return String(h)
        .replace(/^\uFEFF/, "")
        .trim();
    });
    return rows
      .filter(function (r) {
        return r.some(function (v) {
          return String(v).trim();
        });
      })
      .map(function (r) {
        const item = {};
        headers.forEach(function (h, i) {
          item[h] = String(r[i] === undefined ? "" : r[i]).trim();
        });
        return item;
      });
  };
  window.csvValue = function (row, aliases) {
    const keys = Object.keys(row || {});
    const normalize = function (value) {
      return String(value || "")
        .replace(/^\uFEFF/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    };
    const wanted = (Array.isArray(aliases) ? aliases : [aliases]).map(
      normalize,
    );
    const source = keys.filter(function (key) {
      return wanted.indexOf(normalize(key)) >= 0;
    })[0];
    return source === undefined ? "" : String(row[source] || "").trim();
  };
  window.googleSheetCsvUrl = function (value) {
    const url = String(value || "").trim();
    const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!m) return url;
    const gid = (url.match(/[?&#]gid=([0-9]+)/) || [])[1] || "0";
    return (
      "https://docs.google.com/spreadsheets/d/" +
      m[1] +
      "/export?format=csv&gid=" +
      gid
    );
  };
  window.csvRowsFromFile = function (file) {
    return readFile(file).then(parseCsv);
  };
  window.csvRowsFromUrl = function (url) {
    return fetch(googleSheetCsvUrl(url))
      .then(function (r) {
        if (!r.ok) throw new Error("fetch");
        return r.text();
      })
      .then(parseCsv);
  };
  window.csvDownload = function (filename, rows) {
    const keys = rows.length ? Object.keys(rows[0]) : [];
    const quote = function (v) {
      return (
        '"' +
        String(v === undefined || v === null ? "" : v).replace(/"/g, '""') +
        '"'
      );
    };
    downloadFile(
      filename,
      [keys.map(quote).join(",")]
        .concat(
          rows.map(function (r) {
            return keys
              .map(function (k) {
                return quote(r[k]);
              })
              .join(",");
          }),
        )
        .join("\n"),
      "text/csv;charset=utf-8",
    );
  };
  window.debounce = function (fn, wait) {
    let timer;
    return function () {
      const args = arguments,
        ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 200);
    };
  };
  window.initials = function (name) {
    return (
      String(name || "")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(function (part) {
          return part.charAt(0);
        })
        .join("")
        .toUpperCase() || "LR"
    );
  };
  window.loc = function (obj, key) {
    if (!obj) return "";
    if (window.currentLang === "ar" && obj[key + "Ar"]) return obj[key + "Ar"];
    return obj[key] || "";
  };
  window.departmentLabel = function (value) {
    const keys = {
      Operations: "operations",
      "Human Resources": "hr",
      "Information Technology": "it",
      "Front Office": "frontOffice",
      Housekeeping: "housekeeping",
    };
    return keys[value] ? t(keys[value]) : value || "";
  };
  window.formatDate = function (value, withYear) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    const locale = window.currentLang === "ar" ? "ar-JO" : "en-GB";
    return d.toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      year: withYear === false ? undefined : "numeric",
    });
  };
  window.formatLongDate = function (value) {
    const d = value ? new Date(value) : new Date();
    const locale = window.currentLang === "ar" ? "ar-JO" : "en-GB";
    return d.toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };
  window.formatDashboardDate = function () {
    const d = new Date();
    if (window.currentLang === "ar") {
      const months = [
        "يناير",
        "فبراير",
        "مارس",
        "أبريل",
        "مايو",
        "يونيو",
        "يوليو",
        "أغسطس",
        "سبتمبر",
        "أكتوبر",
        "نوفمبر",
        "ديسمبر",
      ];
      const days = [
        "الأحد",
        "الاثنين",
        "الثلاثاء",
        "الأربعاء",
        "الخميس",
        "الجمعة",
        "السبت",
      ];
      return (
        days[d.getDay()] +
        "، " +
        d.getDate() +
        " " +
        months[d.getMonth()] +
        " " +
        d.getFullYear()
      );
    }
    return d.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };
  window.isValidUrl = function (value) {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch (e) {
      return false;
    }
  };
  window.toast = function (message, tone) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      document.body.appendChild(el);
    }
    el.className = "toast " + (tone || "");
    el.textContent = message;
    requestAnimationFrame(function () {
      el.classList.add("show");
    });
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2800);
  };
  window.openModal = function (html, size) {
    const root = document.getElementById("modal-root") || document.body;
    root.innerHTML =
      '<div class="modal-layer"><div class="modal ' +
      (size || "") +
      '" role="dialog" aria-modal="true">' +
      html +
      "</div></div>";
    const layer = root.querySelector(".modal-layer");
    layer.addEventListener("mousedown", function (e) {
      if (e.target === layer) closeModal();
    });
    root.querySelectorAll("[data-close]").forEach(function (b) {
      b.addEventListener("click", closeModal);
    });
    setTimeout(function () {
      const first = root.querySelector(
        ".modal input, .modal select, .modal textarea",
      );
      if (first) first.focus();
    }, 60);
    return root.querySelector(".modal");
  };
  window.closeModal = function () {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
  };
  window.confirmDialog = function (title, message) {
    return new Promise(function (resolve) {
      openModal(
        '<div class="modal-head"><div><p class="eyebrow">' +
          esc(t("confirmDelete")) +
          "</p><h3>" +
          esc(title) +
          "</h3></div>" +
          '<button class="icon-btn" data-close type="button" aria-label="' +
          esc(t("close")) +
          '"><i class="fa-solid fa-xmark"></i></button></div>' +
          '<p class="modal-text">' +
          esc(message || t("confirmDeleteText")) +
          "</p>" +
          '<div class="modal-foot"><button class="btn ghost" data-close type="button">' +
          esc(t("cancel")) +
          "</button>" +
          '<button class="btn danger" id="confirmYes" type="button">' +
          esc(t("delete")) +
          "</button></div>",
        "sm",
      );
      const modal = document.getElementById("modal-root");
      modal.querySelector("#confirmYes").addEventListener("click", function () {
        closeModal();
        resolve(true);
      });
      modal
        .querySelector(".modal-layer")
        .addEventListener("click", function (e) {
          if (e.target.classList.contains("modal-layer")) resolve(false);
        });
      modal.querySelectorAll("[data-close]").forEach(function (b) {
        b.addEventListener("click", function () {
          resolve(false);
        });
      });
    });
  };
  window.downloadFile = function (name, content, type) {
    const blob = new Blob([content], { type: type || "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  };
  window.readFile = function (file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        resolve(String(reader.result));
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };
  window.iconList = [
    "fa-hotel",
    "fa-bell-concierge",
    "fa-bed",
    "fa-utensils",
    "fa-mug-hot",
    "fa-martini-glass",
    "fa-key",
    "fa-suitcase",
    "fa-broom",
    "fa-shirt",
    "fa-pump-soap",
    "fa-user-tie",
    "fa-users",
    "fa-id-card",
    "fa-clipboard-list",
    "fa-calendar-check",
    "fa-envelope",
    "fa-phone",
    "fa-wifi",
    "fa-server",
    "fa-database",
    "fa-chart-line",
    "fa-chart-pie",
    "fa-file-invoice",
    "fa-receipt",
    "fa-credit-card",
    "fa-calculator",
    "fa-print",
    "fa-folder",
    "fa-globe",
    "fa-link",
    "fa-shield-halved",
    "fa-gear",
    "fa-headset",
    "fa-laptop",
    "fa-truck",
    "fa-van-shuttle",
    "fa-plane",
    "fa-bullhorn",
    "fa-star",
    "fa-award",
    "fa-heart",
  ];
  window.iconPicker = function (name, value) {
    return (
      '<div class="icon-picker" data-icon-picker="' +
      esc(name) +
      '">' +
      iconList
        .map(function (icon) {
          return (
            '<button type="button" class="icon-option ' +
            (value === icon ? "active" : "") +
            '" data-icon="' +
            icon +
            '"><i class="fa-solid ' +
            icon +
            '"></i></button>'
          );
        })
        .join("") +
      '<input type="hidden" name="' +
      esc(name) +
      '" value="' +
      esc(value || "fa-link") +
      '"></div>'
    );
  };
  window.bindIconPickers = function (root) {
    (root || document)
      .querySelectorAll("[data-icon-picker]")
      .forEach(function (picker) {
        picker.querySelectorAll(".icon-option").forEach(function (btn) {
          btn.addEventListener("click", function () {
            picker.querySelectorAll(".icon-option").forEach(function (b) {
              b.classList.remove("active");
            });
            btn.classList.add("active");
            picker.querySelector('input[type="hidden"]').value =
              btn.dataset.icon;
          });
        });
      });
  };
  window.greeting = function () {
    const h = new Date().getHours();
    if (h < 12) return t("goodMorning");
    if (h < 17) return t("goodAfternoon");
    return t("goodEvening");
  };
})();
