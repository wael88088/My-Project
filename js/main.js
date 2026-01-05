
let modal = document.getElementById("addContactModel");
let addBtn = document.getElementById("addContactBtn");
let closeBtn = document.querySelector(".btn-close");
let cancelBtn = document.getElementById("cancel");
let form = document.getElementById("contactForm");

let listEl = document.getElementById("contactlistcont");
let searchEl = document.getElementById("searchcontacts");

let statsTotal = document.getElementById("statsTotal");
let statsFavs = document.getElementById("statsFavs");
let statsEmerg = document.getElementById("statsEmerg");

let favPlace = document.getElementById("favplace");
let emergPlace = document.getElementById("emegencyplace");

let modalTitle = document.getElementById("modalTitle");


let KEY = "contactHub_data";
let contacts = [];
let editingId = null;


let REGEX = {
  fullName: /^[a-zA-Z\u0600-\u06FF][a-zA-Z\u0600-\u06FF\s.'-]{1,}$/,
  phoneNumber: /^01[0125][0-9]{8}$/,
  emailAddress: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  address: /^[a-zA-Z\u0600-\u06FF][a-zA-Z\u0600-\u06FF\s.'-]{1,}$/,
   group: /^(Family|Work|Friends|School|Others)$/,


};

function setError(input, isError) {
  input.style.border = isError ? "1px solid red" : "";
}

function validateFormByRegex() {
  let ok = true;

  let name = form.fullName.value.trim();
  let phone = form.phoneNumber.value.trim();
  let email = form.emailAddress.value.trim();

  if (!REGEX.fullName.test(name)) {
    setError(form.fullName, true);
    ok = false;
  } else {
    setError(form.fullName, false);
  }

  if (!REGEX.phoneNumber.test(phone)) {
    setError(form.phoneNumber, true);
    ok = false;
  } else {
    setError(form.phoneNumber, false);
  }

  if (email !== "" && !REGEX.emailAddress.test(email)) {
    setError(form.emailAddress, true);
    ok = false;
  } else {
    setError(form.emailAddress, false);
  }

  return ok;
}

// =========      ============
//      4) Local Storage
// =========      ============
function load() {
  contacts = JSON.parse(localStorage.getItem(KEY)) || [];
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(contacts));
}

// =========        ============
//          5) Modal
// =========        ============
function openModal(title = "Add New Contact") {
  modalTitle.textContent = title;
  modal.classList.remove("d-none");
  modal.classList.add("d-flex");
}

function closeModal() {
  modal.classList.remove("d-flex");
  modal.classList.add("d-none");
  form.reset();
  clearErrors();
  editingId = null;
}

function clearErrors() {
  setError(form.fullName, false);
  setError(form.phoneNumber, false);
  setError(form.emailAddress, false);
}

// ==========        ===========
//       6) Contact Helpers
// ==========        ===========
function buildContactFromForm() {
  return {
    id: editingId ? editingId : Date.now().toString(),
    fullName: form.fullName.value.trim(),
    phoneNumber: form.phoneNumber.value.trim(),
    emailAddress: form.emailAddress.value.trim(),
    address: form.address.value.trim(),
    group: form.group.value === "Select a group" ? "Others" : form.group.value,
    notes: form.notes.value.trim(),
    isFavorite: form.isFavorite.checked,
    isEmergency: form.isEmergency.checked,
  };
}

function fillForm(contact) {
  form.fullName.value = contact.fullName || "";
  form.phoneNumber.value = contact.phoneNumber || "";
  form.emailAddress.value = contact.emailAddress || "";
  form.address.value = contact.address || "";
  form.group.value = contact.group || "Others";
  form.notes.value = contact.notes || "";
  form.isFavorite.checked = !!contact.isFavorite;
  form.isEmergency.checked = !!contact.isEmergency;
}

// ========        =============
//        7) Render UI
// ========        =============
function renderAll(arrToShow = contacts) {
  renderCards(arrToShow);
  renderSidebarAndStats();
}

function renderCards(arr) {
  listEl.innerHTML = "";

  if (!arr.length) {
    listEl.innerHTML = `
      <div>
        <div class="mb-3 text-muted opacity-25">
          <i class="fa-solid fa-address-card" style="font-size: 4rem"></i>
        </div>
        <h5 class="fw-bold text-muted">No contacts found</h5>
        <p class="text-muted small">Click "Add Contact" to get started</p>
      </div>
    `;
    return;
  }

  arr.forEach((c) => {
    let letter = (c.fullName?.[0] || "?").toUpperCase();
    let favCls = c.isFavorite ? "fa-solid text-warning" : "fa-regular text-muted";
    let emCls = c.isEmergency ? "fa-solid text-danger" : "fa-regular text-muted";

    listEl.innerHTML += `
      <div class="card col-md-5 mb-3 p-3 shadow-sm border-0" data-id="${c.id}">
        <div class="d-flex mb-2">
          <div class="me-3 bg-primary p-3 fs-5 fw-bold rounded-3 text-white">${letter}</div>
          <div class="text-start">
            <h6 class="mb-0 fw-bold">${c.fullName}</h6>
            <div class="d-flex align-items-center my-1">
              <i class="fa-solid fa-phone me-2 text-primary bg-primary-subtle p-1 rounded-1 d-flex justify-content-center align-items-center"></i>
              <p class="text-muted small mb-0">${c.phoneNumber}</p>
            </div>
          </div>
        </div>

        <div class="d-flex align-items-center mb-1">
          <i class="fas fa-envelope me-2 text-warning bg-warning-subtle p-1 rounded-1 d-flex justify-content-center align-items-center"></i>
          <p class="text-muted text-start small mb-0">${c.emailAddress || ""}</p>
        </div>

        <div class="d-flex align-items-center mb-1">
          <i class="fas fa-location-dot me-2 text-success bg-success-subtle p-1 rounded-1 d-flex justify-content-center align-items-center"></i>
          <p class="text-muted text-start small mb-0">${c.address || ""}</p>
        </div>

        <div class="text-start">
          <span class="badge bg-info-subtle text-info fw-semibold">${c.group || "Others"}</span>
        </div>

        <div class="mt-2 border-top pt-2 d-flex justify-content-between align-items-center">
          <div class="d-flex justify-content-start gap-3">
            <i style="cursor:pointer" class="fas p-1 rounded-1 fa-phone text-success bg-success-subtle d-flex justify-content-center align-items-center"></i>
            <i style="cursor:pointer" class="fas p-1 rounded-1 fa-envelope text-warning bg-warning-subtle d-flex justify-content-center align-items-center"></i>
          </div>

          <div class="d-flex justify-content-end gap-3">
            <i class="${favCls} fa-star p-1" data-action="fav" data-id="${c.id}" style="cursor:pointer"></i>
            <i class="${emCls} fa-heart p-1" data-action="emer" data-id="${c.id}" style="cursor:pointer"></i>
            <i class="fa-solid fa-pen-to-square text-muted p-1" data-action="edit" data-id="${c.id}" style="cursor:pointer"></i>
            <i class="fa-solid fa-trash-can text-danger p-1" data-action="del" data-id="${c.id}" style="cursor:pointer"></i>
          </div>
        </div>
      </div>
    `;
  });
}

function renderSidebarAndStats() {
  // Stats
  statsTotal.textContent = contacts.length;
  statsFavs.textContent = contacts.filter((c) => c.isFavorite).length;
  statsEmerg.textContent = contacts.filter((c) => c.isEmergency).length;

  // Sidebar 
  let favs = contacts.filter((c) => c.isFavorite).slice(0, 3);
  let ems = contacts.filter((c) => c.isEmergency).slice(0, 3);

  favPlace.innerHTML = favs.length ? "" : "<span>No favorites yet</span>";
  favs.forEach((c) => {
    let letter = (c.fullName?.[0] || "?").toUpperCase();
    favPlace.innerHTML += `
      <div class="d-flex align-items-center justify-content-between bg-secondary-subtle rounded-2 p-2 border-bottom">
        <div class="d-flex align-items-center">
          <div class="me-4 bg-primary text-white rounded-2 px-2 py-1 fw-bold">${letter}</div>
          <div>
            <span class="fw-medium small text-black d-block m-0">${c.fullName}</span>
            <span class="text-muted" style="font-size:12px;">${c.phoneNumber}</span>
          </div>
        </div>
        <i class="fa-solid fa-phone text-success bg-success-subtle p-1 rounded-1 d-flex justify-content-center align-items-center"></i>
      </div>
    `;
  });

  emergPlace.innerHTML = ems.length ? "" : "<span>No emergency contacts</span>";
  ems.forEach((c) => {
    let letter = (c.fullName?.[0] || "?").toUpperCase();
    emergPlace.innerHTML += `
      <div class="d-flex align-items-center justify-content-between bg-secondary-subtle rounded-2 p-2 border-bottom">
        <div class="d-flex align-items-center">
          <div class="me-4 bg-primary text-white rounded-2 px-2 py-1 fw-bold">${letter}</div>
          <div>
            <span class="fw-medium small text-black d-block m-0">${c.fullName}</span>
            <span class="text-muted" style="font-size:12px;">${c.phoneNumber}</span>
          </div>
        </div>
        <i class="fa-solid fa-phone text-danger bg-danger-subtle p-1 rounded-1 d-flex justify-content-center align-items-center"></i>
      </div>
    `;
  });
}

// ========                     =============
// 8) CRUD (Add / Update / Delete / Toggle)
// ========                     =============
function addOrUpdate() {
  // regex validation
  if (!validateFormByRegex()) {
    alert("من فضلك راجع البيانات (الاسم + رقم الموبايل + الإيميل لو مكتوب).");
    return;
  }

  let c = buildContactFromForm();

  if (editingId) {
    let i = contacts.findIndex((x) => x.id === editingId);
    if (i !== -1) contacts[i] = c;
  } else {
    contacts.push(c);
  }

  save();
  renderAll();
  closeModal();
}

function doAction(action, id) {
  let c = contacts.find((x) => x.id === id);

  if (action === "del") {
    if (confirm("هل أنت متأكد من الحذف؟")) {
      contacts = contacts.filter((x) => x.id !== id);
      save();
      renderAll();
    }
    return;
  }

  if (!c) return;

  if (action === "fav") c.isFavorite = !c.isFavorite;
  if (action === "emer") c.isEmergency = !c.isEmergency;

  if (action === "edit") {
    editingId = id;
    fillForm(c);
    clearErrors();
    openModal("Edit Contact");
    return;
  }

  save();
  renderAll();
}

// ========    =============
//      9) Events
// ========     ============
addBtn.addEventListener("click", () => {
  editingId = null;
  form.reset();
  clearErrors();
  openModal("Add New Contact");
});

closeBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  addOrUpdate();
});

listEl.addEventListener("click", (e) => {
  let action = e.target.getAttribute("data-action");
  let id = e.target.getAttribute("data-id");
  if (!action || !id) return;
  doAction(action, id);
});

searchEl.addEventListener("input", () => {
  let term = searchEl.value.toLowerCase().trim();
  if (!term) {
    renderAll();
    return;
  }

  let filtered = contacts.filter((c) => {
    let name = (c.fullName || "").toLowerCase();
    let phone = c.phoneNumber || "";
    let email = (c.emailAddress || "").toLowerCase();
    return name.includes(term) || phone.includes(term) || email.includes(term);
  });

  renderAll(filtered);
});

// =========       ============
//         10) Start
// =========       ============
window.onload = () => {
  load();
  renderAll();
};
