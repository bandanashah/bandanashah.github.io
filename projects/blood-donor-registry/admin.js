/* Admin: add, edit, delete donors */

(function () {
  const form = document.getElementById("donorForm");
  const fields = {
    name: document.getElementById("donorName"),
    blood: document.getElementById("bloodGroup"),
    location: document.getElementById("location"),
    phone: document.getElementById("phone"),
    donationDate: document.getElementById("donationDate")
  };
  const formTitle = document.getElementById("formTitle");
  const submitBtn = document.getElementById("submitBtn");
  const cancelBtn = document.getElementById("cancelEdit");
  const formMsg = document.getElementById("formMsg");
  const rows = document.getElementById("donorRows");
  const filterText = document.getElementById("filterText");
  const filterGroup = document.getElementById("filterGroup");
  const filterStatus = document.getElementById("filterStatus");

  let donors = loadDonors();
  let editingId = null;
  let msgTimer;

  // Populate selects, datalist and date limit
  const groupOptions = BLOOD_GROUPS.map(g => `<option value="${g}">${g}</option>`).join("");
  fields.blood.insertAdjacentHTML("beforeend", groupOptions);
  filterGroup.insertAdjacentHTML("beforeend", groupOptions);
  fillPlaces(document.getElementById("places"));
  fields.donationDate.max = toInputDate(today());

  function persist() {
    saveDonors(donors);
    render();
  }

  function flash(text) {
    formMsg.textContent = text;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => { formMsg.textContent = ""; }, 3000);
  }

  function renderStats() {
    const availableCount = donors.filter(isAvailable).length;
    document.getElementById("statTotal").textContent = donors.length;
    document.getElementById("statAvailable").textContent = availableCount;
    document.getElementById("statResting").textContent = donors.length - availableCount;
  }

  function render() {
    renderStats();

    const q = filterText.value.trim().toLowerCase();
    const group = filterGroup.value;
    const status = filterStatus.value;

    const visible = donors
      .filter(d => !group || d.blood === group)
      .filter(d => !status || (status === "available") === isAvailable(d))
      .filter(d => !q || `${d.name} ${d.phone} ${d.location}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));

    if (visible.length === 0) {
      rows.innerHTML = `<tr><td colspan="6" class="empty">${
        donors.length === 0 ? "<strong>No donors yet.</strong>Add the first one using the form." : "No donors match these filters."
      }</td></tr>`;
      return;
    }

    rows.innerHTML = visible.map(d => {
      const available = isAvailable(d);
      const last = parseDate(d.donationDate);
      return `
        <tr data-id="${escapeHtml(d.id)}" class="${d.id === editingId ? "is-editing" : ""}">
          <td class="cell-name" data-label="Donor">
            <strong>${escapeHtml(d.name)}</strong>
            <span class="cell-sub">${escapeHtml(d.phone)}</span>
          </td>
          <td data-label="Group"><span class="group-badge">${displayGroup(d.blood)}</span></td>
          <td data-label="Location">${escapeHtml(d.location)}</td>
          <td data-label="Last donation">${last ? formatDate(last) : "—"}</td>
          <td data-label="Status">${
            available
              ? `<span class="status status-ok">Available</span>`
              : `<span class="status status-wait">From ${formatDate(eligibleFrom(d))}</span>`
          }</td>
          <td class="row-actions">
            <button type="button" data-action="edit">Edit</button>
            <button type="button" data-action="donated" title="Set last donation to today">Donated today</button>
            <button type="button" data-action="delete" class="danger">Delete</button>
          </td>
        </tr>`;
    }).join("");
  }

  function startEdit(donor) {
    editingId = donor.id;
    Object.keys(fields).forEach(k => { fields[k].value = donor[k] || ""; });
    formTitle.textContent = "Edit donor";
    submitBtn.textContent = "Save changes";
    cancelBtn.hidden = false;
    render();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    fields.name.focus({ preventScroll: true });
  }

  function stopEdit() {
    editingId = null;
    form.reset();
    formTitle.textContent = "Add donor";
    submitBtn.textContent = "Add donor";
    cancelBtn.hidden = true;
    render();
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = {
      name: fields.name.value.trim().replace(/\s+/g, " "),
      blood: fields.blood.value,
      location: fields.location.value.trim(),
      phone: fields.phone.value.trim(),
      donationDate: fields.donationDate.value
    };

    const duplicate = donors.find(d =>
      d.id !== editingId && d.phone.replace(/\D/g, "") === data.phone.replace(/\D/g, ""));
    if (duplicate && !confirm(`${duplicate.name} is already registered with this phone number. Save anyway?`)) {
      return;
    }

    if (editingId) {
      donors = donors.map(d => (d.id === editingId ? { ...d, ...data } : d));
      flash(`Updated ${data.name}.`);
      stopEdit();
    } else {
      donors.push({ id: makeId(), ...data });
      flash(`Added ${data.name}.`);
      form.reset();
      fields.name.focus();
    }
    persist();
  });

  cancelBtn.addEventListener("click", stopEdit);

  rows.addEventListener("click", e => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest("tr").dataset.id;
    const donor = donors.find(d => d.id === id);
    if (!donor) return;

    switch (btn.dataset.action) {
      case "edit":
        startEdit(donor);
        break;
      case "donated":
        donor.donationDate = toInputDate(today());
        if (editingId === id) fields.donationDate.value = donor.donationDate;
        persist();
        break;
      case "delete":
        if (!confirm(`Delete ${donor.name} from the registry?`)) return;
        donors = donors.filter(d => d.id !== id);
        if (editingId === id) stopEdit();
        persist();
        break;
    }
  });

  [filterText, filterGroup, filterStatus].forEach(el => el.addEventListener("input", render));

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_KEY);
    location.href = "login.html";
  });

  // Keep in sync if the list is changed in another tab
  window.addEventListener("storage", e => {
    if (e.key === STORAGE_KEY) { donors = loadDonors(); render(); }
  });

  render();
})();
