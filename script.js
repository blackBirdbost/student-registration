
/* =====================================
   1. SUPABASE CONNECTION
===================================== */

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


/* =====================================
   2. HTML ELEMENTS
===================================== */

const registrationForm = document.getElementById("registrationForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const gradeSelect = document.getElementById("grade");
const streamSelect = document.getElementById("stream");
const streamContainer = document.getElementById("streamContainer");

const registrationMessage = document.getElementById("registrationMessage");
const registrationError = document.getElementById("registrationError");
const registerBtn = document.getElementById("registerBtn");

const successStudentName = document.getElementById("successStudentName");
const successGrade = document.getElementById("successGrade");
const successStream = document.getElementById("successStream");
const registerAnotherBtn = document.getElementById("registerAnotherBtn");

const loginForm = document.getElementById("loginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");

const adminLoginSection = document.getElementById("adminLoginSection");
const dashboardSection = document.getElementById("dashboardSection");
const logoutBtn = document.getElementById("logoutBtn");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const gradeFilter = document.getElementById("gradeFilter");
const streamFilter = document.getElementById("streamFilter");

const totalStudentsCard = document.getElementById("totalStudentsCard");
const refreshBtn = document.getElementById("refreshBtn");


/* =====================================
   3. GLOBAL VARIABLES
===================================== */

let students = [];


/* =====================================
   4. GRADE AND STREAM SELECTION
===================================== */

gradeSelect.addEventListener("change", () => {

  const grade = Number(gradeSelect.value);

  if (grade === 11 || grade === 12) {

    streamContainer.classList.remove("hidden");
    streamSelect.required = true;

  } else {

    streamContainer.classList.add("hidden");
    streamSelect.required = false;
    streamSelect.value = "";

  }

});


/* =====================================
   5. STUDENT REGISTRATION
===================================== */

registrationForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  registrationError.textContent = "";

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const grade = Number(gradeSelect.value);

  const stream = grade >= 11
    ? streamSelect.value
    : null;


  // Validate information

  if (!fullName || !email || !grade) {

    registrationError.textContent =
      "Please complete all required fields.";

    return;

  }

  if (![9, 10, 11, 12].includes(grade)) {

    registrationError.textContent =
      "Please select a valid grade.";

    return;

  }

  if (grade >= 11 && !stream) {

    registrationError.textContent =
      "Please select your stream.";

    return;

  }


  registerBtn.disabled = true;
  registerBtn.textContent = "Registering...";


  try {

    // IMPORTANT:
    // No .select() here.
    // Anonymous users only have INSERT permission.

    const { error } = await supabaseClient
      .from("students")
      .insert([
        {
          full_name: fullName,
          email: email,
          grade: grade,
          stream: stream
        }
      ]);

    if (error) {
      throw error;
    }


    // Display success information

    successStudentName.textContent = fullName;

    successGrade.textContent =
      "Successfully registered for Grade " + grade;

    successStream.textContent =
      stream ? stream + " Stream" : "";


    // Hide form and show success card

    registrationForm.classList.add("hidden");

    registrationMessage.classList.remove("hidden");

    registrationMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });


  } catch (error) {

    console.error("Registration error:", error);

    registrationError.textContent =
      error.message || "Registration failed. Please try again.";

  } finally {

    registerBtn.disabled = false;
    registerBtn.textContent = "Register Now";

  }

});


/* =====================================
   6. REGISTER ANOTHER STUDENT
===================================== */

registerAnotherBtn.addEventListener("click", () => {

  registrationForm.reset();

  registrationForm.classList.remove("hidden");

  registrationMessage.classList.add("hidden");

  streamContainer.classList.add("hidden");

  streamSelect.required = false;

  registrationError.textContent = "";

  registrationForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

});


/* =====================================
   7. ADMIN LOGIN
===================================== */

loginForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  loginMessage.textContent = "Logging in...";

  const email = adminEmail.value.trim();
  const password = adminPassword.value;

  try {

    const { error } = await supabaseClient.auth
      .signInWithPassword({
        email: email,
        password: password
      });

    if (error) {
      throw error;
    }

    loginMessage.textContent = "";

    loginForm.reset();

    await showDashboard();

  } catch (error) {

    loginMessage.textContent =
      error.message || "Login failed.";

  }

});


/* =====================================
   8. SHOW ADMIN DASHBOARD
===================================== */

async function showDashboard() {

  adminLoginSection.classList.add("hidden");

  dashboardSection.classList.remove("hidden");

  await loadStudents();

}


/* =====================================
   9. ADMIN LOGOUT
===================================== */

logoutBtn.addEventListener("click", async () => {

  const { error } = await supabaseClient.auth.signOut();

  if (error) {

    alert(error.message);

    return;

  }

  dashboardSection.classList.add("hidden");

  adminLoginSection.classList.remove("hidden");

  studentList.innerHTML = "";

  students = [];

});


/* =====================================
   10. CHECK ADMIN SESSION
===================================== */

async function checkSession() {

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

checkSession();


/* =====================================
   11. LOAD STUDENTS
===================================== */

async function loadStudents() {

  studentList.innerHTML =
    '<p class="empty-message">Loading students...</p>';

  try {

    const { data, error } = await supabaseClient
      .from("students")
      .select("*")
      .order("full_name", { ascending: true });

    if (error) {
      throw error;
    }

    students = data || [];

    updateStatistics();

    displayStudents();

  } catch (error) {

    console.error("Loading error:", error);

    studentList.textContent =
      "Could not load students: " + error.message;

  }

}


/* =====================================
   12. UPDATE STATISTICS
===================================== */

function updateStatistics() {

  document.getElementById("totalStudents").textContent =
    students.length;

  document.getElementById("grade9Count").textContent =
    students.filter(s => Number(s.grade) === 9).length;

  document.getElementById("grade10Count").textContent =
    students.filter(s => Number(s.grade) === 10).length;

  document.getElementById("grade11Count").textContent =
    students.filter(s => Number(s.grade) === 11).length;

  document.getElementById("grade12Count").textContent =
    students.filter(s => Number(s.grade) === 12).length;

  document.getElementById("socialCount").textContent =
    students.filter(s => s.stream === "Social").length;

  document.getElementById("naturalCount").textContent =
    students.filter(s => s.stream === "Natural").length;

}


/* =====================================
   13. DISPLAY STUDENTS
===================================== */

function displayStudents() {

  studentList.innerHTML = "";

  let filteredStudents = [...students];

  // Search

  const search = searchInput.value.trim().toLowerCase();

  if (search) {

    filteredStudents = filteredStudents.filter(student =>

      (student.full_name || "").toLowerCase().includes(search) ||

      (student.email || "").toLowerCase().includes(search)

    );

  }


  // Grade filter

  if (gradeFilter.value) {

    filteredStudents = filteredStudents.filter(student =>

      String(student.grade) === gradeFilter.value

    );

  }


  // Stream filter

  if (streamFilter.value) {

    filteredStudents = filteredStudents.filter(student =>

      student.stream === streamFilter.value

    );

  }


  // Alphabetical order

  filteredStudents.sort((a, b) =>

    (a.full_name || "").localeCompare(b.full_name || "")

  );


  if (filteredStudents.length === 0) {

    studentList.innerHTML =
      '<p class="empty-message">No students found.</p>';

    return;

  }


  // Create student cards

  filteredStudents.forEach((student, index) => {

    const item = document.createElement("div");

    item.className = "student-item";

    const name = document.createElement("h3");

    name.textContent =
      (index + 1) + ". " + student.full_name;

    const email = document.createElement("p");

    email.textContent = "Email: " + student.email;

    const grade = document.createElement("p");

    grade.textContent = "Grade: " + student.grade;

    const stream = document.createElement("p");

    stream.textContent =
      "Stream: " + (student.stream || "Not applicable");


    // Action buttons

    const actions = document.createElement("div");

    actions.className = "student-actions";


    const editButton = document.createElement("button");

    editButton.textContent = "Edit";

    editButton.className = "edit-btn";

    editButton.addEventListener("click", () => {

      editStudent(student);

    });


    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", () => {

      deleteStudent(student);

    });


    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    item.appendChild(name);

    item.appendChild(email);

    item.appendChild(grade);

    item.appendChild(stream);

    item.appendChild(actions);

    studentList.appendChild(item);

  });

}


/* =====================================
   14. TOTAL STUDENTS: A-Z
===================================== */

totalStudentsCard.addEventListener("click", () => {

  searchInput.value = "";

  gradeFilter.value = "";

  streamFilter.value = "";

  document.getElementById("listHeading").textContent =
    "All Students (A–Z)";

  displayStudents();

  document.querySelector(".student-management")
    .scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

});


/* =====================================
   15. SEARCH AND FILTER
===================================== */

searchInput.addEventListener("input", displayStudents);

gradeFilter.addEventListener("change", displayStudents);

streamFilter.addEventListener("change", displayStudents);


/* =====================================
   16. REFRESH
===================================== */

refreshBtn.addEventListener("click", async () => {

  await loadStudents();

});


/* =====================================
   17. EDIT STUDENT
===================================== */

async function editStudent(student) {

  const newName = prompt(
    "Enter new student name:",
    student.full_name
  );

  if (newName === null) return;


  const newEmail = prompt(
    "Enter new email:",
    student.email
  );

  if (newEmail === null) return;


  const newGradeInput = prompt(
    "Enter grade (9, 10, 11 or 12):",
    String(student.grade)
  );

  if (newGradeInput === null) return;


  const newGrade = Number(newGradeInput);

  if (
    !newName.trim() ||
    !newEmail.trim() ||
    ![9, 10, 11, 12].includes(newGrade)
  ) {

    alert("Please enter valid student information.");

    return;

  }


  let newStream = null;

  if (newGrade === 11 || newGrade === 12) {

    const streamInput = prompt(
      "Enter stream: Social or Natural",
      student.stream || "Social"
    );

    if (streamInput === null) return;

    const normalizedStream =
      streamInput.trim().toLowerCase();

    if (
      normalizedStream !== "social" &&
      normalizedStream !== "natural"
    ) {

      alert("Stream must be Social or Natural.");

      return;

    }

    newStream =
      normalizedStream === "social"
        ? "Social"
        : "Natural";

  }


  const { error } = await supabaseClient
    .from("students")
    .update({
      full_name: newName.trim(),
      email: newEmail.trim(),
      grade: newGrade,
      stream: newStream
    })
    .eq("id", student.id);


  if (error) {

    alert("Update failed: " + error.message);

    return;

  }

  alert("Student updated successfully!");

  await loadStudents();

}


/* =====================================
   18. DELETE STUDENT
===================================== */

async function deleteStudent(student) {

  const confirmed = confirm(
    "Are you sure you want to delete " +
    student.full_name + "?"
  );

  if (!confirmed) return;


  const { error } = await supabaseClient
    .from("students")
    .delete()
    .eq("id", student.id);


  if (error) {

    alert("Delete failed: " + error.message);

    return;

  }

  alert("Student deleted successfully!");

  await loadStudents();

}
