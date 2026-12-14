/* Reusable interface components */
(function () {
  "use strict";
  window.Pages = {};

  function head(opts) {
    const actions = opts.actions || "";
    return (
      '<div class="page-head"><div class="page-head-copy"><p class="eyebrow">' +
      esc(opts.eyebrow || "") +
      "</p><h1>" +
      esc(opts.title) +
      "</h1>" +
      (opts.subtitle
        ? '<p class="page-sub">' + esc(opts.subtitle) + "</p>"
        : "") +
      "</div>" +
      (actions ? '<div class="page-actions">' + actions + "</div>" : "") +
      "</div>"
    );
  }

  function button(label, opts) {
    opts = opts || {};
    return (
      "<" +
      (opts.href
        ? 'a href="' + esc(opts.href) + '"'
        : 'button type="' + (opts.type || "button") + '"') +
      ' class="btn ' +
      (opts.variant || "primary") +
      (opts.id ? '" id="' + esc(opts.id) : "") +
      '"' +
      (opts.attrs ? " " + opts.attrs : "") +
      ">" +
      (opts.icon ? '<i class="fa-solid ' + esc(opts.icon) + '"></i>' : "") +
      "<span>" +
      esc(label) +
      "</span></" +
      (opts.href ? "a" : "button") +
      ">"
    );
  }

  function stat(o) {
    const inner =
      '<span class="stat-icon tone-' +
      (o.tone || "wine") +
      '"><i class="fa-solid ' +
      esc(o.icon) +
      '"></i></span>' +
      '<span class="stat-copy"><small>' +
      esc(o.label) +
      "</small><strong>" +
      esc(o.value === 0 || o.value === "0" ? "0" : o.value || "—") +
      "</strong>" +
      (o.metaHtml
        ? "<em>" + o.metaHtml + "</em>"
        : o.meta
          ? "<em>" + esc(o.meta) + "</em>"
          : "") +
      "</span>";
    return o.href
      ? '<a class="stat-card" href="' +
          esc(o.href) +
          '">' +
          inner +
          '<i class="fa-solid fa-arrow-right stat-arrow"></i></a>'
      : '<div class="stat-card">' + inner + "</div>";
  }

  function card(o) {
    return (
      '<section class="card ' +
      (o.className || "") +
      '">' +
      (o.title
        ? '<div class="card-head"><div><h2>' +
          esc(o.title) +
          "</h2>" +
          (o.subtitle ? "<p>" + esc(o.subtitle) + "</p>" : "") +
          "</div>" +
          (o.actions
            ? '<div class="card-actions">' + o.actions + "</div>"
            : "") +
          "</div>"
        : "") +
      '<div class="card-body">' +
      o.body +
      "</div></section>"
    );
  }

  function empty(o) {
    return (
      '<div class="empty-state"><span class="empty-icon"><i class="fa-solid ' +
      esc(o.icon || "fa-inbox") +
      '"></i></span>' +
      "<h3>" +
      esc(o.title) +
      "</h3><p>" +
      esc(o.text) +
      "</p>" +
      (o.action || "") +
      "</div>"
    );
  }

  function avatar(name, photo, size) {
    const cls = "avatar " + (size || "");
    if (photo)
      return (
        '<span class="' +
        cls +
        '"><img src="' +
        esc(photo) +
        '" alt="' +
        esc(name) +
        '" onerror="this.parentNode.textContent=\'' +
        esc(initials(name)) +
        "'\"></span>"
      );
    return '<span class="' + cls + '">' + esc(initials(name)) + "</span>";
  }

  function badge(text, tone) {
    return (
      '<span class="badge tone-' +
      esc(tone || "neutral") +
      '">' +
      esc(text) +
      "</span>"
    );
  }

  function field(f, value) {
    const id = "f_" + f.key;
    const req = f.required ? " required" : "";
    const label =
      '<label for="' +
      id +
      '">' +
      esc(t(f.label)) +
      (f.required ? '<span class="req">*</span>' : "") +
      "</label>";
    let input;
    if (f.type === "select") {
      input =
        '<select id="' +
        id +
        '" class="input select" name="' +
        esc(f.key) +
        '"' +
        req +
        ">" +
        (f.placeholder
          ? '<option value="">' + esc(t(f.placeholder)) + "</option>"
          : "") +
        (f.options || [])
          .map(function (o) {
            const val = typeof o === "string" ? o : o.value;
            const text = typeof o === "string" ? o : o.label;
            return (
              '<option value="' +
              esc(val) +
              '"' +
              (String(value || "") === String(val) ? " selected" : "") +
              ">" +
              esc(text) +
              "</option>"
            );
          })
          .join("") +
        "</select>";
    } else if (f.type === "textarea") {
      input =
        '<textarea id="' +
        id +
        '" class="input" name="' +
        esc(f.key) +
        '" rows="' +
        (f.rows || 3) +
        '"' +
        req +
        ' placeholder="' +
        esc(f.placeholderText || "") +
        '">' +
        esc(value || "") +
        "</textarea>";
    } else if (f.type === "image") {
      input =
        '<input id="' +
        id +
        '-file" class="input image-file-input" name="' +
        esc(f.key) +
        'File" type="file" accept="image/*" data-image-input="' +
        esc(f.key) +
        '"><input type="hidden" name="' +
        esc(f.key) +
        '" value="' +
        esc(value || "") +
        '"><div class="image-upload-preview" data-image-preview="' +
        esc(f.key) +
        '"' +
        (value ? "" : " hidden") +
        '><img src="' +
        esc(value || "") +
        '" alt=""></div>';
    } else if (f.type === "icons") {
      input = iconPicker(f.key, value || "fa-link");
    } else {
      const ltr =
        ["url", "email", "tel", "time", "number"].indexOf(f.type) >= 0;
      const fieldValue = f.type === "url" && !value ? "https://" : value || "";
      input =
        '<input id="' +
        id +
        '" class="input" name="' +
        esc(f.key) +
        '" type="' +
        esc(f.type || "text") +
        '" value="' +
        esc(fieldValue) +
        '"' +
        req +
        (ltr ? ' dir="ltr"' : "") +
        (f.placeholderText
          ? ' placeholder="' + esc(f.placeholderText) + '"'
          : "") +
        ">";
    }
    return (
      '<div class="field ' +
      (f.wide ? "wide" : "") +
      '">' +
      label +
      input +
      (f.hint ? "<small>" + esc(t(f.hint)) + "</small>" : "") +
      "</div>"
    );
  }

  function formModal(opts) {
    const values = opts.values || {};
    const html =
      '<div class="modal-head"><div><p class="eyebrow">' +
      esc(t(opts.eyebrow || "workspace")) +
      "</p><h3>" +
      esc(opts.title) +
      "</h3></div>" +
      '<button class="icon-btn" data-close type="button" aria-label="' +
      esc(t("close")) +
      '"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<form id="entityForm" novalidate><div class="form-grid">' +
      opts.fields
        .map(function (f) {
          return field(f, values[f.key]);
        })
        .join("") +
      "</div>" +
      '<div class="modal-foot"><button class="btn ghost" data-close type="button">' +
      esc(t("cancel")) +
      "</button>" +
      '<button class="btn primary" type="submit">' +
      esc(opts.submitLabel || t("save")) +
      "</button></div></form>";
    const modal = openModal(html, opts.size || "md");
    bindIconPickers(modal);
    const form = modal.querySelector("#entityForm");
    modal.querySelectorAll("[data-image-input]").forEach(function (input) {
      input.addEventListener("change", function () {
        const file = input.files && input.files[0];
        if (!file || !file.type.startsWith("image/")) return;
        const key = input.dataset.imageInput;
        input.__imagePromise = new Promise(function (resolve) {
          const reader = new FileReader();
          reader.onload = function () {
            const source = new Image();
            source.onload = function () {
              const max = 1600;
              const scale = Math.min(
                1,
                max / Math.max(source.width, source.height),
              );
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(source.width * scale));
              canvas.height = Math.max(1, Math.round(source.height * scale));
              canvas
                .getContext("2d")
                .drawImage(source, 0, 0, canvas.width, canvas.height);
              const result = canvas.toDataURL("image/jpeg", 0.82);
              const hidden = form.querySelector('[name="' + key + '"]');
              const preview = modal.querySelector(
                '[data-image-preview="' + key + '"]',
              );
              if (hidden) hidden.value = result;
              if (preview) {
                preview.hidden = false;
                preview.querySelector("img").src = result;
              }
              input.__imagePromise = null;
              resolve();
            };
            source.onerror = function () {
              const hidden = form.querySelector('[name="' + key + '"]');
              if (hidden) hidden.value = reader.result;
              input.__imagePromise = null;
              resolve();
            };
            source.src = reader.result;
          };
          reader.readAsDataURL(file);
        });
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const pendingImages = Array.from(
        form.querySelectorAll("[data-image-input]"),
      )
        .map(function (input) {
          return input.__imagePromise;
        })
        .filter(Boolean);
      if (pendingImages.length) {
        Promise.all(pendingImages).then(function () {
          form.requestSubmit();
        });
        return;
      }
      const record = {};
      let valid = true;
      opts.fields.forEach(function (f) {
        const el = form.querySelector('[name="' + f.key + '"]');
        const val = el ? el.value.trim() : "";
        if (f.required && !val) valid = false;
        record[f.key] =
          f.type === "number" ? (val === "" ? "" : Number(val)) : val;
      });
      if (!valid) {
        toast(t("requiredFields"), "error");
        return;
      }
      opts.onSubmit(record);
      closeModal();
    });
  }

  function crudPage(cfg) {
    return function render() {
      const view = document.getElementById("view");
      const list = store.list(cfg.collection);
      const state = render.state || (render.state = { q: "", filter: "" });
      let rows = list.slice();
      if (state.q) {
        const q = state.q.toLowerCase();
        rows = rows.filter(function (r) {
          return (cfg.searchKeys || Object.keys(r)).some(function (k) {
            return (
              String(r[k] || "")
                .toLowerCase()
                .indexOf(q) >= 0
            );
          });
        });
      }
      if (cfg.filterKey && state.filter)
        rows = rows.filter(function (r) {
          return r[cfg.filterKey] === state.filter;
        });

      const content = rows.length
        ? cfg.layout === "cards"
          ? cfg.cardRender(rows)
          : table(cfg, rows)
        : empty({
            icon: cfg.emptyIcon,
            title: t(cfg.emptyTitle),
            text: t(cfg.emptyText),
            action: button(t(cfg.addLabel), {
              icon: "fa-plus",
              attrs: "data-add",
            }),
          });

      const filterBar = cfg.filterKey
        ? '<select class="input select" id="crudFilter"><option value="">' +
          esc(t(cfg.filterLabel || "all")) +
          "</option>" +
          (cfg.filterOptions || [])
            .map(function (o) {
              return (
                '<option value="' +
                esc(o) +
                '"' +
                (state.filter === o ? " selected" : "") +
                ">" +
                esc(o) +
                "</option>"
              );
            })
            .join("") +
          "</select>"
        : "";

      const importActions = cfg.csvImport
        ? button(t("importCsv"), {
            variant: "ghost",
            icon: "fa-file-csv",
            attrs: "data-import-csv",
          }) +
          button(t("importGoogleSheet"), {
            variant: "ghost",
            icon: "fa-table",
            attrs: "data-import-sheet",
          })
        : "";
      view.innerHTML =
        head({
          eyebrow: t(cfg.eyebrow),
          title: t(cfg.title),
          subtitle: t(cfg.subtitle),
          actions:
            button(t(cfg.addLabel), { icon: "fa-plus", attrs: "data-add" }) +
            importActions +
            (cfg.clearAll
              ? button(t(cfg.clearAllLabel || "clearAll"), {
                  variant: "ghost danger",
                  icon: "fa-trash-can",
                  attrs: "data-clear-all",
                })
              : "") +
            button(t("exportList"), {
              variant: "ghost",
              icon: "fa-download",
              attrs: "data-export",
            }),
        }) +
        '<section class="card"><div class="card-body">' +
        '<div class="toolbar"><div class="search-inline"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="crudSearch" placeholder="' +
        esc(t(cfg.searchLabel || "search")) +
        '" value="' +
        esc(state.q) +
        '"></div>' +
        filterBar +
        '<span class="toolbar-count">' +
        rows.length +
        " " +
        esc(t("results")) +
        "</span></div>" +
        content +
        "</div></section>";

      const openForm = function (record) {
        formModal({
          title: record ? t(cfg.editLabel) : t(cfg.addLabel),
          eyebrow: cfg.eyebrow,
          fields: cfg.fields,
          values: record || cfg.defaults || {},
          onSubmit: function (values) {
            const rec = Object.assign({}, record || {}, values);
            if (!rec.id) rec.id = uid(cfg.collection);
            if (cfg.beforeSave) cfg.beforeSave(rec);
            store.upsert(cfg.collection, rec);
            toast(t("recordSaved"));
            render();
          },
        });
      };

      view.querySelectorAll("[data-add]").forEach(function (b) {
        b.addEventListener("click", function () {
          openForm(null);
        });
      });
      const clearAll = view.querySelector("[data-clear-all]");
      if (clearAll)
        clearAll.addEventListener("click", function () {
          confirmDialog(
            t(cfg.clearAllConfirm || "clearAllConfirm"),
            t(cfg.clearAllConfirmText || "clearAllConfirmText"),
          ).then(function (ok) {
            if (!ok) return;
            store.data[cfg.collection] = [];
            store.save();
            toast(t("recordDeleted"));
            render();
          });
        });
      view
        .querySelector("[data-export]")
        .addEventListener("click", function () {
          csvDownload(
            cfg.collection + "-export.csv",
            store.list(cfg.collection),
          );
        });
      function importRows(rows) {
        let count = 0;
        rows.forEach(function (row) {
          const rec = {};
          Object.keys(cfg.csvMap || {}).forEach(function (key) {
            const aliases = Array.isArray(cfg.csvMap[key])
              ? cfg.csvMap[key]
              : [cfg.csvMap[key]];
            const value = csvValue(row, aliases);
            if (value !== "") rec[key] = value;
          });
          if (cfg.csvTransform) Object.assign(rec, cfg.csvTransform(rec, row));
          if (!Object.keys(rec).length) return;
          if (!rec.id) rec.id = uid(cfg.collection);
          store.upsert(cfg.collection, rec);
          count++;
        });
        toast(count + " " + t("importedRows"));
        render();
      }
      if (cfg.csvImport) {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = ".csv,.tsv,.txt";
        fileInput.hidden = true;
        view.appendChild(fileInput);
        view
          .querySelector("[data-import-csv]")
          .addEventListener("click", function () {
            fileInput.click();
          });
        fileInput.addEventListener("change", function () {
          if (fileInput.files[0])
            csvRowsFromFile(fileInput.files[0])
              .then(importRows)
              .catch(function () {
                toast(t("csvImportFailed"), "error");
              });
        });
        view
          .querySelector("[data-import-sheet]")
          .addEventListener("click", function () {
            const modal = openModal(
              '<div class="modal-head"><div><p class="eyebrow">' +
                esc(t(cfg.eyebrow)) +
                "</p><h3>" +
                esc(t("importGoogleSheet")) +
                '</h3></div><button class="icon-btn" data-close type="button"><i class="fa-solid fa-xmark"></i></button></div><form id="sheetForm"><div class="field"><label>' +
                esc(t("googleSheetUrl")) +
                '</label><input class="input" name="url" type="url" required placeholder="https://docs.google.com/spreadsheets/d/..." dir="ltr"></div><div class="modal-foot"><button class="btn ghost" data-close type="button">' +
                esc(t("cancel")) +
                '</button><button class="btn primary" type="submit"><i class="fa-solid fa-table"></i><span>' +
                esc(t("importData")) +
                "</span></button></div></form>",
              "md",
            );
            modal
              .querySelector("#sheetForm")
              .addEventListener("submit", function (e) {
                e.preventDefault();
                const url = e.currentTarget.url.value.trim();
                csvRowsFromUrl(url)
                  .then(function (rows) {
                    closeModal();
                    importRows(rows);
                  })
                  .catch(function () {
                    toast(t("csvImportFailed"), "error");
                  });
              });
          });
      }
      const search = view.querySelector("#crudSearch");
      search.addEventListener(
        "input",
        debounce(function () {
          state.q = search.value;
          render();
        }, 200),
      );
      const filter = view.querySelector("#crudFilter");
      if (filter)
        filter.addEventListener("change", function () {
          state.filter = filter.value;
          render();
        });

      view.querySelectorAll("[data-edit]").forEach(function (b) {
        b.addEventListener("click", function () {
          openForm(store.find(cfg.collection, b.dataset.edit));
        });
      });
      view.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          const rec = store.find(cfg.collection, b.dataset.del);
          confirmDialog(
            t("confirmDelete"),
            (rec && rec[cfg.titleKey || "name"]) || "",
          ).then(function (ok) {
            if (!ok) return;
            store.remove(cfg.collection, b.dataset.del);
            if (cfg.afterDelete) cfg.afterDelete(b.dataset.del);
            toast(t("recordDeleted"));
            render();
          });
        });
      });
      if (cfg.bind) cfg.bind(view, render, openForm);
    };
  }

  function table(cfg, rows) {
    return (
      '<div class="table-wrap"><table class="data-table"><thead><tr>' +
      cfg.columns
        .map(function (c) {
          return "<th>" + esc(t(c.label)) + "</th>";
        })
        .join("") +
      '<th class="th-actions">' +
      esc(t("actions")) +
      "</th></tr></thead><tbody>" +
      rows
        .map(function (r) {
          return (
            "<tr>" +
            cfg.columns
              .map(function (c) {
                return (
                  '<td data-label="' +
                  esc(t(c.label)) +
                  '">' +
                  (c.render ? c.render(r) : esc(r[c.key] || "—")) +
                  "</td>"
                );
              })
              .join("") +
            '<td class="td-actions"><button class="icon-btn" data-edit="' +
            esc(r.id) +
            '" title="' +
            esc(t("edit")) +
            '"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="icon-btn danger" data-del="' +
            esc(r.id) +
            '" title="' +
            esc(t("delete")) +
            '"><i class="fa-solid fa-trash"></i></button></td></tr>'
          );
        })
        .join("") +
      "</tbody></table></div>"
    );
  }

  window.ui = {
    head: head,
    button: button,
    stat: stat,
    card: card,
    empty: empty,
    avatar: avatar,
    badge: badge,
    field: field,
    formModal: formModal,
    crudPage: crudPage,
    table: table,
  };
})();
