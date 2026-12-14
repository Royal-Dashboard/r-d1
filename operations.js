/* Operations workspace: occupancy, duty managers and bookings rate */
(function () {
  "use strict";
  function ops() {
    return store.data.operations || {};
  }
  function saveOps(patch) {
    store.data.operations = Object.assign({}, ops(), patch, {
      updatedBy: auth.profile.name,
      updatedAt: new Date().toISOString(),
    });
    store.save();
  }
  function managerBlock(kind, data, icon, shiftKey) {
    const assigned = data && data.name;
    return (
      '<div class="duty-card"><div class="duty-head"><span class="duty-icon"><i class="fa-solid ' +
      icon +
      '"></i></span><div><strong>' +
      esc(t(kind)) +
      '</strong><small dir="ltr">' +
      esc(((data && data.start) || "—") + " – " + ((data && data.end) || "—")) +
      "</small></div>" +
      ui.badge(
        assigned ? t("onDuty") : t("notAssigned"),
        assigned ? "success" : "neutral",
      ) +
      "</div>" +
      (assigned
        ? '<div class="duty-person"><span class="avatar lg">' +
          esc(initials(data.name)) +
          '</span><div class="duty-person-copy"><strong>' +
          esc(data.name) +
          "</strong><span>" +
          esc(data.department || "") +
          '</span></div></div><div class="duty-rows"><div><i class="fa-solid fa-phone"></i><span dir="ltr">' +
          esc(data.phone || "—") +
          '</span></div><div><i class="fa-solid fa-clock"></i><span>' +
          esc(t(shiftKey)) +
          "</span></div></div>"
        : '<div class="duty-empty"><span class="avatar lg"><i class="fa-solid fa-user"></i></span><div><strong>' +
          esc(t("noDutyAssigned")) +
          "</strong><small>" +
          esc(t("assignManager")) +
          "</small></div></div>") +
      "</div>"
    );
  }
  function rosterForm() {
    const o = ops();
    ui.formModal({
      title: t("manageRoster"),
      eyebrow: "operations",
      size: "lg",
      fields: [
        { key: "dutyName", label: "dutyManager", type: "text" },
        { key: "dutyDepartment", label: "department", type: "text" },
        { key: "dutyPhone", label: "phone", type: "tel" },
        { key: "dutyStart", label: "shiftStart", type: "time" },
        { key: "dutyEnd", label: "shiftEnd", type: "time" },
        { key: "nightName", label: "nightManager", type: "text" },
        { key: "nightDepartment", label: "department", type: "text" },
        { key: "nightPhone", label: "phone", type: "tel" },
        { key: "nightStart", label: "shiftStart", type: "time" },
        { key: "nightEnd", label: "shiftEnd", type: "time" },
      ],
      values: {
        dutyName: o.duty.name,
        dutyDepartment: o.duty.department,
        dutyPhone: o.duty.phone,
        dutyStart: o.duty.start,
        dutyEnd: o.duty.end,
        nightName: o.night.name,
        nightDepartment: o.night.department,
        nightPhone: o.night.phone,
        nightStart: o.night.start,
        nightEnd: o.night.end,
      },
      onSubmit: function (v) {
        saveOps({
          duty: {
            name: v.dutyName,
            department: v.dutyDepartment,
            phone: v.dutyPhone,
            start: v.dutyStart,
            end: v.dutyEnd,
          },
          night: {
            name: v.nightName,
            department: v.nightDepartment,
            phone: v.nightPhone,
            start: v.nightStart,
            end: v.nightEnd,
          },
        });
        toast(t("operationsSaved"));
        renderPage(false);
      },
    });
  }
  function occupancyPage() {
    const view = document.getElementById("view"),
      o = ops();
    const bookingsRate =
      o.bookingsRate !== undefined && o.bookingsRate !== ""
        ? o.bookingsRate
        : o.bookingsCount || "";
    view.innerHTML =
      ui.head({
        eyebrow: t("operations"),
        title: t("occupancyBookings"),
        subtitle: t("occupancySubtitle"),
        actions:
          ui.button(t("manageRoster"), {
            variant: "ghost",
            icon: "fa-user-tie",
            attrs: 'id="rosterBtn"',
          }) +
          ui.button(t("importRosterSheet"), {
            variant: "ghost",
            icon: "fa-table",
            attrs: 'id="importRosterSheet"',
          }),
      }) +
      '<div class="grid-2"><div class="stack"><section class="card operations-figures-card"><div class="card-head"><div><h2>' +
      esc(t("saveFigures")) +
      '</h2></div></div><div class="card-body"><div class="form-grid">' +
      '<div class="field"><label>' +
      esc(t("occupancyToday")) +
      ' (%)</label><input class="input" id="occToday" type="number" min="0" max="100" value="' +
      esc(o.occupancyToday) +
      '"></div><div class="field"><label>' +
      esc(t("occupancyYesterday")) +
      ' (%)</label><input class="input" id="occYest" type="number" min="0" max="100" value="' +
      esc(o.occupancyYesterday) +
      '"></div><div class="field"><label>' +
      esc(t("bookingsRate")) +
      '</label><input class="input" id="occBookings" type="number" min="0" max="10" step="0.1" placeholder="9.1" value="' +
      esc(bookingsRate) +
      '"></div></div><div class="page-actions" style="margin-top:16px"><button class="btn primary" id="saveFigures"><i class="fa-solid fa-check"></i><span>' +
      esc(t("saveFigures")) +
      '</span></button><button class="btn ghost" id="importOpsCsv"><i class="fa-solid fa-file-csv"></i><span>' +
      esc(t("importCsv")) +
      '</span></button><button class="btn ghost" id="importOps"><i class="fa-solid fa-table"></i><span>' +
      esc(t("importGoogleSheet")) +
      '</span></button></div></div></section></div><div class="stack"><section class="card" id="roster"><div class="card-head"><div><h2>' +
      esc(t("shiftManagers")) +
      "</h2><p>" +
      esc(t("rosterSubtitle")) +
      '</p></div></div><div class="card-body"><div class="duty-grid">' +
      managerBlock("dutyManager", o.duty, "fa-sun", "dayShift") +
      managerBlock("nightManager", o.night, "fa-moon", "nightShift") +
      "</div></div></section></div></div>";
    view.querySelector("#rosterBtn").onclick = rosterForm;
    view.querySelector("#importRosterSheet").onclick = function () {
      const modal = openModal(
        '<div class="modal-head"><div><p class="eyebrow">' +
          esc(t("shiftManagers")) +
          "</p><h3>" +
          esc(t("importRosterSheet")) +
          '</h3></div><button class="icon-btn" data-close type="button"><i class="fa-solid fa-xmark"></i></button></div><form id="rosterSheet"><div class="field"><label>' +
          esc(t("googleSheetUrl")) +
          '</label><input class="input" name="url" type="url" required placeholder="https://docs.google.com/spreadsheets/d/..." dir="ltr"></div><div class="modal-foot"><button class="btn ghost" data-close type="button">' +
          esc(t("cancel")) +
          '</button><button class="btn primary" type="submit"><i class="fa-solid fa-table"></i><span>' +
          esc(t("importData")) +
          "</span></button></div></form>",
        "md",
      );
      modal.querySelector("#rosterSheet").onsubmit = function (e) {
        e.preventDefault();
        csvRowsFromUrl(e.currentTarget.url.value)
          .then(function (rows) {
            closeModal();
            applyImported(rows);
          })
          .catch(function () {
            toast(t("csvImportFailed"), "error");
          });
      };
    };
    view.querySelector("#saveFigures").onclick = function () {
      saveOps({
        occupancyToday: $("#occToday").value,
        occupancyYesterday: $("#occYest").value,
        bookingsRate: $("#occBookings").value,
      });
      toast(t("operationsSaved"));
      renderPage(false);
    };
    function applyImported(rows) {
      const r = rows[0] || {};
      const pick = function (row, keys) {
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          if (row[key] !== undefined && String(row[key]).trim())
            return row[key];
        }
        return "";
      };
      const findShift = function (names) {
        return (
          rows.filter(function (row) {
            const value = String(
              pick(row, ["shift", "Shift", "type", "Type", "role", "Role"]),
            ).toLowerCase();
            return names.some(function (name) {
              return value.indexOf(name) >= 0;
            });
          })[0] || {}
        );
      };
      const dutyRow = findShift(["duty", "day"]);
      const nightRow = findShift(["night"]);
      const duty = Object.assign({}, ops().duty, {
        name:
          pick(r, ["dutyName", "Duty Manager", "dutyManager", "DutyManager"]) ||
          pick(dutyRow, ["name", "Name", "manager", "Manager"]),
        department:
          pick(r, ["dutyDepartment", "Duty Department", "dutyDept"]) ||
          pick(dutyRow, ["department", "Department"]),
        phone:
          pick(r, ["dutyPhone", "Duty Phone", "dutyNumber"]) ||
          pick(dutyRow, ["phone", "Phone", "number", "Number"]),
        start:
          pick(r, ["dutyStart", "Duty Start", "dutyStartTime"]) ||
          pick(dutyRow, ["start", "Start", "startTime"]),
        end:
          pick(r, ["dutyEnd", "Duty End", "dutyEndTime"]) ||
          pick(dutyRow, ["end", "End", "endTime"]),
      });
      const night = Object.assign({}, ops().night, {
        name:
          pick(r, [
            "nightName",
            "Night Manager",
            "nightManager",
            "NightManager",
          ]) || pick(nightRow, ["name", "Name", "manager", "Manager"]),
        department:
          pick(r, ["nightDepartment", "Night Department", "nightDept"]) ||
          pick(nightRow, ["department", "Department"]),
        phone:
          pick(r, ["nightPhone", "Night Phone", "nightNumber"]) ||
          pick(nightRow, ["phone", "Phone", "number", "Number"]),
        start:
          pick(r, ["nightStart", "Night Start", "nightStartTime"]) ||
          pick(nightRow, ["start", "Start", "startTime"]),
        end:
          pick(r, ["nightEnd", "Night End", "nightEndTime"]) ||
          pick(nightRow, ["end", "End", "endTime"]),
      });
      saveOps({
        occupancyToday:
          r.occupancyToday ||
          r.Occupancy ||
          r.occupancy ||
          ops().occupancyToday,
        occupancyYesterday:
          r.occupancyYesterday || r.Yesterday || ops().occupancyYesterday,
        bookingsCount:
          r.bookingsRate || r.BookingsRate || r.bookings || ops().bookingsCount,
        bookingsRate:
          r.bookingsRate || r.BookingsRate || r.bookings || ops().bookingsRate,
        arrivals: r.arrivals || r.Arrivals || ops().arrivals,
        departures: r.departures || r.Departures || ops().departures,
        duty: duty.name ? duty : ops().duty,
        night: night.name ? night : ops().night,
      });
      toast(t("importedRows"));
      renderPage(false);
    }
    view.querySelector("#importOpsCsv").onclick = function () {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".csv,.txt";
      input.onchange = function () {
        if (input.files[0])
          csvRowsFromFile(input.files[0])
            .then(applyImported)
            .catch(function () {
              toast(t("csvImportFailed"), "error");
            });
      };
      input.click();
    };
    view.querySelector("#importOps").onclick = function () {
      const modal = openModal(
        '<div class="modal-head"><div><p class="eyebrow">' +
          esc(t("operations")) +
          "</p><h3>" +
          esc(t("importGoogleSheet")) +
          '</h3></div><button class="icon-btn" data-close type="button"><i class="fa-solid fa-xmark"></i></button></div><form id="opsSheet"><div class="field"><label>' +
          esc(t("googleSheetUrl")) +
          '</label><input class="input" name="url" type="url" required placeholder="https://docs.google.com/spreadsheets/d/..." dir="ltr"></div><div class="modal-foot"><button class="btn ghost" data-close type="button">' +
          esc(t("cancel")) +
          '</button><button class="btn primary" type="submit">' +
          esc(t("importData")) +
          "</button></div></form>",
        "md",
      );
      modal.querySelector("#opsSheet").onsubmit = function (e) {
        e.preventDefault();
        csvRowsFromUrl(e.currentTarget.url.value)
          .then(function (rows) {
            closeModal();
            applyImported(rows);
          })
          .catch(function () {
            toast(t("csvImportFailed"), "error");
          });
      };
    };
  }
  const bookingsPage = ui.crudPage({
    collection: "bookings",
    eyebrow: "operations",
    title: "bookingList",
    subtitle: "bookingsSubtitle",
    addLabel: "addBooking",
    editLabel: "edit",
    emptyIcon: "fa-calendar-xmark",
    emptyTitle: "noBookings",
    emptyText: "noBookingsText",
    searchKeys: ["guestName", "roomNumber", "roomType", "status"],
    titleKey: "guestName",
    columns: [
      { key: "guestName", label: "guestName" },
      { key: "roomNumber", label: "roomNumber" },
      { key: "roomType", label: "roomType" },
      { key: "checkIn", label: "checkIn" },
      { key: "checkOut", label: "checkOut" },
      { key: "status", label: "status" },
    ],
    fields: [
      { key: "guestName", label: "guestName", type: "text", required: true },
      { key: "roomNumber", label: "roomNumber", type: "text" },
      { key: "roomType", label: "roomType", type: "text" },
      { key: "rooms", label: "rooms", type: "number" },
      { key: "checkIn", label: "checkIn", type: "date" },
      { key: "checkOut", label: "checkOut", type: "date" },
      {
        key: "status",
        label: "status",
        type: "select",
        options: [
          { value: "confirmed", label: "Confirmed" },
          { value: "pending", label: "Pending" },
          { value: "cancelled", label: "Cancelled" },
        ],
      },
      { key: "notes", label: "notes", type: "textarea", wide: true },
    ],
    defaults: { status: "confirmed", rooms: 1 },
    csvImport: true,
    csvMap: {
      guestName: ["guestName", "Guest Name", "name"],
      roomNumber: ["roomNumber", "Room", "room"],
      roomType: ["roomType", "Room Type"],
      rooms: ["rooms", "Rooms"],
      checkIn: ["checkIn", "Check-in", "arrival"],
      checkOut: ["checkOut", "Check-out", "departure"],
      status: ["status", "Status"],
      notes: ["notes", "Notes"],
    },
  });
  Pages["fo-occupancy"] = occupancyPage;
})();
