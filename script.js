
// ============================================
// DEDU SECONDARY SCHOOL
// STUDENT REGISTRATION SYSTEM
// ============================================

// 1. SUPABASE CONNECTION
const SUPABASE_URL = "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ============================================
// 2. HTML ELEMENTS
// ============================================

const registrationForm = document.getElementById("registrationForm");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const gradeInput = document.getElementById("grade");
const streamInput = document.getElementById("stream");
const sectionInput = document.getElementById("section");

const streamContainer = document.getElementById("streamContainer");

const registrationMessage =
  document.getElementById("registrationMessage");

const registrationError =
  document.getElementById("registrationError");

const registerBtn = document.getElementById("registerBtn");

const successStudentName =
  document.getElementById("successStudentName");

const successGrade = document.getElementById("successGrade");
const successStream = document.getElementById("successStream");
const successSection = document.getElementById("successSection");

const registerAnotherBtn =
  document.getElementById("registerAnotherBtn");

const loginForm = document.getElementById("loginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");

const adminLoginSection =
  document.getElementById("adminLoginSection");

const dashboardSection =
  document.getElementById("dashboardSection");

const logoutBtn = document.getElementById("logoutBtn");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");

const gradeFilter = document.getElementById("gradeFilter");
const streamFilter = document.getElementById("streamFilter");
const sectionFilter = document.getElementById("sectionFilter");

const totalStudentsCard =
  document.getElementById("totalStudentsCard");

const refreshBtn = document.getElementById("refreshBtn");
const listHeading = document.getElementById("listHeading");

// ============================================
// 3. GLOBAL VARIABLES
// ============================================

let allStudents = [];

let alphabeticalOrder = false;

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// ============================================
// 4. POPULATE SECTION OPTIONS
// ============================================

if (sectionInput) {
  sectionInput.innerHTML =
    '<option value="">Select Section</option>';

  alphabet.forEach(letter => {
    const option = document.createElement("option");
    option.value = letter;
    option.textContent = "Section " + letter;
    sectionInput.appendChild(option);
  });
}

// ============================================
// 5. GRADE AND STREAM SELECTION
// ============================================

if (gradeInput) {
  gradeInput.addEventListener("change", function () {

    const grade = Number(gradeInput.value);

    if (grade === 11 || grade === 12) {

      streamContainer.style.display = "block";
      streamInput.required = true;

    } else {

      streamContainer.style.display = "none";
      streamInput.required = false;
      streamInput.value = "";

    }

  });
}

// ============================================
// 6. STUDENT REGISTRATION
// ============================================

if (registrationForm) {

  registrationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    registrationError.textContent = "";
    registrationMessage.textContent = "";

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const grade = Number(gradeInput.value);
    const section = sectionInput.value;
    let stream = streamInput.value;

    // Validate name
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
        "Please select a section.";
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

      const { error } = await supabaseClient
        .from("students")
        .insert([
          {
            full_name: fullName,
            email: email,
            grade: grade,
            stream: stream,
            section: section
          }
        ]);

      if (error) {
        throw error;
      }

      // Display successful registration
      successStudentName.textContent = fullName;
      successGrade.textContent = "Grade " + grade;
      successSection.textContent = "Section " + section;

      if (grade === 11 || grade === 12) {

        successStream.textContent = stream;

      } else {

        successStream.textContent = "Not applicable";

      }

      registrationForm.style.display = "none";
      registrationMessage.style.display = "block";

      registrationMessage.textContent =
        "Registration completed successfully!";

    } catch (error) {

      console.error("Registration error:", error);

      // HANDLE DUPLICATE EMAIL
      if (
        error.code === "23505" ||
        error.message?.includes("students_email_key") ||
        error.message?.includes("students_email_unique_idx")
      ) {

        registrationError.textContent =
          "This email is already registered! Please use another email.";

      } else {

        registrationError.textContent =
          "Registration failed. Please try again. " +
          (error.message || "");

      }

    } finally {

      registerBtn.disabled = false;
      registerBtn.textContent = "Register";

    }

  });

}

// ============================================
// 7. REGISTER ANOTHER STUDENT
// ============================================

if (registerAnotherBtn) {

  registerAnotherBtn.addEventListener("click", function () {

    registrationForm.reset();

    registrationForm.style.display = "block";
    registrationMessage.style.display = "none";

    registrationError.textContent = "";

    streamContainer.style.display = "none";

  });

}

// ============================================
// 8. ADMIN LOGIN
// ============================================

if (loginForm) {

  loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    loginMessage.textContent = "Logging in...";

    try {

      const { error } = await supabaseClient.auth.signInWithPassword({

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

}

// ============================================
// 9. SHOW ADMIN DASHBOARD
// ============================================

async function showDashboard() {

  adminLoginSection.style.display = "none";
  dashboardSection.style.display = "block";

  await loadStudents();

}

// ============================================
// 10. LOGOUT
// ============================================

if (logoutBtn) {

  logoutBtn.addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      return;
    }

    dashboardSection.style.display = "none";
    adminLoginSection.style.display = "block";

  });

}

// ============================================
// 11. CHECK EXISTING ADMIN SESSION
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
// 12. LOAD STUDENTS FROM DATABASE
// ============================================

async function loadStudents() {

  studentList.innerHTML = "<p>Loading students...</p>";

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

    console.error("Loading students error:", error);

    studentList.innerHTML =
      "<p>Unable to load students. Please refresh.</p>";

  }

}

// ============================================
// 13. UPDATE DASHBOARD STATISTICS
// ============================================

function updateStatistics() {

  const total = allStudents.length;

  const totalElement = document.getElementById("totalStudents");

  if (totalElement) {
    totalElement.textContent = total;
  }

  for (let grade = 9; grade <= 12; grade++) {

    const count = allStudents.filter(
      student => Number(student.grade) === grade
    ).length;

    const element = document.getElementById("grade" + grade + "Count");

    if (element) {
      element.textContent = count;
    }

  }

  const socialCount = allStudents.filter(
    student => student.stream === "Social"
  ).length;

  const naturalCount = allStudents.filter(
    student => student.stream === "Natural"
  ).length;

  const socialElement = document.getElementById("socialCount");
  const naturalElement = document.getElementById("naturalCount");

  if (socialElement) {
    socialElement.textContent = socialCount;
  }

  if (naturalElement) {
    naturalElement.textContent = naturalCount;
  }

}

// ============================================
// 14. CLASS GROUP NAME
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
// 15. DISPLAY STUDENTS BY CLASS
// ============================================

function displayStudents() {

  studentList.innerHTML = "";

  const search = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const selectedGrade = gradeFilter
    ? gradeFilter.value
    : "";

  const selectedStream = streamFilter
    ? streamFilter.value
    : "";

  const selectedSection = sectionFilter
    ? sectionFilter.value
    : "";

  let filteredStudents = allStudents.filter(student => {

    const matchesSearch =
      (student.full_name || "").toLowerCase().includes(search) ||
      (student.email || "").toLowerCase().includes(search);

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

    studentList.innerHTML =
      "<p>No students found.</p>";

    return;

  }

  // Group students by grade, stream and section
  const groups = {};

  filteredStudents.forEach(student => {

    const groupName = getClassName(student);

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push(student);

  });

  const sortedGroups = Object.keys(groups).sort();

  sortedGroups.forEach(groupName => {

    const students = groups[groupName];

    // Alphabetical ordering inside each class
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

    table.innerHTML = `
      <thead>
        <tr>
          <th>No.</th>
          <th>Full Name</th>
          <th>Email</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    students.forEach((student, index) => {

      const row = document.createElement("tr");

      const numberCell = document.createElement("td");
      numberCell.textContent = index + 1;

      const nameCell = document.createElement("td");
      nameCell.textContent = student.full_name || "";

      const emailCell = document.createElement("td");
      emailCell.textContent = student.email || "";

      const actionCell = document.createElement("td");

      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.type = "button";
      editButton.addEventListener("click", () => editStudent(student));

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.type = "button";
      deleteButton.addEventListener("click", () => deleteStudent(student));

      actionCell.appendChild(editButton);
      actionCell.appendChild(deleteButton);

      row.appendChild(numberCell);
      row.appendChild(nameCell);
      row.appendChild(emailCell);
      row.appendChild(actionCell);

      tbody.appendChild(row);

    });

    groupContainer.appendChild(table);
    studentList.appendChild(groupContainer);

  });

}

// ============================================
// 16. TOTAL STUDENTS CARD
// ============================================

if (totalStudentsCard) {

  totalStudentsCard.addEventListener("click", function () {

    alphabeticalOrder = true;

    if (searchInput) searchInput.value = "";
    if (gradeFilter) gradeFilter.value = "";
    if (streamFilter) streamFilter.value = "";
    if (sectionFilter) sectionFilter.value = "";

    if (listHeading) {
      listHeading.textContent =
        "All Students - Alphabetical Order";
    }

    displayStudents();

  });

}

// ============================================
// 17. SEARCH AND FILTER
// ============================================

if (searchInput) {
  searchInput.addEventListener("input", displayStudents);
}

if (gradeFilter) {
  gradeFilter.addEventListener("change", displayStudents);
}

if (streamFilter) {
  streamFilter.addEventListener("change", displayStudents);
}

if (sectionFilter) {
  sectionFilter.addEventListener("change", displayStudents);
}

// ============================================
// 18. REFRESH STUDENTS
// ============================================

if (refreshBtn) {

  refreshBtn.addEventListener("click", async function () {

    await loadStudents();

  });

}

// ============================================
// 19. EDIT STUDENT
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
  const cleanEmail = newEmail.trim();

  if (cleanName.length < 3 || !cleanEmail) {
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

    alert("Student information updated successfully!");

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
// 20. DELETE STUDENT
// ============================================

async function deleteStudent(student) {

  const confirmation = confirm(
    "Are you sure you want to delete " +
    student.full_name +
    "?"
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
