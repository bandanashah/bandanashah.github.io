/* Public donor search */

(function () {
  const form = document.getElementById("searchForm");
  const picker = document.getElementById("groupPicker");
  const locationInput = document.getElementById("location");
  const compatibleBox = document.getElementById("compatible");
  const resetBtn = document.getElementById("resetBtn");
  const list = document.getElementById("donorList");
  const title = document.getElementById("resultsTitle");
  const count = document.getElementById("resultsCount");

  // Only eligible donors are ever shown publicly, so filter once up front.
  const available = loadDonors().filter(isAvailable);

  fillPlaces(document.getElementById("places"));

  // Blood group options, each showing how many donors are available right now.
  picker.innerHTML = BLOOD_GROUPS.map(group => {
    const n = available.filter(d => d.blood === group).length;
    return `
      <label class="group-option" data-group="${group}">
        <input type="radio" name="group" value="${group}" aria-label="${group}, ${n} available">
        <span><b>${displayGroup(group)}</b><small>${n} available</small></span>
      </label>`;
  }).join("");

  function selectedGroup() {
    const checked = picker.querySelector("input:checked");
    return checked ? checked.value : "";
  }

  function render() {
    const group = selectedGroup();
    const place = locationInput.value.trim().toLowerCase();
    const useCompatible = compatibleBox.checked && group !== "";
    const groups = group === "" ? BLOOD_GROUPS : useCompatible ? COMPATIBLE_DONORS[group] : [group];

    picker.querySelectorAll(".group-option").forEach(opt => {
      const g = opt.dataset.group;
      opt.classList.toggle("is-compatible", useCompatible && g !== group && groups.includes(g));
    });

    const matches = available
      .filter(d => groups.includes(d.blood))
      .filter(d => place === "" || d.location.toLowerCase().includes(place))
      .sort((a, b) =>
        (b.blood === group) - (a.blood === group) ||       // exact group first
        daysSince(b.donationDate) - daysSince(a.donationDate) || // longest rested first
        a.name.localeCompare(b.name));

    title.textContent = group
      ? `Donors for ${displayGroup(group)}${useCompatible ? " (incl. compatible)" : ""}`
      : "Available donors";
    count.textContent = `${matches.length} ${matches.length === 1 ? "donor" : "donors"}`;

    if (matches.length === 0) {
      list.innerHTML = `
        <li class="empty">
          <strong>No available donors match this search.</strong>
          ${group && !useCompatible
            ? "Try including compatible groups, or clear the location."
            : "Try a nearby district or clear the location."}
        </li>`;
      return;
    }

    list.innerHTML = matches.map(d => {
      const phone = escapeHtml(d.phone);
      const tel = escapeHtml(String(d.phone).replace(/[^\d+]/g, ""));
      return `
        <li class="donor">
          <span class="group-badge">${displayGroup(d.blood)}</span>
          <div>
            <div class="donor-name">${escapeHtml(d.name)}</div>
            <div class="donor-meta">${escapeHtml(d.location)} · ${lastDonatedText(d)}</div>
          </div>
          <div class="donor-call">
            <span class="donor-phone">${phone}</span>
            <a class="btn btn-secondary" href="tel:${tel}">Call</a>
          </div>
        </li>`;
    }).join("");
  }

  // Clicking the selected group again clears it (back to "any group").
  picker.addEventListener("pointerdown", e => {
    const input = e.target.closest(".group-option")?.querySelector("input");
    if (input) input.dataset.wasChecked = input.checked;
  });
  picker.addEventListener("click", e => {
    const input = e.target.closest("input");
    if (input && input.dataset.wasChecked === "true") {
      input.checked = false;
      render();
    }
    if (input) delete input.dataset.wasChecked;
  });

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", e => e.preventDefault());

  resetBtn.addEventListener("click", () => {
    form.reset();
    render();
    locationInput.focus();
  });

  render();
})();
