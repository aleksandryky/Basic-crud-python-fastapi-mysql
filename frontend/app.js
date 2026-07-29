const API_BASE = "/api/employees";

const elements = {
  tableBody: document.getElementById("employeeTableBody"),
  totalCount: document.getElementById("totalCount"),
  deptCount: document.getElementById("deptCount"),
  searchInput: document.getElementById("searchInput"),
  openCreateBtn: document.getElementById("openCreateBtn"),
  modal: document.getElementById("modal"),
  modalTitle: document.getElementById("modalTitle"),
  form: document.getElementById("employeeForm"),
  submitBtn: document.getElementById("submitBtn"),
  employeeId: document.getElementById("employeeId"),
  toast: document.getElementById("toast"),
};

let employees = [];
let toastTimer = null;

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.style.background = isError ? "#b42318" : "#1c2b24";
  elements.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.add("hidden"), 2800);
}

function formatSalary(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function updateStats(list) {
  elements.totalCount.textContent = String(list.length);
  const departments = new Set(list.map((item) => item.department));
  elements.deptCount.textContent = String(departments.size);
}

function renderTable(list) {
  updateStats(employees);

  if (!list.length) {
    elements.tableBody.innerHTML =
      '<tr><td colspan="8" class="empty">No employees found</td></tr>';
    return;
  }

  elements.tableBody.innerHTML = list
    .map(
      (employee) => `
      <tr>
        <td>${employee.id}</td>
        <td>${escapeHtml(employee.name)}</td>
        <td>${escapeHtml(employee.email)}</td>
        <td>${escapeHtml(employee.department)}</td>
        <td>${escapeHtml(employee.position)}</td>
        <td>${formatSalary(employee.salary)}</td>
        <td>${escapeHtml(employee.phone || "-")}</td>
        <td>
          <div class="actions">
            <button class="btn btn-sm btn-edit" data-edit="${employee.id}" type="button">Edit</button>
            <button class="btn btn-sm btn-delete" data-delete="${employee.id}" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `,
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getFilteredEmployees() {
  const query = elements.searchInput.value.trim().toLowerCase();
  if (!query) return employees;
  return employees.filter((employee) =>
    [employee.name, employee.email, employee.department, employee.position]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );
}

async function loadEmployees() {
  try {
    const response = await fetch(`${API_BASE}/`);
    if (!response.ok) throw new Error("Failed to load employees");
    employees = await response.json();
    renderTable(getFilteredEmployees());
  } catch (error) {
    elements.tableBody.innerHTML =
      '<tr><td colspan="8" class="empty">Could not load employees. Is the API running?</td></tr>';
    showToast(error.message, true);
  }
}

function openModal(mode, employee = null) {
  elements.form.reset();
  elements.employeeId.value = "";

  if (mode === "edit" && employee) {
    elements.modalTitle.textContent = "Edit Employee";
    elements.submitBtn.textContent = "Update";
    elements.employeeId.value = employee.id;
    elements.form.name.value = employee.name;
    elements.form.email.value = employee.email;
    elements.form.department.value = employee.department;
    elements.form.position.value = employee.position;
    elements.form.salary.value = employee.salary;
    elements.form.phone.value = employee.phone || "";
  } else {
    elements.modalTitle.textContent = "Add Employee";
    elements.submitBtn.textContent = "Save";
  }

  elements.modal.classList.remove("hidden");
}

function closeModal() {
  elements.modal.classList.add("hidden");
}

async function saveEmployee(event) {
  event.preventDefault();

  const payload = {
    name: elements.form.name.value.trim(),
    email: elements.form.email.value.trim(),
    department: elements.form.department.value.trim(),
    position: elements.form.position.value.trim(),
    salary: Number(elements.form.salary.value),
    phone: elements.form.phone.value.trim() || null,
  };

  const employeeId = elements.employeeId.value;
  const isEdit = Boolean(employeeId);
  const url = isEdit ? `${API_BASE}/${employeeId}` : `${API_BASE}/`;
  const method = isEdit ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || "Save failed");
    }

    closeModal();
    showToast(isEdit ? "Employee updated" : "Employee created");
    await loadEmployees();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteEmployee(employeeId) {
  const confirmed = window.confirm("Delete this employee?");
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_BASE}/${employeeId}`, { method: "DELETE" });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || "Delete failed");
    }
    showToast("Employee deleted");
    await loadEmployees();
  } catch (error) {
    showToast(error.message, true);
  }
}

elements.openCreateBtn.addEventListener("click", () => openModal("create"));
elements.searchInput.addEventListener("input", () => renderTable(getFilteredEmployees()));
elements.form.addEventListener("submit", saveEmployee);

elements.modal.addEventListener("click", (event) => {
  if (event.target.dataset.close === "true") closeModal();
});

elements.tableBody.addEventListener("click", (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  if (editId) {
    const employee = employees.find((item) => String(item.id) === String(editId));
    if (employee) openModal("edit", employee);
  }

  if (deleteId) {
    deleteEmployee(deleteId);
  }
});

loadEmployees();
