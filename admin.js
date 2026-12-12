
/* =====================================================
   DEDU SECONDARY SCHOOL
   ADMIN DASHBOARD
   STUDENT MANAGEMENT SYSTEM
===================================================== */

// 1. SUPABASE CONNECTION

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// 2. HTML ELEMENTS

const adminLoginSection = document.getElementById("adminLoginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");

const logoutBtn = document.getElementById("logoutBtn");

const totalStudents = document.getElementById("totalStudents");
const grade9Count = document.getElementById("grade9Count");
const grade10Count = document.getElementById("grade10Count");
const grade11Count = document.getElementById("grade11Count");
const grade12Count = document.getElementById("grade12Count");
const socialCount = document.getElementById("socialCount");
const naturalCount = document.getElementById("naturalCount");

const pendingStudents = document.getElementById("pendingStudents");
const refreshPendingBtn = document.getElementById("refreshPendingBtn");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const gradeFilter = document.getElementById("gradeFilter");
const streamFilter = document.getElementById("streamFilter");
const sectionFilter = document.getElementById("sectionFilter");

const refreshBtn = document.getElementById("refreshBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const totalStudentsCard = document.getElementById("totalStudentsCard");
const listHeading = document.getElementById("listHeading");


// 3. APPLICATION DATA

let allStudents = [];
let pendingApplications = [];


// 4. SHOW LOGIN

function showLogin() {
  adminLoginSection.classList.remove("hidden");
  dashboardSection.classList.add("hidden");
}


// 5. SHOW DASHBOARD

function showDashboard() {
  adminLoginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
}


// 6. LOGIN MESSAGE

function showLoginMessage(message, error = true) {
  loginMessage.textContent = message;
  loginMessage.style.color = error ? "#dc2626" : "#15803d";
}


// 7. ADMIN LOGIN

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  showLoginMessage("Signing in...", false);

  const email = adminEmail.value.trim();
  const password = adminPassword.value;

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    showLoginMessage("Login failed. Check your email and password.");
    return;
  }

  showLoginMessage("Login successful!", false);

  showDashboard();

  await loadDashboard();
});


// 8. ADMIN LOGOUT

logoutBtn.addEventListener("click", async function () {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  allStudents = [];
  pendingApplications = [];

  showLogin();
});


// 9. CHECK EXISTING SESSION

async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showLogin();
    return;
  }

  if (data.session) {
    showDashboard();
    await loadDashboard();
  } else {
    showLogin();
  }
}


// 10. LOAD DASHBOARD

async function loadDashboard() {
  await Promise.all([
    loadPendingApplications(),
    loadApprovedStudents()
  ]);
}


// 11. LOAD PENDING APPLICATIONS

async function loadPendingApplications() {
  pendingStudents.textContent = "Loading applications...";

  const { data, error } = await supabaseClient
    .from("students")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) {
    pendingStudents.textContent =
      "Error loading applications: " + error.message;
    return;
  }

  pendingApplications = data || [];

  displayPendingApplications();
}


// 12. DISPLAY PENDING APPLICATIONS

function displayPendingApplications() {
  pendingStudents.replaceChildren();

  if (pendingApplications.length === 0) {
    pendingStudents.textContent = "No pending applications.";
    return;
  }

  pendingApplications.forEach(function (student) {
    const card = document.createElement("div");
    card.className = "class-group";

    const details = document.createElement("p");

    details.textContent =
      student.full_name +
      " | Grade " + student.grade +
      " | " + (student.stream || "N/A") +
      " | Section " + student.section +
      " | " + (student.phone_number || "N/A");

    const email = document.createElement("p");
    email.textContent = student.email;

    const approveButton = document.createElement("button");
    approveButton.type = "button";
    approveButton.textContent = "Approve";
    approveButton.className = "edit-btn";

    approveButton.addEventListener("click", function () {
      approveStudent(student.id, approveButton);
    });

    const rejectButton = document.createElement("button");
    rejectButton.type = "button";
    rejectButton.textContent = "Reject";
    rejectButton.className = "delete-btn";

    rejectButton.addEventListener("click", function () {
      rejectStudent(student.id, rejectButton);
    });

    card.appendChild(details);
    card.appendChild(email);
    card.appendChild(approveButton);
    card.appendChild(rejectButton);

    pendingStudents.appendChild(card);
  });
}


// 13. APPROVE STUDENT

async function approveStudent(studentRecordId, button) {
  if (!confirm("Are you sure you want to approve this student?")) {
    return;
  }

  button.disabled = true;
  button.textContent = "Approving...";

  const { data, error } = await supabaseClient.rpc(
    "approve_student",
    {
      p_student_record_id: String(studentRecordId)
    }
  );

  if (error) {
    alert("Approval failed: " + error.message);
    button.disabled = false;
    button.textContent = "Approve";
    return;
  }

  alert("Student approved. Student ID: " + (data || "Not assigned"));

  await loadDashboard();
}


// 14. REJECT STUDENT

async function rejectStudent(studentRecordId, button) {
  if (!confirm("Are you sure you want to reject this application?")) {
    return;
  }

  button.disabled = true;
  button.textContent = "Rejecting...";

  const { error } = await supabaseClient.rpc(
    "reject_student",
    {
      p_student_record_id: String(studentRecordId)
    }
  );

  if (error) {
    alert("Rejection failed: " + error.message);
    button.disabled = false;
    button.textContent = "Reject";
    return;
  }

  alert("Application rejected.");

  await loadDashboard();
}


// 15. LOAD APPROVED STUDENTS

async function loadApprovedStudents() {
  studentList.textContent = "Loading students...";

  const { data, error } = await supabaseClient
    .from("students")
    .select("*")
    .eq("status", "approved")
    .order("full_name", { ascending: true });

  if (error) {
    studentList.textContent =
      "Error loading students: " + error.message;
    return;
  }

  allStudents = data || [];

  updateStatistics();
  displayStudents();
}


// 16. UPDATE STATISTICS

function updateStatistics() {
  totalStudents.textContent = allStudents.length;

  grade9Count.textContent =
    allStudents.filter(s => Number(s.grade) === 9).length;

  grade10Count.textContent =
    allStudents.filter(s => Number(s.grade) === 10).length;

  grade11Count.textContent =
    allStudents.filter(s => Number(s.grade) === 11).length;

  grade12Count.textContent =
    allStudents.filter(s => Number(s.grade) === 12).length;

  socialCount.textContent =
    allStudents.filter(s => s.stream === "Social").length;

  naturalCount.textContent =
    allStudents.filter(s => s.stream === "Natural").length;
}


// 17. DISPLAY APPROVED STUDENTS

function displayStudents() {
  studentList.replaceChildren();

  const search = searchInput.value.trim().toLowerCase();

  const selectedGrade = gradeFilter.value;
  const selectedStream = streamFilter.value;
  const selectedSection = sectionFilter.value;

  const filteredStudents = allStudents.filter(function (student) {
    const matchesSearch =
      (student.full_name || "").toLowerCase().includes(search) ||
      (student.email || "").toLowerCase().includes(search) ||
      (student.phone_number || "").toLowerCase().includes(search) ||
      (student.registration_id || "").toLowerCase().includes(search) ||
      (student.student_id || "").toLowerCase().includes(search);

    const matchesGrade =
      !selectedGrade ||
      String(student.grade) === selectedGrade;

    const matchesStream =
      !selectedStream ||
      student.stream === selectedStream;

    const matchesSection =
      !selectedSection ||
      student.section === selectedSection;

    return (
      matchesSearch &&
      matchesGrade &&
      matchesStream &&
      matchesSection
    );
  });

  if (filteredStudents.length === 0) {
    studentList.textContent = "No matching approved students found.";
    return;
  }

  filteredStudents.forEach(function (student, index) {
    const row = document.createElement("div");
    row.className = "class-group";

    const details = document.createElement("p");

    details.textContent =
      (index + 1) +
      ". " + (student.student_id || "Not assigned") +
      " | " + (student.registration_id || "N/A") +
      " | " + student.full_name +
      " | " + student.email +
      " | " + (student.phone_number || "N/A") +
      " | Grade " + student.grade +
      " | " + (student.stream || "N/A") +
      " | Section " + student.section;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.className = "edit-btn";

    editButton.addEventListener("click", function () {
      editStudent(student);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", function () {
      deleteStudent(student.id);
    });

    row.appendChild(details);
    row.appendChild(editButton);
    row.appendChild(deleteButton);

    studentList.appendChild(row);
  });

  if (listHeading) {
    listHeading.textContent =
      "Approved Students (" + filteredStudents.length + ")";
  }
}


// 18. EDIT STUDENT

async function editStudent(student) {
  const newName = prompt(
    "Enter student full name:",
    student.full_name
  );

  if (newName === null) return;

  const newEmail = prompt(
    "Enter student email:",
    student.email
  );

  if (newEmail === null) return;

  const newPhone = prompt(
    "Enter student phone number:",
    student.phone_number || ""
  );

  if (newPhone === null) return;

  const name = newName.trim();
  const email = newEmail.trim();
  const phone = newPhone.trim();

  if (name.length < 3 || name.length > 50) {
    alert("Full name must be between 3 and 50 characters.");
    return;
  }

  if (!/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(name)) {
    alert("Please enter a valid full name.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid email address.");
    return;
  }

  if (!/^(09|07)\d{8}$|^\+251[97]\d{8}$/.test(phone)) {
    alert("Enter a valid Ethiopian phone number.");
    return;
  }

  const { error } = await supabaseClient
    .from("students")
    .update({
      full_name: name,
      email: email,
      phone_number: phone
    })
    .eq("id", student.id);

  if (error) {
    alert("Update failed: " + error.message);
    return;
  }

  alert("Student updated successfully.");

  await loadApprovedStudents();
}


// 19. DELETE STUDENT

async function deleteStudent(studentRecordId) {
  if (!confirm("Are you sure you want to delete this student record?")) {
    return;
  }

  const { error } = await supabaseClient
    .from("students")
    .delete()
    .eq("id", studentRecordId);

  if (error) {
    alert("Delete failed: " + error.message);
    return;
  }

  alert("Student deleted successfully.");

  await loadApprovedStudents();
}


// 20. SEARCH AND FILTER

searchInput.addEventListener("input", displayStudents);
gradeFilter.addEventListener("change", displayStudents);
streamFilter.addEventListener("change", displayStudents);
sectionFilter.addEventListener("change", displayStudents);


// 21. REFRESH STUDENTS

refreshBtn.addEventListener("click", async function () {
  await loadApprovedStudents();
});


// 22. REFRESH PENDING APPLICATIONS

refreshPendingBtn.addEventListener("click", async function () {
  await loadPendingApplications();
});


// 23. TOTAL STUDENTS CARD

if (totalStudentsCard) {
  totalStudentsCard.addEventListener("click", function () {
    searchInput.value = "";
    gradeFilter.value = "";
    streamFilter.value = "";
    sectionFilter.value = "";

    displayStudents();
  });
}


// 24. EXPORT CSV

exportCsvBtn.addEventListener("click", function () {
  if (allStudents.length === 0) {
    alert("No approved students to export.");
    return;
  }

  const headers = [
    "Student ID",
    "Registration ID",
    "Full Name",
    "Email",
    "Phone Number",
    "Grade",
    "Stream",
    "Section",
    "Status"
  ];

  const rows = allStudents.map(function (student) {
    return [
      student.student_id || "",
      student.registration_id || "",
      student.full_name || "",
      student.email || "",
      student.phone_number || "",
      student.grade || "",
      student.stream || "",
      student.section || "",
      student.status || ""
    ];
  });

  function escapeCsv(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
  }

  const csvContent = [
    headers.map(escapeCsv).join(","),
    ...rows.map(row => row.map(escapeCsv).join(","))
  ].join("\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "dedu_approved_students.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
});


// 25. START APPLICATION

checkSession();
