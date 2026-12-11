// =====================================
// 1. SUPABASE CONNECTION
// =====================================

const SUPABASE_URL = "https://jlmrsnbpavxgugjzjrde.supabase.co";

// Paste your existing Supabase publishable key here.
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

const registrationForm = document.getElementById("registrationForm");
const registrationMessage = document.getElementById("registrationMessage");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const adminLoginSection = document.getElementById("adminLoginSection");
const dashboardSection = document.getElementById("dashboardSection");

const totalStudents = document.getElementById("totalStudents");
const totalStudentsCard = document.getElementById("totalStudentsCard");

const searchInput = document.getElementById("searchInput");
const departmentFilter = document.getElementById("departmentFilter");

const studentList = document.getElementById("studentList");
const listHeading = document.getElementById("listHeading");

const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");

let students = [];
let alphabeticalOrder = false;


// =====================================
// 3. STUDENT REGISTRATION
// =====================================

registrationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    registrationMessage.textContent = "Registering...";
    registrationMessage.style.color = "#555";

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const department = document.getElementById("department").value;

    if (!fullName || !email || !department) {
        registrationMessage.textContent = "Please complete all fields.";
        registrationMessage.style.color = "red";
        return;
    }

    const { error } = await supabaseClient
        .from("students")
        .insert([
            {
                full_name: fullName,
                email: email,
                department: department
            }
        ]);

    if (error) {

        console.error(error);

        registrationMessage.textContent =
            "Registration failed: " + error.message;

        registrationMessage.style.color = "red";

        return;
    }

    registrationMessage.textContent =
        "Registration successful!";

    registrationMessage.style.color = "green";

    registrationForm.reset();

    if (!dashboardSection.classList.contains("hidden")) {
        await loadStudents();
    }

});


// =====================================
// 4. ADMIN LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    loginMessage.textContent = "Logging in...";

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {

        console.error(error);

        loginMessage.textContent =
            "Login failed: " + error.message;

        loginMessage.style.color = "red";

        return;
    }

    loginMessage.textContent = "";

    loginForm.reset();

    await checkSession();

});


// =====================================
// 5. CHECK ADMIN SESSION
// =====================================

async function checkSession() {

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    if (data.session) {

        adminLoginSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");

        await loadStudents();

    } else {

        dashboardSection.classList.add("hidden");
        adminLoginSection.classList.remove("hidden");

    }

}


// =====================================
// 6. LOAD STUDENTS FROM SUPABASE
// =====================================

async function loadStudents() {

    studentList.innerHTML = "<p>Loading students...</p>";

    const { data, error } = await supabaseClient
        .from("students")
        .select("*");

    if (error) {

        console.error(error);

        studentList.innerHTML =
            '<p class="empty-message">Could not load students: ' +
            escapeHTML(error.message) + '</p>';

        return;
    }

    students = data || [];

    totalStudents.textContent = students.length;

    displayStudents();

}


// =====================================
// 7. DISPLAY STUDENTS
// =====================================

function displayStudents() {

    let filteredStudents = [...students];

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedDepartment = departmentFilter.value;

    // Search students
    if (searchText) {

        filteredStudents = filteredStudents.filter(student => {

            return (
                (student.full_name || "").toLowerCase().includes(searchText) ||
                (student.email || "").toLowerCase().includes(searchText) ||
                (student.department || "").toLowerCase().includes(searchText) ||
                String(student.id).toLowerCase().includes(searchText)
            );

        });

    }

    // Filter by department
    if (selectedDepartment) {

        filteredStudents = filteredStudents.filter(student =>
            student.department === selectedDepartment
        );

    }

    // Alphabetical sorting
    if (alphabeticalOrder) {

        filteredStudents.sort((a, b) =>
            (a.full_name || "").localeCompare(
                b.full_name || "",
                undefined,
                { sensitivity: "base" }
            )
        );

    }

    // Update heading
    listHeading.textContent = alphabeticalOrder
        ? "All Students — Alphabetical Order (A–Z)"
        : "Student List";

    // No students
    if (filteredStudents.length === 0) {

        studentList.innerHTML =
            '<p class="empty-message">No students found.</p>';

        return;
    }

    // Display student cards
    studentList.innerHTML = filteredStudents.map(student => {

        const registeredDate = student.created_at
            ? new Date(student.created_at).toLocaleDateString()
            : "Not available";

        return `

            <div class="student-card">

                <h3>${escapeHTML(student.full_name || "No name")}</h3>

                <p><strong>Student ID:</strong>
                    ${escapeHTML(student.id)}
                </p>

                <p><strong>Email:</strong>
                    ${escapeHTML(student.email || "Not available")}
                </p>

                <p><strong>Department:</strong>
                    ${escapeHTML(student.department || "Not available")}
                </p>

                <p><strong>Registration Date:</strong>
                    ${escapeHTML(registeredDate)}
                </p>

                <div class="student-actions">

                    <button
                        class="edit-btn"
                        onclick="editStudent('${escapeHTML(student.id)}')">
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteStudent('${escapeHTML(student.id)}')">
                        Delete
                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// =====================================
// 8. ESCAPE DISPLAYED DATABASE TEXT
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];

    });

}


// =====================================
// 9. TOTAL STUDENTS CARD: SHOW A-Z
// =====================================

function showAllStudentsAlphabetically() {

    alphabeticalOrder = true;

    searchInput.value = "";
    departmentFilter.value = "";

    displayStudents();

    studentList.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

totalStudentsCard.addEventListener(
    "click",
    showAllStudentsAlphabetically
);

totalStudentsCard.addEventListener("keydown", function(event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        showAllStudentsAlphabetically();

    }

});


// =====================================
// 10. SEARCH STUDENTS
// =====================================

searchInput.addEventListener("input", function() {

    displayStudents();

});


// =====================================
// 11. FILTER BY DEPARTMENT
// =====================================

departmentFilter.addEventListener("change", function() {

    displayStudents();

});


// =====================================
// 12. EDIT STUDENT
// =====================================

async function editStudent(id) {

    const student = students.find(item =>
        String(item.id) === String(id)
    );

    if (!student) {
        alert("Student not found.");
        return;
    }

    const newName = prompt("Enter new full name:", student.full_name);

    if (newName === null) return;

    const newEmail = prompt("Enter new email:", student.email);

    if (newEmail === null) return;

    const newDepartment = prompt(
        "Enter department:\nSoftware Engineering\nComputer Science\nInformation Technology\nElectrical Engineering",
        student.department
    );

    if (newDepartment === null) return;

    const allowedDepartments = [
        "Software Engineering",
        "Computer Science",
        "Information Technology",
        "Electrical Engineering"
    ];

    if (
        !newName.trim() ||
        !newEmail.trim() ||
        !allowedDepartments.includes(newDepartment.trim())
    ) {

        alert("Please enter valid student information and department.");
        return;

    }

    const { error } = await supabaseClient
        .from("students")
        .update({
            full_name: newName.trim(),
            email: newEmail.trim(),
            department: newDepartment.trim()
        })
        .eq("id", id);

    if (error) {

        alert("Update failed: " + error.message);
        console.error(error);

        return;
    }

    alert("Student updated successfully!");

    await loadStudents();

}


// =====================================
// 13. DELETE STUDENT
// =====================================

async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("students")
        .delete()
        .eq("id", id);

    if (error) {

        alert("Delete failed: " + error.message);
        console.error(error);

        return;
    }

    alert("Student deleted successfully!");

    await loadStudents();

}


// =====================================
// 14. REFRESH STUDENTS
// =====================================

refreshBtn.addEventListener("click", async function() {

    await loadStudents();

});


// =====================================
// 15. ADMIN LOGOUT
// =====================================

logoutBtn.addEventListener("click", async function() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {

        alert("Logout failed: " + error.message);
        return;

    }

    students = [];

    studentList.innerHTML = "";

    totalStudents.textContent = "0";

    alphabeticalOrder = false;

    await checkSession();

});


// =====================================
// 16. START APPLICATION
// =====================================

checkSession();
