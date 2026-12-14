/* Local data layer for the frontend portal.
   The same shape can later be served by Firebase or the hotel API. */
(function () {
  "use strict";
  const DB_KEY = "lr_portal_db_v2";
  const PERSONAL_KEY = "lr_personal_v2";

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  const defaults = function () {
    return {
      version: 2,
      categories: [],
      apps: [],
      employees: [],
      phonebook: [],
      newHires: [],
      recognition: [],
      announcements: [],
      motivations: [],
      bookings: [],
      operations: {
        date: todayISO(),
        occupancyToday: "",
        occupancyYesterday: "",
        bookingsRate: "9.1",
        bookingsCount: "",
        arrivals: "",
        departures: "",
        duty: {
          name: "",
          department: "",
          phone: "",
          start: "08:00",
          end: "20:00",
        },
        night: {
          name: "",
          department: "",
          phone: "",
          start: "20:00",
          end: "08:00",
        },
        handover: "",
        updatedBy: "",
        updatedAt: "",
      },
      settings: { theme: "light", accent: "burgundy", density: "comfortable" },
    };
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function read() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      const base = defaults();
      return Object.assign(base, parsed, {
        motivations: Array.isArray(parsed.motivations)
          ? parsed.motivations
          : [],
        settings: Object.assign(base.settings, parsed.settings || {}),
        operations: Object.assign(base.operations, parsed.operations || {}),
      });
    } catch (e) {
      return defaults();
    }
  }

  const store = {
    data: read(),
    requestPersistence: function () {
      if (
        navigator.storage &&
        typeof navigator.storage.persist === "function"
      ) {
        navigator.storage.persist().catch(function () {
          /* Browser permission is optional; local storage still works. */
        });
      }
    },
    save: function () {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(store.data));
      } catch (e) {
        toast("Storage is full", "error");
      }
    },
    reset: function () {
      store.data = defaults();
      store.save();
      localStorage.removeItem(PERSONAL_KEY);
    },
    list: function (name) {
      return Array.isArray(store.data[name]) ? store.data[name] : [];
    },
    find: function (name, id) {
      return store.list(name).filter(function (x) {
        return x.id === id;
      })[0];
    },
    upsert: function (name, record) {
      const list = store.list(name).slice();
      const idx = list.findIndex(function (x) {
        return x.id === record.id;
      });
      if (idx >= 0) list[idx] = Object.assign({}, list[idx], record);
      else list.push(record);
      store.data[name] = list;
      store.save();
      return record;
    },
    remove: function (name, id) {
      store.data[name] = store.list(name).filter(function (x) {
        return x.id !== id;
      });
      store.save();
    },
    categoryName: function (id) {
      const c = store.data.categories.filter(function (x) {
        return x.id === id;
      })[0];
      if (!c) return "—";
      return window.currentLang === "ar" && c.nameAr ? c.nameAr : c.name;
    },
    exportAll: function () {
      return JSON.stringify(
        {
          type: "le-royal-portal-backup",
          version: 2,
          exportedAt: new Date().toISOString(),
          data: store.data,
          personal: store.personal(),
        },
        null,
        2,
      );
    },
    downloadBackup: function () {
      const blob = new Blob([store.exportAll()], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "le-royal-portal-backup.json";
      link.click();
      URL.revokeObjectURL(url);
    },
    importAll: function (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.type !== "le-royal-portal-backup" || !parsed.data)
        throw new Error("invalid");
      const base = defaults();
      store.data = Object.assign(base, parsed.data, {
        motivations: Array.isArray(parsed.data.motivations)
          ? parsed.data.motivations
          : [],
      });
      store.save();
      if (parsed.personal)
        localStorage.setItem(PERSONAL_KEY, JSON.stringify(parsed.personal));
    },
    personal: function () {
      try {
        const raw = localStorage.getItem(PERSONAL_KEY);
        if (raw)
          return Object.assign(
            { links: [], sections: [], favorites: [] },
            JSON.parse(raw),
          );
      } catch (e) {
        /* ignore */
      }
      return { links: [], sections: [], favorites: [] };
    },
    savePersonal: function (p) {
      localStorage.setItem(PERSONAL_KEY, JSON.stringify(p));
    },
    removePersonalSection: function (name, generalLabel) {
      const target = String(name || "")
        .trim()
        .toLocaleLowerCase();
      const p = store.personal();
      p.sections = (p.sections || []).filter(function (section) {
        return (
          String(section || "")
            .trim()
            .toLocaleLowerCase() !== target
        );
      });
      p.links = (p.links || []).map(function (link) {
        return String(link.section || "")
          .trim()
          .toLocaleLowerCase() === target
          ? Object.assign({}, link, { section: generalLabel })
          : link;
      });
      store.savePersonal(p);
      return p;
    },
    loadPreview: function () {
      const d = store.data;
      d.employees = [
        {
          id: "emp_1",
          empNo: "LR-1042",
          name: "Layal Al Howari",
          nameAr: "ليال الهواري",
          title: "HR Manager",
          titleAr: "مديرة الموارد البشرية",
          department: "Human Resources",
          email: "layal.alhowari@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2100",
          joinDate: "2016-03-01",
          status: "active",
          manager: "General Manager",
          location: "Amman",
        },
        {
          id: "emp_2",
          empNo: "LR-1188",
          name: "Yousef Al Khatib",
          nameAr: "يوسف الخطيب",
          title: "IT Manager",
          titleAr: "مدير تقنية المعلومات",
          department: "Information Technology",
          email: "yousef.alkhatib@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2200",
          joinDate: "2018-06-15",
          status: "active",
          manager: "General Manager",
          location: "Amman",
        },
        {
          id: "emp_3",
          empNo: "LR-1204",
          name: "Saad Abu Arab",
          nameAr: "سعد أبو عرب",
          title: "Front Office Manager",
          titleAr: "مدير المكتب الأمامي",
          department: "Front Office",
          email: "saad.abuarab@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2300",
          joinDate: "2019-01-20",
          status: "active",
          manager: "General Manager",
          location: "Amman",
        },
        {
          id: "emp_4",
          empNo: "LR-1310",
          name: "Rana Haddad",
          nameAr: "رنا حداد",
          title: "Guest Relations Supervisor",
          titleAr: "مشرفة علاقات الضيوف",
          department: "Front Office",
          email: "rana.haddad@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2312",
          joinDate: "2021-09-05",
          status: "active",
          manager: "Saad Abu Arab",
          location: "Amman",
        },
        {
          id: "emp_5",
          empNo: "LR-1402",
          name: "Omar Nasser",
          nameAr: "عمر ناصر",
          title: "Night Manager",
          titleAr: "مدير المناوبة الليلية",
          department: "Front Office",
          email: "omar.nasser@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2320",
          joinDate: "2022-02-14",
          status: "active",
          manager: "Saad Abu Arab",
          location: "Amman",
        },
        {
          id: "emp_6",
          empNo: "LR-1455",
          name: "Dana Qasem",
          nameAr: "دانا قاسم",
          title: "Housekeeping Supervisor",
          titleAr: "مشرفة التدبير المنزلي",
          department: "Housekeeping",
          email: "dana.qasem@leroyal.com",
          phone: "+962 6 460 4000",
          ext: "2400",
          joinDate: "2023-04-11",
          status: "on-leave",
          manager: "Executive Housekeeper",
          location: "Amman",
        },
      ];
      d.newHires = [
        {
          id: "nh_1",
          name: "Ahmad Zaid",
          title: "Front Desk Agent",
          department: "Front Office",
          startDate: todayISO(),
          message:
            "Welcome to the Le Royal family. We wish you a successful journey with us.",
        },
        {
          id: "nh_2",
          name: "Maya Sami",
          title: "Guest Relations Agent",
          department: "Front Office",
          startDate: todayISO(),
          message: "A warm welcome to our new colleague.",
        },
      ];
      d.recognition = [
        {
          id: "rec_1",
          name: "Rana Haddad",
          title: "Guest Relations Supervisor",
          department: "Front Office",
          month: new Date().toISOString().slice(0, 7),
          message:
            "For exceptional care and a memorable guest experience throughout the month.",
        },
      ];
      d.announcements = [
        {
          id: "ann_1",
          title: "Winter season readiness",
          titleAr: "الاستعداد لموسم الشتاء",
          body: "All departments are requested to complete the seasonal checklist before the end of the week.",
          bodyAr:
            "يُرجى من جميع الأقسام إكمال قائمة التحقق الموسمية قبل نهاية الأسبوع.",
          category: "Operations",
          priority: "important",
          author: "HR Department",
          date: todayISO(),
          pinned: true,
        },
        {
          id: "ann_2",
          title: "Staff canteen schedule",
          titleAr: "جدول مطعم الموظفين",
          body: "The staff canteen will serve dinner from 19:00 during the weekend.",
          bodyAr:
            "يقدّم مطعم الموظفين العشاء من الساعة 19:00 خلال عطلة نهاية الأسبوع.",
          category: "General",
          priority: "normal",
          author: "HR Department",
          date: todayISO(),
          pinned: false,
        },
      ];
      d.operations = Object.assign(d.operations, {
        occupancyToday: "78",
        occupancyYesterday: "72",
        bookingsRate: "46",
        bookingsCount: "46",
        arrivals: "18",
        departures: "12",
        duty: {
          name: "Saad Abu Arab",
          department: "Front Office",
          phone: "+962 79 000 0000",
          start: "08:00",
          end: "20:00",
        },
        night: {
          name: "Omar Nasser",
          department: "Front Office",
          phone: "+962 79 111 1111",
          start: "20:00",
          end: "08:00",
        },
        handover:
          "VIP arrival expected at 21:30. Please prepare the suite and welcome amenities.",
        updatedBy: "Saad Abu Arab",
        updatedAt: new Date().toISOString(),
      });
      store.save();
    },
  };

  window.store = store;
})();
