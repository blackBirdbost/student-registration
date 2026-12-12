
/* =====================================================
   DEDU SECONDARY SCHOOL
   SECURE ADMIN DASHBOARD
   VERSION 3 - GENDER SUPPORT
===================================================== */


// =====================================================
// 1. SUPABASE CONNECTION
// =====================================================

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// =====================================================
// 2. HTML ELEMENTS
// =====================================================

const getElement = id => document.getElementById(id);

const adminLoginSection = getElement("adminLoginSection");
const dashboardSection = getElement("dashboardSection");

const loginForm = getElement("loginForm");
const adminEmail = getElement("adminEmail");
const adminPassword = getElement("adminPassword");
const loginMessage = getElement("loginMessage");

const logoutBtn = getElement("logoutBtn");

const totalStudentsCard = getElement("totalStudentsCard");
const totalStudentsElement = getElement("totalStudents");

const gradeFilter = getElement("gradeFilter");
const streamFilter = getElement("streamFilter");
const sectionFilter = getElement("sectionFilter");
const searchInput = getElement("searchInput");

const refreshBtn = getElement("refreshBtn");
const refreshPendingBtn = getElement("refreshPendingBtn");
const exportCsvBtn = getElement("exportCsvBtn");

const studentList = getElement("studentList");
const pendingStudents = getElement("pendingStudents");
const listHeading = getElement("listHeading");

let allStudents = [];
let pendingList = [];
let dashboardLoading = false;


// =====================================================
// 3. CHECK REQUIRED ELEMENTS
// =====================================================

const requiredElements = [
  adminLoginSection,
  dashboardSection,
  loginForm,
  adminEmail,
  adminPassword,
  loginMessage,
  logoutBtn,
  totalStudentsCard,
  totalStudentsElement,
  gradeFilter,
  streamFilter,
  sectionFilter,
  searchInput,
  refreshBtn,
  refreshPendingBtn,
  exportCsvBtn,
  studentList,
  pendingStudents,
  listHeading
];

if (requiredElements.some(element => !element)) {

  console.error(
    "Admin dashboard error: One or more HTML elements are missing."
  );

} else {

  initializeDashboard();

}


// =====================================================
// 4. CONTROL SECTION VISIBILITY
// =====================================================

function showLoginSection() {

  adminLoginSection.hidden = false;
  adminLoginSection.classList.remove("hidden");

  dashboardSection.hidden = true;
  dashboardSection.classList.add("hidden");

}


function showDashboardSection() {

  adminLoginSection.hidden = true;
  adminLoginSection.classList.add("hidden");

  dashboardSection.hidden = false;
  dashboardSection.classList.remove("hidden");

}


// =====================================================
// 5. INITIALIZE DASHBOARD
// =====================================================

function initializeDashboard() {

  showLoginSection();

  setupEventListeners();

  checkAdminSession();

}


// =====================================================
// 6. VERIFY SCHOOL ADMIN AUTHORIZATION
// =====================================================

async function verifySchoolAdmin() {

  try {

    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
      return false;
    }

    const { data, error } = await supabaseClient.rpc(
      "is_school_admin"
    );

    if (error) {

      console.error(
        "Admin authorization error:",
        error
      );

      return false;
    }

    return data === true;

  } catch (error) {

    console.error("Authorization error:", error);

    return false;

  }

}


// =====================================================
// 7. ADMIN LOGIN
// =====================================================

async function handleLogin(event) {

  event.preventDefault();

  loginMessage.textContent = "Logging in...";

  const loginButton =
    loginForm.querySelector('button[type="submit"]');

  loginButton.disabled = true;

  try {

    const { error } =
      await supabaseClient.auth.signInWithPassword({

        email: adminEmail.value.trim(),
        password: adminPassword.value

      });

    if (error) throw error;

    const authorized = await verifySchoolAdmin();

    if (!authorized) {

      await supabaseClient.auth.signOut();

      showLoginSection();

      loginMessage.textContent =
        "Access denied. This account is not an authorized school administrator.";

      return;

    }

    loginMessage.textContent = "";

    await showDashboard();

  } catch (error) {

    console.error("Login error:", error);

    loginMessage.textContent =
      error.message || "Login failed. Please try again.";

  } finally {

    loginButton.disabled = false;

  }

}


// =====================================================
// 8. SHOW DASHBOARD
// =====================================================

async function showDashboard() {

  if (dashboardLoading) return;

  dashboardLoading = true;

  try {

    const authorized = await verifySchoolAdmin();

    if (!authorized) {

      await supabaseClient.auth.signOut();

      allStudents = [];
      pendingList = [];

      showLoginSection();

      loginMessage.textContent =
        "Access denied. Administrator permission is required.";

      return;

    }

    showDashboardSection();

    await loadStudents();

    await loadPendingStudents();

  } catch (error) {

    console.error("Dashboard error:", error);

    showLoginSection();

    loginMessage.textContent =
      "Unable to open the dashboard. Please try again.";

  } finally {

    dashboardLoading = false;

  }

}


// =====================================================
// 9. LOGOUT
// =====================================================

async function handleLogout() {

  const confirmation = confirm(
    "Are you sure you want to logout?"
  );

  if (!confirmation) return;

  try {

    const { error } =
      await supabaseClient.auth.signOut();

    if (error) throw error;

    allStudents = [];
    pendingList = [];

    showLoginSection();

    loginForm.reset();

    loginMessage.textContent = "";

    studentList.textContent = "";
    pendingStudents.textContent = "";

  } catch (error) {

    console.error("Logout error:", error);

    alert("Logout failed: " + error.message);

  }

}


// =====================================================
// 10. CHECK EXISTING ADMIN SESSION
// =====================================================

async function checkAdminSession() {

  try {

    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) throw error;

    if (data.session) {

      await showDashboard();

    } else {

      showLoginSection();

    }

  } catch (error) {

    console.error("Session error:", error);

    showLoginSection();

    loginMessage.textContent =
      "Unable to verify your login session. Please sign in again.";

  }

}


// =====================================================
// 11. LOAD ALL STUDENTS
// =====================================================

async function loadStudents() {

  studentList.textContent = "Loading students...";

  refreshBtn.disabled = true;
  refreshBtn.textContent = "Refreshing...";

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .select("*")
      .order("full_name", { ascending: true });

    if (error) throw error;

    allStudents = data || [];

    updateStatistics();

    displayStudents();

  } catch (error) {

    console.error("Load students error:", error);

    studentList.textContent =
      "Unable to load students: " + error.message;

  } finally {

    refreshBtn.disabled = false;
    refreshBtn.textContent = "Refresh Students";

  }

}


// =====================================================
// 12. DASHBOARD STATISTICS
// =====================================================

function updateStatistics() {

  totalStudentsElement.textContent =
    allStudents.length;

  for (let grade = 9; grade <= 12; grade++) {

    const count = allStudents.filter(
      student => Number(student.grade) === grade
    ).length;

    const element = getElement("grade" + grade + "Count");

    if (element) element.textContent = count;

  }

  const socialCount = getElement("socialCount");
  const naturalCount = getElement("naturalCount");

  if (socialCount) {

    socialCount.textContent =
      allStudents.filter(
        student => student.stream === "Social"
      ).length;

  }

  if (naturalCount) {

    naturalCount.textContent =
      allStudents.filter(
        student => student.stream === "Natural"
      ).length;

  }

}


// =====================================================
// 13. LOAD PENDING APPLICATIONS
// =====================================================

async function loadPendingStudents() {

  pendingStudents.textContent =
    "Loading applications...";

  refreshPendingBtn.disabled = true;

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (error) throw error;

    pendingList = data || [];

    displayPendingStudents();

  } catch (error) {

    console.error("Pending applications error:", error);

    pendingStudents.textContent =
      "Unable to load pending applications: " +
      error.message;

  } finally {

    refreshPendingBtn.disabled = false;

  }

}


// =====================================================
// 14. DISPLAY PENDING APPLICATIONS
// =====================================================

function displayPendingStudents() {

  pendingStudents.replaceChildren();

  if (pendingList.length === 0) {

    pendingStudents.textContent =
      "There are no pending applications.";

    return;

  }

  pendingList.forEach(student => {

    const card = document.createElement("div");

    card.className = "class-group";

    const heading = document.createElement("h3");

    heading.textContent =
      student.full_name || "Unnamed Student";

    const details = document.createElement("div");

    const information = [

      "Email: " + (student.email || "Not provided"),

      "Phone: " + (student.phone_number || "Not provided"),

      "Gender: " + (student.gender || "Not recorded"),

      "Grade: " + student.grade,

      "Stream: " + (student.stream || "Not applicable"),

      "Section: " + student.section,

      "Registration ID: " +
        (student.registration_id || "Not assigned"),

      "Status: Pending"

    ];

    information.forEach(item => {

      const paragraph = document.createElement("p");

      paragraph.textContent = item;

      details.appendChild(paragraph);

    });

    const approveButton =
      document.createElement("button");

    approveButton.type = "button";
    approveButton.textContent = "Approve";
    approveButton.className = "approve-btn";

    approveButton.addEventListener("click", () => {
      approveStudent(student);
    });

    const rejectButton =
      document.createElement("button");

    rejectButton.type = "button";
    rejectButton.textContent = "Reject";
    rejectButton.className = "reject-btn";

    rejectButton.addEventListener("click", () => {
      rejectStudent(student);
    });

    card.appendChild(heading);
    card.appendChild(details);
    card.appendChild(approveButton);
    card.appendChild(rejectButton);

    pendingStudents.appendChild(card);

  });

}


// =====================================================
// 15. APPROVE STUDENT
// =====================================================

async function approveStudent(student) {

  const confirmation = confirm(
    "Approve " + student.full_name + "?"
  );

  if (!confirmation) return;

  try {

    const { data, error } = await supabaseClient.rpc(
      "approve_student",
      {
        p_student_record_id: String(student.id)
      }
    );

    if (error) throw error;

    alert(
      "Student approved successfully!\nStudent ID: " +
      (data || "Assigned")
    );

    await loadStudents();
    await loadPendingStudents();

  } catch (error) {

    console.error("Approval error:", error);

    alert("Approval failed: " + error.message);

  }

}


// =====================================================
// 16. REJECT STUDENT
// =====================================================

async function rejectStudent(student) {

  const confirmation = confirm(
    "Are you sure you want to reject " +
    student.full_name + "?"
  );

  if (!confirmation) return;

  try {

    const { data, error } = await supabaseClient.rpc(
      "reject_student",
      {
        p_student_record_id: String(student.id)
      }
    );

    if (error) throw error;

    if (!data) {
      throw new Error("The application was not rejected.");
    }

    alert("Application rejected successfully.");

    await loadStudents();
    await loadPendingStudents();

  } catch (error) {

    console.error("Rejection error:", error);

    alert("Rejection failed: " + error.message);

  }

}


// =====================================================
// 17. FILTER STUDENTS
// =====================================================

function getFilteredStudents() {

  const search =
    searchInput.value.trim().toLowerCase();

  const selectedGrade = gradeFilter.value;
  const selectedStream = streamFilter.value;
  const selectedSection = sectionFilter.value;

  return allStudents.filter(student => {

    const isApproved =
      student.status === "approved";

    const matchesSearch =

      (student.full_name || "").toLowerCase().includes(search) ||

      (student.email || "").toLowerCase().includes(search) ||

      (student.phone_number || "").toLowerCase().includes(search) ||

      (student.gender || "").toLowerCase().includes(search) ||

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
      isApproved &&
      matchesSearch &&
      matchesGrade &&
      matchesStream &&
      matchesSection
    );

  });

}


// =====================================================
// 18. DISPLAY APPROVED STUDENTS
// =====================================================

function displayStudents() {

  studentList.replaceChildren();

  const students = getFilteredStudents();

  if (students.length === 0) {

    studentList.textContent =
      "No approved students found.";

    return;

  }

  const groups = {};

  students.forEach(student => {

    let groupName = "Grade " + student.grade;

    if (student.stream) {
      groupName += " - " + student.stream;
    }

    groupName += " - Section " + student.section;

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push(student);

  });

  Object.keys(groups).sort().forEach(groupName => {

    const groupStudents = groups[groupName];

    groupStudents.sort((a, b) =>
      (a.full_name || "").localeCompare(
        b.full_name || "",
        undefined,
        { sensitivity: "base" }
      )
    );

    const container = document.createElement("div");

    container.className = "class-group";

    const heading = document.createElement("h3");

    heading.textContent =
      groupName + " (" + groupStudents.length + " students)";

    const table = document.createElement("table");

    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");

    [
      "No.",
      "Student ID",
      "Registration ID",
      "Full Name",
      "Gender",
      "Email",
      "Phone Number",
      "Actions"
    ].forEach(title => {

      const th = document.createElement("th");

      th.textContent = title;

      headerRow.appendChild(th);

    });

    thead.appendChild(headerRow);

    const tbody = document.createElement("tbody");

    groupStudents.forEach((student, index) => {

      const row = document.createElement("tr");

      const values = [

        index + 1,

        student.student_id || "Not assigned",

        student.registration_id || "Not assigned",

        student.full_name || "",

        student.gender || "Not recorded",

        student.email || "",

        student.phone_number || "Not provided"

      ];

      values.forEach(value => {

        const td = document.createElement("td");

        td.textContent = value;

        row.appendChild(td);

      });

      const actionCell = document.createElement("td");

      const editButton =
        document.createElement("button");

      editButton.type = "button";
      editButton.className = "edit-btn";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        editStudent(student);
      });

      const deleteButton =
        document.createElement("button");

      deleteButton.type = "button";
      deleteButton.className = "delete-btn";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        deleteStudent(student);
      });

      actionCell.appendChild(editButton);
      actionCell.appendChild(deleteButton);

      row.appendChild(actionCell);

      tbody.appendChild(row);

    });

    table.appendChild(thead);
    table.appendChild(tbody);

    container.appendChild(heading);
    container.appendChild(table);

    studentList.appendChild(container);

  });

}


// =====================================================
// 19. SEARCH AND FILTER EVENTS
// =====================================================

function setupEventListeners() {

  loginForm.addEventListener(
    "submit",
    handleLogin
  );

  logoutBtn.addEventListener(
    "click",
    handleLogout
  );

  searchInput.addEventListener(
    "input",
    displayStudents
  );

  gradeFilter.addEventListener(
    "change",
    displayStudents
  );

  streamFilter.addEventListener(
    "change",
    displayStudents
  );

  sectionFilter.addEventListener(
    "change",
    displayStudents
  );

  refreshBtn.addEventListener(
    "click",
    loadStudents
  );

  refreshPendingBtn.addEventListener(
    "click",
    loadPendingStudents
  );

  exportCsvBtn.addEventListener(
    "click",
    exportStudentsCSV
  );

  totalStudentsCard.addEventListener(
    "click",
    () => {

      searchInput.value = "";
      gradeFilter.value = "";
      streamFilter.value = "";
      sectionFilter.value = "";

      listHeading.textContent =
        "All Approved Students";

      displayStudents();

    }
  );

}


// =====================================================
// 20. EXPORT STUDENTS TO CSV
// =====================================================

function exportStudentsCSV() {

  const students = getFilteredStudents();

  if (students.length === 0) {

    alert("There are no approved students to export.");

    return;

  }

  const headers = [

    "Student ID",
    "Registration ID",
    "Full Name",
    "Gender",
    "Email",
    "Phone Number",
    "Grade",
    "Stream",
    "Section",
    "Registration Date"

  ];

  function escapeCSV(value) {

    let text = String(value ?? "");

    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';

  }

  const rows = students.map(student => [

    student.student_id || "",
    student.registration_id || "",
    student.full_name || "",
    student.gender || "Not recorded",
    student.email || "",
    student.phone_number || "",
    student.grade,
    student.stream || "Not applicable",
    student.section,

    student.created_at
      ? new Date(student.created_at).toLocaleDateString()
      : ""

  ]);

  const csv = [

    headers.map(escapeCSV).join(","),

    ...rows.map(row =>
      row.map(escapeCSV).join(",")
    )

  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const today =
    new Date().toISOString().slice(0, 10);

  link.href = url;

  link.download =
    "Dedu_Approved_Students_" + today + ".csv";

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  alert(students.length + " student records exported.");

}


// =====================================================
// 21. EDIT STUDENT
// =====================================================

async function editStudent(student) {

  const newName = prompt(
    "Enter student's full name:",
    student.full_name || ""
  );

  if (newName === null) return;

  const newEmail = prompt(
    "Enter student's email:",
    student.email || ""
  );

  if (newEmail === null) return;

  const newPhone = prompt(
    "Enter student's phone number:",
    student.phone_number || ""
  );

  if (newPhone === null) return;

  const newGender = prompt(
    "Enter student's gender (Male or Female):",
    student.gender || ""
  );

  if (newGender === null) return;

  const cleanName = newName.trim();
  const cleanEmail = newEmail.trim().toLowerCase();
  const cleanPhone = newPhone.trim();
  const cleanGender = newGender.trim();

  const validName =
    /^[A-Za-z][A-Za-z\s'-]{1,48}[A-Za-z]$/.test(cleanName);

  const validEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  const validPhone =
    /^(09|07)\d{8}$|^\+251[97]\d{8}$/.test(cleanPhone);

  const validGender =
    ["Male", "Female"].includes(cleanGender);

  if (
    !validName ||
    !validEmail ||
    !validPhone ||
    !validGender
  ) {

    alert(
      "Invalid information.\n\n" +
      "Name: 3–50 English letters, spaces, hyphens or apostrophes.\n" +
      "Email: Enter a valid email.\n" +
      "Phone: Use 09XXXXXXXX, 07XXXXXXXX, +2519XXXXXXXX or +2517XXXXXXXX.\n" +
      "Gender: Enter Male or Female."
    );

    return;

  }

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .update({

        full_name: cleanName,
        email: cleanEmail,
        phone_number: cleanPhone,
        gender: cleanGender

      })
      .eq("id", student.id)
      .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error("No student was updated.");
    }

    alert("Student updated successfully!");

    await loadStudents();

    await loadPendingStudents();

  } catch (error) {

    console.error("Update error:", error);

    if (error.code === "23505") {

      alert("This email is already registered.");

    } else {

      alert("Update failed: " + error.message);

    }

  }

}


// =====================================================
// 22. DELETE STUDENT
// =====================================================

async function deleteStudent(student) {

  const confirmation = confirm(
    "Are you sure you want to delete " +
    student.full_name + "?"
  );

  if (!confirmation) return;

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .delete()
      .eq("id", student.id)
      .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error("No student was deleted.");
    }

    alert("Student deleted successfully!");

    await loadStudents();

    await loadPendingStudents();

  } catch (error) {

    console.error("Delete error:", error);

    alert(
      "Unable to delete student: " + error.message
    );

  }

}


// =====================================================
// 23. FINAL INITIALIZATION
// =====================================================

console.log(
  "Dedu Secondary School Admin Dashboard Version 3 Ready."
);
