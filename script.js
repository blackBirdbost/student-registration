
/* =========================================
   1. SUPABASE CONNECTION
========================================= */

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


/* =========================================
   2. HTML ELEMENTS
========================================= */

const registrationForm = document.getElementById("registrationForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const gradeSelect = document.getElementById("grade");
const streamSelect = document.getElementById("stream");
const streamContainer = document.getElementById("streamContainer");
const sectionSelect = document.getElementById("section");

const registrationMessage = document.getElementById("registrationMessage");
const registrationError = document.getElementById("registrationError");
const registerBtn = document.getElementById("registerBtn");

const successStudentName = document.getElementById("successStudentName");
const successGrade = document.getElementById("successGrade");
const successStream = document.getElementById("successStream");
const successSection = document.getElementById("successSection");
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
const sectionFilter = document.getElementById("sectionFilter");

const totalStudentsCard = document.getElementById("totalStudentsCard");
const refreshBtn = document.getElementById("refreshBtn");


/* =========================================
   3. GLOBAL VARIABLES
========================================= */

let students = [];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");


/* =========================================
   4. SECTION DROPDOWNS
========================================= */

function fillSectionDropdown(selectElement, firstOption) {

  selectElement.innerHTML = "";

  const defaultOption = document.createElement("option");

  defaultOption.value = "";
  defaultOption.textContent = firstOption;

  selectElement.appendChild(defaultOption);

  alphabet.forEach(letter => {

    const option = document.createElement("option");

    option.value = letter;
    option.textContent = "Section " + letter;

    selectElement.appendChild(option);

  });

}

fillSectionDropdown(sectionSelect, "Choose your section");

fillSectionDropdown(sectionFilter, "All Sections");


/* =========================================
   5. GRADE AND STREAM SELECTION
========================================= */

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


/* =========================================
   6. INPUT VALIDATION
========================================= */

function validateRegistration() {

  const fullName = fullNameInput.value.trim();

  const email = emailInput.value.trim();

  const grade = Number(gradeSelect.value);

  const section = sectionSelect.value;

  const stream = streamSelect.value;


  if (fullName.length < 3) {

    return "Full name must contain at least 3 characters.";

  }


  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    return "Please enter a valid email address.";

  }


  if (![9, 10, 11, 12].includes(grade)) {

    return "Please select a valid grade.";

  }


  if (grade >= 11 && !["Social", "Natural"].includes(stream)) {

    return "Please select Social or Natural stream.";

  }


  if (!alphabet.includes(section)) {

    return "Please select a section from A to Z.";

  }


  return null;

}


/* =========================================
   7. STUDENT REGISTRATION
========================================= */

registrationForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  registrationError.textContent = "";


  // Validate all registration information

  const validationError = validateRegistration();

  if (validationError) {

    registrationError.textContent = validationError;

    return;

  }


  const fullName = fullNameInput.value.trim();

  const email = emailInput.value.trim();

  const grade = Number(gradeSelect.value);

  const section = sectionSelect.value;

  const stream = grade >= 11
    ? streamSelect.value
    : null;


  registerBtn.disabled = true;

  registerBtn.textContent = "Registering...";


  try {

    /*
      No .select() here.

      Anonymous users have INSERT permission,
      but do not have SELECT permission.
    */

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


    // Display success information

    successStudentName.textContent = fullName;

    successGrade.textContent =
      "Successfully registered for Grade " + grade;

    successStream.textContent =
      stream ? stream + " Stream" : "";

    successSection.textContent =
      "Section " + section;


    registrationForm.classList.add("hidden");

    registrationMessage.classList.remove("hidden");


    registrationMessage.scrollIntoView({

      behavior: "smooth",

      block: "center"

    });


  } catch (error) {

    console.error("Registration error:", error);


    // Duplicate email error from Supabase

    if (error.code === "23505") {

      registrationError.textContent =
        "This email is already registered! Please use another email.";

    }

    // Other database errors

    else {

      registrationError.textContent =
        "Registration failed. Please try again.";

    }


  } finally {

    registerBtn.disabled = false;

    registerBtn.textContent = "Register Now";

  }

});


/* =========================================
   8. REGISTER ANOTHER STUDENT
========================================= */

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


/* =========================================
   9. ADMIN LOGIN
========================================= */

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

    console.error("Login error:", error);

    loginMessage.textContent =
      "Login failed. Check your email and password.";

  }

});


/* =========================================
   10. SHOW ADMIN DASHBOARD
========================================= */

async function showDashboard() {

  adminLoginSection.classList.add("hidden");

  dashboardSection.classList.remove("hidden");

  await loadStudents();

}


/* =========================================
   11. ADMIN LOGOUT
========================================= */

logoutBtn.addEventListener("click", async () => {

  const { error } = await supabaseClient.auth.signOut();

  if (error) {

    alert("Logout failed: " + error.message);

    return;

  }


  dashboardSection.classList.add("hidden");

  adminLoginSection.classList.remove("hidden");

  studentList.innerHTML = "";

  students = [];

});


/* =========================================
   12. CHECK ADMIN SESSION
========================================= */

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


/* =========================================
   13. LOAD STUDENTS
========================================= */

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


/* =========================================
   14. UPDATE STATISTICS
========================================= */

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


/* =========================================
   15. CLASS GROUP NAME
========================================= */

function getClassGroup(student) {

  const grade = Number(student.grade);

  const stream = student.stream || "";

  const section = student.section || "Unassigned";


  let title = "Grade " + grade;


  if (grade === 11 || grade === 12) {

    title += " - " + stream;

  }


  title += " - Section " + section;

  return title;

}


/* =========================================
   16. DISPLAY STUDENTS
========================================= */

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


  // Section filter

  if (sectionFilter.value) {

    filteredStudents = filteredStudents.filter(student =>

      student.section === sectionFilter.value

    );

  }


  // Group students

  const groups = {};


  filteredStudents.forEach(student => {

    const key = getClassGroup(student);


    if (!groups[key]) {

      groups[key] = [];

    }


    groups[key].push(student);

  });


  const groupKeys = Object.keys(groups).sort((a, b) => {

    return a.localeCompare(b, undefined, {

      numeric: true,

      sensitivity: "base"

    });

  });


  if (groupKeys.length === 0) {

    studentList.innerHTML =
      '<p class="empty-message">No students found.</p>';

    return;

  }


  // Display every class

  groupKeys.forEach(groupName => {

    const classStudents = groups[groupName];


    // Alphabetical order

    classStudents.sort((a, b) => {

      return (a.full_name || "").localeCompare(

        b.full_name || "",

        undefined,

        { sensitivity: "base" }

      );

    });


    const group = document.createElement("div");

    group.className = "class-group";


    // Class heading

    const heading = document.createElement("div");

    heading.className = "class-heading";


    const title = document.createElement("h3");

    title.textContent = groupName;


    const count = document.createElement("p");

    count.textContent =
      classStudents.length + " Registered Student(s)";


    heading.appendChild(title);

    heading.appendChild(count);


    // Table

    const wrapper = document.createElement("div");

    wrapper.className = "class-table-wrapper";


    const table = document.createElement("table");

    table.className = "class-table";


    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");


    ["No.", "Student Name", "Email", "Actions"].forEach(value => {

      const th = document.createElement("th");

      th.textContent = value;

      headerRow.appendChild(th);

    });


    thead.appendChild(headerRow);


    const tbody = document.createElement("tbody");


    // Automatic numbering within each class

    classStudents.forEach((student, index) => {

      const row = document.createElement("tr");


      const numberCell = document.createElement("td");

      numberCell.className = "student-number";

      numberCell.textContent = index + 1;


      const nameCell = document.createElement("td");

      nameCell.textContent = student.full_name;


      const emailCell = document.createElement("td");

      emailCell.textContent = student.email;


      const actionCell = document.createElement("td");

      const actions = document.createElement("div");

      actions.className = "student-actions";


      // Edit button

      const editButton = document.createElement("button");

      editButton.textContent = "Edit";

      editButton.className = "edit-btn";

      editButton.addEventListener("click", () => {

        editStudent(student);

      });


      // Delete button

      const deleteButton = document.createElement("button");

      deleteButton.textContent = "Delete";

      deleteButton.className = "delete-btn";

      deleteButton.addEventListener("click", () => {

        deleteStudent(student);

      });


      actions.appendChild(editButton);

      actions.appendChild(deleteButton);

      actionCell.appendChild(actions);


      row.appendChild(numberCell);

      row.appendChild(nameCell);

      row.appendChild(emailCell);

      row.appendChild(actionCell);


      tbody.appendChild(row);

    });


    table.appendChild(thead);

    table.appendChild(tbody);


    wrapper.appendChild(table);


    group.appendChild(heading);

    group.appendChild(wrapper);


    studentList.appendChild(group);

  });

}


/* =========================================
   17. TOTAL STUDENTS CARD
========================================= */

totalStudentsCard.addEventListener("click", () => {

  searchInput.value = "";

  gradeFilter.value = "";

  streamFilter.value = "";

  sectionFilter.value = "";


  document.getElementById("listHeading").textContent =
    "All Students - Alphabetical Class Lists";


  displayStudents();


  document.querySelector(".student-management")
    .scrollIntoView({

      behavior: "smooth",

      block: "start"

    });

});


/* =========================================
   18. SEARCH AND FILTER
========================================= */

searchInput.addEventListener("input", displayStudents);

gradeFilter.addEventListener("change", displayStudents);

streamFilter.addEventListener("change", displayStudents);

sectionFilter.addEventListener("change", displayStudents);


/* =========================================
   19. REFRESH STUDENTS
========================================= */

refreshBtn.addEventListener("click", async () => {

  refreshBtn.disabled = true;

  refreshBtn.textContent = "Refreshing...";


  await loadStudents();


  refreshBtn.disabled = false;

  refreshBtn.textContent = "Refresh";

});


/* =========================================
   20. EDIT STUDENT
========================================= */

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

    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim()) ||

    ![9, 10, 11, 12].includes(newGrade)

  ) {

    alert("Please enter valid student information.");

    return;

  }


  // Stream

  let newStream = null;


  if (newGrade === 11 || newGrade === 12) {

    const streamInput = prompt(

      "Enter stream: Social or Natural",

      student.stream || "Social"

    );


    if (streamInput === null) return;


    const normalizedStream = streamInput.trim().toLowerCase();


    if (

      normalizedStream !== "social" &&

      normalizedStream !== "natural"

    ) {

      alert("Stream must be Social or Natural.");

      return;

    }


    newStream = normalizedStream === "social"

      ? "Social"

      : "Natural";

  }


  // Section

  const newSection = prompt(

    "Enter section (A-Z):",

    student.section || "A"

  );


  if (newSection === null) return;


  const normalizedSection = newSection.trim().toUpperCase();


  if (!alphabet.includes(normalizedSection)) {

    alert("Section must be a letter from A to Z.");

    return;

  }


  // Update database

  const { error } = await supabaseClient

    .from("students")

    .update({

      full_name: newName.trim(),

      email: newEmail.trim(),

      grade: newGrade,

      stream: newStream,

      section: normalizedSection

    })

    .eq("id", student.id);


  if (error) {

    alert("Update failed: " + error.message);

    return;

  }


  alert("Student updated successfully!");

  await loadStudents();

}


/* =========================================
   21. DELETE STUDENT
========================================= */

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
