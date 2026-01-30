/* ==========================================
   Work for Cash - App JS
   - Data rendering (arrays/objects + loops)
   - Filters/search (jQuery)
   - Form validation + DOM manipulation
   - LocalStorage for applications
========================================== */

// ----- 1) DATA (Objects/Arrays) -----
const jobsData = [
  {
    id: 1,
    title: "فريق تنظيف مدارس مؤقت",
    category: "خدمات مجتمعية",
    region: "غزة",
    wage: "50 شيكل / يوم",
    status: "available",
    days: 7,
    desc: "تنظيف وتجهيز صفوف مؤقتة بالتعاون مع مبادرة محلية."
  },
  {
    id: 2,
    title: "مساعد لوجستي لتوزيع مساعدات",
    category: "لوجستي",
    region: "الشمال",
    wage: "60 شيكل / يوم",
    status: "available",
    days: 10,
    desc: "تنظيم طوابير وتسجيل بيانات المستفيدين."
  },
  {
    id: 3,
    title: "عامل دهان - إعادة ترميم",
    category: "إعمار",
    region: "خانيونس",
    wage: "90 شيكل / يوم",
    status: "full",
    days: 14,
    desc: "مطلوب خبرة بسيطة في الدهان ومواد الترميم."
  },
  {
    id: 4,
    title: "مساعد إدخال بيانات (Data Entry)",
    category: "إداري",
    region: "الوسطى",
    wage: "70 شيكل / يوم",
    status: "available",
    days: 15,
    desc: "إدخال بيانات طلبات ضمن ملفات Excel/Google Sheets."
  },
  {
    id: 5,
    title: "توعية صحية ميدانية",
    category: "صحي",
    region: "رفح",
    wage: "65 شيكل / يوم",
    status: "full",
    days: 5,
    desc: "نشر رسائل توعوية حول المياه النظيفة والإسعافات الأولية."
  }
];

// ----- 2) Helpers -----
function getUniqueValues(key) {
  const set = new Set(jobsData.map(j => j[key]));
  return Array.from(set);
}

function statusBadge(status) {
  // Conditions
  if (status === "available") {
    return `<span class="badge badge-available">متاح</span>`;
  }
  return `<span class="badge badge-full">مكتمل</span>`;
}

function findJobById(id) {
  return jobsData.find(j => j.id === Number(id));
}

// LocalStorage keys
const APPS_KEY = "wfc_applications_v1";

function loadApps() {
  const raw = localStorage.getItem(APPS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveApps(apps) {
  localStorage.setItem(APPS_KEY, JSON.stringify(apps));
}

// ----- 3) INDEX: stats rendering -----
function renderStats() {
  if (!$("#statsRow").length) return;

  const total = jobsData.length;
  const availableCount = jobsData.filter(j => j.status === "available").length;
  const fullCount = total - availableCount;

  const cards = [
    { title: "إجمالي الفرص", value: total },
    { title: "فرص متاحة", value: availableCount },
    { title: "فرص مكتملة", value: fullCount }
  ];

  // Loop rendering
  let html = "";
  for (let c of cards) {
    html += `
      <div class="col-md-4">
        <div class="bg-white shadow-sm rounded-4 p-4 h-100">
          <div class="text-muted">${c.title}</div>
          <div class="display-6 fw-bold">${c.value}</div>
        </div>
      </div>
    `;
  }

  $("#statsRow").html(html);
}

// ----- 4) JOBS PAGE: filters + table rendering -----
function initJobsFilters() {
  if (!$("#jobsTbody").length) return;

  // Fill filter dropdowns from data
  const regions = getUniqueValues("region");
  const categories = getUniqueValues("category");

  for (let r of regions) $("#regionFilter").append(`<option value="${r}">${r}</option>`);
  for (let c of categories) $("#categoryFilter").append(`<option value="${c}">${c}</option>`);

  // Initial render
  renderJobsTable(jobsData);

  // jQuery events
  $("#searchInput, #regionFilter, #categoryFilter").on("input change", function () {
    applyJobsFilters();
  });
}

function applyJobsFilters() {
  const q = ($("#searchInput").val() || "").trim().toLowerCase();
  const region = $("#regionFilter").val();
  const category = $("#categoryFilter").val();

  // Filtering with conditions
  const filtered = jobsData.filter(j => {
    const matchesText = j.title.toLowerCase().includes(q) || j.desc.toLowerCase().includes(q);
    const matchesRegion = (region === "all") ? true : (j.region === region);
    const matchesCategory = (category === "all") ? true : (j.category === category);
    return matchesText && matchesRegion && matchesCategory;
  });

  // Small animation
  $("#jobsTbody").fadeOut(80, function () {
    renderJobsTable(filtered);
    $("#jobsTbody").fadeIn(120);
  });
}

function renderJobsTable(list) {
  // Loops + conditions + DOM rendering
  let html = "";
  for (let j of list) {
    const disabled = (j.status === "full") ? "disabled" : "";
    html += `
      <tr>
        <td class="fw-semibold">${j.title}</td>
        <td>${j.category}</td>
        <td>${j.region}</td>
        <td>${j.wage}</td>
        <td>${statusBadge(j.status)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" data-job="${j.id}" data-action="details">
            تفاصيل
          </button>
          <a class="btn btn-sm btn-primary ${disabled}" href="apply.html">
            تسجيل
          </a>
        </td>
      </tr>
    `;
  }

  $("#jobsTbody").html(html || `<tr><td colspan="6" class="text-center text-muted py-4">لا يوجد نتائج.</td></tr>`);

  // Attach detail buttons
  $("[data-action='details']").off("click").on("click", function () {
    const id = $(this).data("job");
    openJobModal(id);
  });
}

function openJobModal(id) {
  const job = findJobById(id);
  if (!job) return;

  $("#jobModalTitle").text(job.title);
  $("#jobModalBody").html(`
    <div class="mb-2"><strong>المجال:</strong> ${job.category}</div>
    <div class="mb-2"><strong>المنطقة:</strong> ${job.region}</div>
    <div class="mb-2"><strong>الأجر:</strong> ${job.wage}</div>
    <div class="mb-2"><strong>المدة:</strong> ${job.days} أيام</div>
    <div class="mb-2"><strong>الحالة:</strong> ${job.status === "available" ? "متاح" : "مكتمل"}</div>
    <hr>
    <div class="text-muted">${job.desc}</div>
  `);

  const modal = new bootstrap.Modal(document.getElementById("jobModal"));
  modal.show();
}

// ----- 5) APPLY PAGE: form + validation + save -----
function initApplyForm() {
  if (!$("#applyForm").length) return;

  // Fill regions
  const regions = getUniqueValues("region");
  for (let r of regions) $("#region").append(`<option value="${r}">${r}</option>`);

  // Fill jobs (only available)
  for (let j of jobsData) {
    // condition: show only available jobs
    if (j.status === "available") {
      $("#jobId").append(`<option value="${j.id}">${j.title} - ${j.region}</option>`);
    }
  }

  $("#applyForm").on("submit", function (e) {
    e.preventDefault();

    // Basic validation rules
    const name = ($("#fullName").val() || "").trim();
    const phone = ($("#phone").val() || "").trim();
    const region = $("#region").val();
    const jobId = $("#jobId").val();
    const notes = ($("#notes").val() || "").trim();

    let ok = true;

    // Validate name
    if (name.length < 3) { ok = false; $("#fullName").addClass("is-invalid"); }
    else $("#fullName").removeClass("is-invalid");

    // Validate phone (digits 9-10)
    const phoneOk = /^\d{9,10}$/.test(phone);
    if (!phoneOk) { ok = false; $("#phone").addClass("is-invalid"); }
    else $("#phone").removeClass("is-invalid");

    // Validate selects
    if (!region) { ok = false; $("#region").addClass("is-invalid"); }
    else $("#region").removeClass("is-invalid");

    if (!jobId) { ok = false; $("#jobId").addClass("is-invalid"); }
    else $("#jobId").removeClass("is-invalid");

    if (!ok) {
      showFormMsg("danger", "تأكد من تعبئة البيانات بشكل صحيح.");
      return;
    }

    const job = findJobById(jobId);

    // Create application object
    const app = {
      id: Date.now(), // unique id
      fullName: name,
      phone: phone,
      region: region,
      jobTitle: job ? job.title : "غير معروف",
      jobId: Number(jobId),
      status: "قيد المراجعة",
      notes: notes,
      createdAt: new Date().toISOString()
    };

    const apps = loadApps();
    apps.push(app);
    saveApps(apps);

    // DOM manipulation
    showFormMsg("success", "تم إرسال الطلب بنجاح! يمكنك متابعة طلبك من لوحة المتابعة.");

    // Reset form
    $("#applyForm")[0].reset();
  });
}

function showFormMsg(type, text) {
  $("#formMsg")
    .removeClass("d-none alert-success alert-danger")
    .addClass(`alert-${type}`)
    .text(text)
    .hide()
    .slideDown(200); // jQuery animation
}

// ----- 6) DASHBOARD: render applications + actions -----
function initDashboard() {
  if (!$("#appsTbody").length) return;

  renderAppsTable();

  $("#clearAllBtn").on("click", function () {
    saveApps([]);
    renderAppsTable();
  });
}

function renderAppsTable() {
  const apps = loadApps();

  if (apps.length === 0) {
    $("#appsTbody").html("");
    $("#emptyState").removeClass("d-none");
    return;
  }

  $("#emptyState").addClass("d-none");

  let html = "";
  for (let a of apps) {
    html += `
      <tr data-app="${a.id}">
        <td class="fw-semibold">${a.fullName}</td>
        <td>${a.phone}</td>
        <td>${a.region}</td>
        <td>${a.jobTitle}</td>
        <td><span class="badge text-bg-secondary">${a.status}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-success me-1" data-action="approve">قبول</button>
          <button class="btn btn-sm btn-outline-warning me-1" data-action="pending">مراجعة</button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete">حذف</button>
        </td>
      </tr>
    `;
  }

  $("#appsTbody").html(html);

  // attach events
  $("#appsTbody button").off("click").on("click", function () {
    const action = $(this).data("action");
    const row = $(this).closest("tr");
    const appId = Number(row.data("app"));

    if (action === "delete") deleteApp(appId);
    if (action === "approve") updateAppStatus(appId, "مقبول");
    if (action === "pending") updateAppStatus(appId, "قيد المراجعة");
  });
}

function deleteApp(appId) {
  let apps = loadApps();
  apps = apps.filter(a => a.id !== appId);
  saveApps(apps);

  // jQuery animation remove row
  $(`tr[data-app='${appId}']`).fadeOut(150, function () {
    $(this).remove();
    if (loadApps().length === 0) renderAppsTable();
  });
}

function updateAppStatus(appId, newStatus) {
  const apps = loadApps();
  const idx = apps.findIndex(a => a.id === appId);
  if (idx === -1) return;

  apps[idx].status = newStatus;
  saveApps(apps);

  // Update DOM without full reload (DOM manipulation)
  const row = $(`tr[data-app='${appId}']`);
  row.find("td:nth-child(5) .badge").text(newStatus);

  row.addClass("table-success");
  setTimeout(() => row.removeClass("table-success"), 500);
}

// ----- 7) Run on page load -----
$(document).ready(function () {
  renderStats();
  initJobsFilters();
  initApplyForm();
  initDashboard();
});
