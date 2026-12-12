
// ============================================
// DEDU SECONDARY SCHOOL
// STUDENT REGISTRATION SYSTEM
// ============================================

// 1. SUPABASE CONNECTION

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ============================================
// 2. HTML ELEMENTS
// ============================================

const getElement = id => document.getElementById(id);

const registrationForm = getElement("registrationForm");
const fullNameInput = getElement("fullName");
const emailInput = getElement("email");
const gradeInput = getElement("grade");
const streamInput = getElement("stream");
const sectionInput = getElement("section");

const streamContainer = getElement("streamContainer");
const registrationMessage = getElement("registrationMessage");
const registrationError = getElement("registrationError");
const registerBtn = getElement("registerBtn");

const successStudentName = getElement("successStudentName");
const successGrade = getElement("successGrade");
const successStream = getElement("successStream");
const successSection = getElement("successSection");
const successRegistrationId = getElement("successRegistrationId");

const registerAnotherBtn = getElement("registerAnotherBtn");

const loginForm = getElement("loginForm");
const adminEmail = getElement("adminEmail");
const adminPassword = getElement("adminPassword");
const loginMessage = getElement("loginMessage");

const adminLoginSection = getElement("adminLoginSection");
const dashboardSection = getElement("dashboardSection");
const logoutBtn = getElement("logoutBtn");

const studentList = getElement("studentList");
const searchInput = getElement("searchInput");

const gradeFilter = getElement("gradeFilter");
const streamFilter = getElement("streamFilter");
const sectionFilter = getElement("sectionFilter");

const refreshBtn = getElement("refreshBtn");
const listHeading = getElement("listHeading");

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

let allStudents = [];

// ============================================
// 3. POPULATE SECTIONS
// ============================================

alphabet.forEach(letter => {

  const option = document.createElement("option");

  option.value = letter;
  option.textContent = "Section " + letter;

  sectionInput.appendChild(option);

});

// ============================================
// 4. GRADE AND STREAM SELECTION
// ============================================

gradeInput.addEventListener("change", () => {

  const grade = Number(gradeInput.value);

  const needsStream = grade === 11 || grade === 12;

  streamContainer.style.display =
    needsStream ? "block" : "none";

  streamInput.required = needsStream;

  if (!needsStream) {
    streamInput.value = "";
  }

});

// ============================================
// 5. STUDENT REGISTRATION
// ============================================

registrationForm.addEventListener("submit", async event => {

  event.preventDefault();

  registrationError.textContent = "";

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const grade = Number(gradeInput.value);
  const section = sectionInput.value;

  let stream = streamInput.value || null;

  // Validate full name
  if (fullName.length < 3) {

    registrationError.textContent =
      "Please enter a valid full name.";

    return;

  }

  // Validate email
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    registrationError.textContent =
      "Please enter a valid email address.";

    return;

  }

  // Validate grade
  if (![9, 10, 11, 12].includes(grade)) {

    registrationError.textContent =
      "Please select a valid grade.";

    return;

  }

  // Validate section
  if (!alphabet.includes(section)) {

    registrationError.textContent =
      "Please select a valid section.";

    return;

  }

  // Validate stream
  if (grade === 11 || grade === 12) {

    if (!["Social", "Natural"].includes(stream)) {

      registrationError.textContent =
        "Please select Social or Natural stream.";

      return;

    }

  } else {

    stream = null;

  }

  registerBtn.disabled = true;
  registerBtn.textContent = "Registering...";

  try {

    // Call secure Supabase database function

    const { data, error } = await supabaseClient.rpc(
      "register_student",
      {
        p_full_name: fullName,
        p_email: email,
        p_grade: grade,
        p_stream: stream,
        p_section: section
      }
    );

    if (error) {
      throw error;
    }

    // Check returned Registration ID

    if (
      !data ||
      !data[0] ||
      !data[0].registration_id
    ) {

      throw new Error(
        "Registration ID was not returned by the database."
      );

    }

    const registrationId = data[0].registration_id;

    // Display student information

    successStudentName.textContent = fullName;

    successGrade.textContent =
      "Grade " + grade;

    successStream.textContent =
      stream ? "Stream: " + stream : "Stream: Not applicable";

    successSection.textContent =
      "Section: " + section;

    successRegistrationId.textContent =
      registrationId;

    // Hide form and show success card

    registrationForm.classList.add("hidden");

    registrationMessage.classList.remove("hidden");

    registrationError.textContent = "";

    // Return page to success message

    registrationMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

  } catch (error) {

    console.error("Registration error:", error);

    if (
      error.code === "23505" ||
      error.message?.includes("students_email_key") ||
      error.message?.includes("duplicate key")
    ) {

      registrationError.textContent =
        "This email is already registered! Please use another email.";

    } else {

      registrationError.textContent =
        error.message || "Registration failed. Please try again.";

    }

  } finally {

    registerBtn.disabled = false;
    registerBtn.textContent = "Register Student";

  }

});

// ============================================
// 6. REGISTER ANOTHER STUDENT
// ============================================

registerAnotherBtn.addEventListener("click", () => {

  registrationForm.reset();

  registrationForm.classList.remove("hidden");

  registrationMessage.classList.add("hidden");

  registrationError.textContent = "";

  streamContainer.style.display = "none";

  registrationForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

});

// ============================================
// 7. ADMIN LOGIN
// ============================================

loginForm.addEventListener("submit", async event => {

  event.preventDefault();

  loginMessage.textContent = "Logging in...";

  try {

    const { error } =
      await supabaseClient.auth.signInWithPassword({

        email: adminEmail.value.trim(),
        password: adminPassword.value

      });

    if (error) {
      throw error;
    }

    loginMessage.textContent = "";

    await showDashboard();

  } catch (error) {

    console.error("Login error:", error);

    loginMessage.textContent =
      "Login failed. Check your email and password.";

  }

});

// ============================================
// 8. SHOW DASHBOARD
// ============================================

async function showDashboard() {

  adminLoginSection.classList.add("hidden");

  dashboardSection.classList.remove("hidden");

  await loadStudents();

}

// ============================================
// 9. LOGOUT
// ============================================

logoutBtn.addEventListener("click", async () => {

  const { error } = await supabaseClient.auth.signOut();

  if (error) {

    alert("Logout failed: " + error.message);
    return;

  }

  dashboardSection.classList.add("hidden");

  adminLoginSection.classList.remove("hidden");

  loginForm.reset();

});

// ============================================
// 10. CHECK ADMIN SESSION
// ============================================

async function checkAdminSession() {

  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {

    console.error(error);
    return;

  }

  if (data.session) {

    await showDashboard();

  }

}

checkAdminSession();

// ============================================
// 11. LOAD STUDENTS
// ============================================

async function loadStudents() {

  studentList.textContent = "Loading students...";

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .select("*")
      .order("full_name", { ascending: true });

    if (error) {
      throw error;
    }

    allStudents = data || [];

    updateStatistics();

    displayStudents();

  } catch (error) {

    console.error("Load students error:", error);

    studentList.textContent =
      "Unable to load students. Please refresh.";

  }

}

// ============================================
// 12. DASHBOARD STATISTICS
// ============================================

function updateStatistics() {

  getElement("totalStudents").textContent =
    allStudents.length;

  for (let grade = 9; grade <= 12; grade++) {

    const count = allStudents.filter(
      student => Number(student.grade) === grade
    ).length;

    getElement("grade" + grade + "Count").textContent =
      count;

  }

  getElement("socialCount").textContent =
    allStudents.filter(
      student => student.stream === "Social"
    ).length;

  getElement("naturalCount").textContent =
    allStudents.filter(
      student => student.stream === "Natural"
    ).length;

}

// ============================================
// 13. CLASS GROUP NAME
// ============================================

function getClassName(student) {

  let name = "Grade " + student.grade;

  if (student.stream) {
    name += " - " + student.stream;
  }

  name += " - Section " + student.section;

  return name;

}

// ============================================
// 14. DISPLAY STUDENTS
// ============================================

function displayStudents() {

  studentList.replaceChildren();

  const search = searchInput.value.trim().toLowerCase();

  const selectedGrade = gradeFilter.value;
  const selectedStream = streamFilter.value;
  const selectedSection = sectionFilter.value;

  const filteredStudents = allStudents.filter(student => {

    const matchesSearch =
      (student.full_name || "").toLowerCase().includes(search) ||
      (student.email || "").toLowerCase().includes(search) ||
      (student.registration_id || "").toLowerCase().includes(search);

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

    studentList.textContent = "No students found.";
    return;

  }

  // Group students by class

  const groups = {};

  filteredStudents.forEach(student => {

    const groupName = getClassName(student);

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push(student);

  });

  // Sort classes alphabetically

  Object.keys(groups).sort().forEach(groupName => {

    const students = groups[groupName];

    // Alphabetical ordering within each class

    students.sort((a, b) =>
      (a.full_name || "").localeCompare(
        b.full_name || "",
        undefined,
        { sensitivity: "base" }
      )
    );

    const groupContainer = document.createElement("div");

    groupContainer.className = "class-group";

    const heading = document.createElement("h3");

    heading.textContent =
      groupName + " (" + students.length + " students)";

    groupContainer.appendChild(heading);

    const table = document.createElement("table");

    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");

    ["No.", "Registration ID", "Full Name", "Email", "Actions"]
      .forEach(title => {

        const th = document.createElement("th");

        th.textContent = title;

        headerRow.appendChild(th);

      });

    thead.appendChild(headerRow);

    const tbody = document.createElement("tbody");

    students.forEach((student, index) => {

      const row = document.createElement("tr");

      const values = [
        index + 1,
        student.registration_id || "Not assigned",
        student.full_name || "",
        student.email || ""
      ];

      values.forEach(value => {

        const td = document.createElement("td");

        td.textContent = value;

        row.appendChild(td);

      });

      const actionCell = document.createElement("td");

      const editButton = document.createElement("button");

      editButton.type = "button";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", () => {
        editStudent(student);
      });

      const deleteButton = document.createElement("button");

      deleteButton.type = "button";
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

    groupContainer.appendChild(table);

    studentList.appendChild(groupContainer);

  });

}

// ============================================
// 15. SEARCH AND FILTER
// ============================================

searchInput.addEventListener("input", displayStudents);

gradeFilter.addEventListener("change", displayStudents);

streamFilter.addEventListener("change", displayStudents);

sectionFilter.addEventListener("change", displayStudents);

// ============================================
// 16. REFRESH STUDENTS
// ============================================

refreshBtn.addEventListener("click", loadStudents);

// ============================================
// 17. SHOW ALL STUDENTS
// ============================================

getElement("totalStudentsCard").addEventListener("click", () => {

  searchInput.value = "";
  gradeFilter.value = "";
  streamFilter.value = "";
  sectionFilter.value = "";

  listHeading.textContent = "All Students - Alphabetical Order";

  displayStudents();

});

// ============================================
// 18. EDIT STUDENT
// ============================================

async function editStudent(student) {

  const newName = prompt(
    "Enter student's full name:",
    student.full_name
  );

  if (newName === null) return;

  const newEmail = prompt(
    "Enter student's email:",
    student.email
  );

  if (newEmail === null) return;

  const cleanName = newName.trim();
  const cleanEmail = newEmail.trim().toLowerCase();

  if (
    cleanName.length < 3 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {

    alert("Please enter valid student information.");
    return;

  }

  try {

    const { error } = await supabaseClient
      .from("students")
      .update({
        full_name: cleanName,
        email: cleanEmail
      })
      .eq("id", student.id);

    if (error) {
      throw error;
    }

    alert("Student updated successfully!");

    await loadStudents();

  } catch (error) {

    console.error("Update error:", error);

    if (error.code === "23505") {

      alert("This email is already registered.");

    } else {

      alert("Update failed: " + error.message);

    }

  }

}

// ============================================
// 19. DELETE STUDENT
// ============================================

async function deleteStudent(student) {

  const confirmation = confirm(
    "Are you sure you want to delete " +
    student.full_name + "?"
  );

  if (!confirmation) return;

  try {

    const { error } = await supabaseClient
      .from("students")
      .delete()
      .eq("id", student.id);

    if (error) {
      throw error;
    }

    alert("Student deleted successfully!");

    await loadStudents();

  } catch (error) {

    console.error("Delete error:", error);

    alert("Unable to delete student: " + error.message);

  }

}
