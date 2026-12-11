
// ============================================
// 1. SUPABASE CONNECTION
// ============================================

const SUPABASE_URL =
    "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ============================================
// 2. HTML ELEMENTS
// ============================================

const registrationForm =
    document.getElementById("registrationForm");

const loginForm =
    document.getElementById("loginForm");

const registrationSection =
    document.getElementById("registrationSection");

const loginSection =
    document.getElementById("loginSection");

const dashboard =
    document.getElementById("dashboard");

const message =
    document.getElementById("message");

const loginMessage =
    document.getElementById("loginMessage");

const studentList =
    document.getElementById("studentList");

const searchInput =
    document.getElementById("searchInput");

const departmentFilter =
    document.getElementById("departmentFilter");

const logoutButton =
    document.getElementById("logoutButton");

const refreshButton =
    document.getElementById("refreshButton");

const registerButton =
    document.getElementById("registerButton");

const loginButton =
    document.getElementById("loginButton");

const totalStudents =
    document.getElementById("totalStudents");

const softwareCount =
    document.getElementById("softwareCount");

const computerCount =
    document.getElementById("computerCount");

const itCount =
    document.getElementById("itCount");

const electricalCount =
    document.getElementById("electricalCount");

const resultCount =
    document.getElementById("resultCount");

let students = [];

const departments = [
    "Software Engineering",
    "Computer Science",
    "Information Technology",
    "Electrical Engineering"
];

// ============================================
// 3. MESSAGE FUNCTION
// ============================================

function showMessage(element, text, type) {

    element.textContent = text;

    element.className = "message " + type;

}

// ============================================
// 4. STUDENT REGISTRATION
// ============================================

registrationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const full_name =
        document.getElementById("full_name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const department =
        document.getElementById("department").value;

    if (
        full_name.length < 2 ||
        full_name.length > 100 ||
        !email ||
        !departments.includes(department)
    ) {

        showMessage(
            message,
            "Please enter valid student information.",
            "error"
        );

        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    showMessage(
        message,
        "Submitting your registration...",
        ""
    );

    try {

        const { error } = await db
            .from("students")
            .insert({
                full_name,
                email,
                department
            });

        if (error) {

            showMessage(
                message,
                "Registration failed: " + error.message,
                "error"
            );

            return;
        }

        showMessage(
            message,
            "Registration successful! Your information has been saved.",
            "success"
        );

        registrationForm.reset();

        // Refresh dashboard if an admin is logged in.
        const { data } = await db.auth.getSession();

        if (data.session) {
            await loadStudents();
        }

    } catch (error) {

        showMessage(
            message,
            "Unexpected error: " + error.message,
            "error"
        );

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Register Student";

    }

});

// ============================================
// 5. ADMIN LOGIN
// ============================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email =
        document.getElementById("adminEmail").value.trim();

    const password =
        document.getElementById("adminPassword").value;

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    showMessage(
        loginMessage,
        "Checking your account...",
        ""
    );

    try {

        const { data, error } = await db.auth.signInWithPassword({
            email,
            password
        });

        if (error) {

            showMessage(
                loginMessage,
                "Login failed: " + error.message,
                "error"
            );

            return;
        }

        if (!data.session) {

            showMessage(
                loginMessage,
                "No active login session was created.",
                "error"
            );

            return;
        }

        loginForm.reset();

        showMessage(
            loginMessage,
            "",
            ""
        );

        await loadStudents();

    } catch (error) {

        showMessage(
            loginMessage,
            "Login error: " + error.message,
            "error"
        );

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login to Dashboard";

    }

});

// ============================================
// 6. LOAD STUDENT RECORDS
// ============================================

async function loadStudents() {

    studentList.replaceChildren();

    studentList.textContent = "Loading students...";

    try {

        const { data, error } = await db
            .from("students")
            .select("id, full_name, email, department, created_at")
            .order("id", { ascending: false });

        if (error) {

            studentList.textContent = "";

            alert(
                "Dashboard loading failed: " + error.message
            );

            return;
        }

        students = data || [];

        dashboard.hidden = false;
        loginSection.hidden = true;
        registrationSection.hidden = true;

        updateStatistics();

        displayStudents();

    } catch (error) {

        studentList.textContent = "";

        alert(
            "Unexpected dashboard error: " + error.message
        );

    }

}

// ============================================
// 7. UPDATE STATISTICS
// ============================================

function updateStatistics() {

    totalStudents.textContent = students.length;

    softwareCount.textContent =
        students.filter(s =>
            s.department === "Software Engineering"
        ).length;

    computerCount.textContent =
        students.filter(s =>
            s.department === "Computer Science"
        ).length;

    itCount.textContent =
        students.filter(s =>
            s.department === "Information Technology"
        ).length;

    electricalCount.textContent =
        students.filter(s =>
            s.department === "Electrical Engineering"
        ).length;

}

// ============================================
// 8. DISPLAY STUDENTS BY DEPARTMENT
// ============================================

function displayStudents() {

    studentList.replaceChildren();

    const keyword =
        searchInput.value.trim().toLowerCase();

    const selectedDepartment =
        departmentFilter.value;

    const filteredStudents = students.filter(function(student) {

        const matchesSearch =
            student.full_name.toLowerCase().includes(keyword) ||
            student.email.toLowerCase().includes(keyword) ||
            String(student.id).includes(keyword);

        const matchesDepartment =
            selectedDepartment === "all" ||
            student.department === selectedDepartment;

        return matchesSearch && matchesDepartment;

    });

    resultCount.textContent =
        "Showing " + filteredStudents.length +
        " of " + students.length + " students";

    if (filteredStudents.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        empty.textContent =
            "No students found. Try another search or department.";

        studentList.appendChild(empty);

        return;
    }

    const departmentsToShow =
        selectedDepartment === "all"
            ? departments
            : [selectedDepartment];

    departmentsToShow.forEach(function(department) {

        const departmentStudents = filteredStudents.filter(
            student => student.department === department
        );

        if (departmentStudents.length === 0) return;

        // Department container
        const group = document.createElement("section");

        group.className = "department-group";

        // Department heading
        const heading = document.createElement("div");

        heading.className = "department-heading";

        const title = document.createElement("h3");

        title.textContent = department;

        const badge = document.createElement("span");

        badge.className = "department-badge";

        badge.textContent =
            departmentStudents.length + " Students";

        heading.appendChild(title);
        heading.appendChild(badge);

        // Student cards container
        const grid = document.createElement("div");

        grid.className = "student-grid";

        departmentStudents.forEach(function(student) {

            grid.appendChild(createStudentCard(student));

        });

        group.appendChild(heading);
        group.appendChild(grid);

        studentList.appendChild(group);

    });

}

// ============================================
// 9. CREATE STUDENT CARD
// ============================================

function createStudentCard(student) {

    const card = document.createElement("article");

    card.className = "student-card";

    // Student top section
    const top = document.createElement("div");

    top.className = "student-top";

    const avatar = document.createElement("div");

    avatar.className = "student-avatar";

    avatar.textContent =
        student.full_name.trim().charAt(0).toUpperCase();

    const nameArea = document.createElement("div");

    const name = document.createElement("h4");

    name.className = "student-name";

    name.textContent = student.full_name;

    const id = document.createElement("p");

    id.className = "student-id";

    id.textContent = "Student ID: " + student.id;

    nameArea.appendChild(name);
    nameArea.appendChild(id);

    top.appendChild(avatar);
    top.appendChild(nameArea);

    // Student details
    const details = document.createElement("div");

    details.className = "student-details";

    const email = document.createElement("p");

    email.textContent = "Email: " + student.email;

    const department = document.createElement("p");

    department.textContent =
        "Department: " + student.department;

    const registered = document.createElement("p");

    registered.textContent =
        "Registered: " + formatDate(student.created_at);

    details.appendChild(email);
    details.appendChild(department);
    details.appendChild(registered);

    // Action buttons
    const actions = document.createElement("div");

    actions.className = "student-actions";

    const editButton = document.createElement("button");

    editButton.className = "edit-button";

    editButton.textContent = "Edit";

    editButton.addEventListener("click", function() {

        editStudent(student);

    });

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-button";

    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {

        deleteStudent(student.id);

    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    card.appendChild(top);
    card.appendChild(details);
    card.appendChild(actions);

    return card;

}

// ============================================
// 10. FORMAT REGISTRATION DATE
// ============================================

function formatDate(dateValue) {

    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });

}

// ============================================
// 11. SEARCH STUDENTS
// ============================================

searchInput.addEventListener("input", function() {

    displayStudents();

});

// ============================================
// 12. FILTER BY DEPARTMENT
// ============================================

departmentFilter.addEventListener("change", function() {

    displayStudents();

});

// ============================================
// 13. EDIT STUDENT
// ============================================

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

    const newDepartment = prompt(
        "Enter department exactly as shown:\n" +
        departments.join("\n"),
        student.department
    );

    if (newDepartment === null) return;

    const validEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim());

    if (
        newName.trim().length < 2 ||
        newName.trim().length > 100 ||
        !validEmail ||
        !departments.includes(newDepartment.trim())
    ) {

        alert(
            "Invalid information. Please check the name, email and department."
        );

        return;
    }

    const { error } = await db
        .from("students")
        .update({

            full_name: newName.trim(),
            email: newEmail.trim(),
            department: newDepartment.trim()

        })
        .eq("id", student.id);

    if (error) {

        alert("Update failed: " + error.message);

        return;
    }

    alert("Student information updated successfully!");

    await loadStudents();

}

// ============================================
// 14. DELETE STUDENT
// ============================================

async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student record?"
    );

    if (!confirmed) return;

    const { error } = await db
        .from("students")
        .delete()
        .eq("id", id);

    if (error) {

        alert("Delete failed: " + error.message);

        return;
    }

    alert("Student deleted successfully!");

    await loadStudents();

}

// ============================================
// 15. REFRESH DASHBOARD
// ============================================

refreshButton.addEventListener("click", async function() {

    refreshButton.disabled = true;
    refreshButton.textContent = "Loading...";

    await loadStudents();

    refreshButton.disabled = false;
    refreshButton.textContent = "↻ Refresh";

});

// ============================================
// 16. ADMIN LOGOUT
// ============================================

logoutButton.addEventListener("click", async function() {

    const confirmed = confirm(
        "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    const { error } = await db.auth.signOut();

    if (error) {

        alert("Logout failed: " + error.message);

        return;
    }

    students = [];

    dashboard.hidden = true;
    registrationSection.hidden = false;
    loginSection.hidden = false;

    studentList.replaceChildren();

    searchInput.value = "";
    departmentFilter.value = "all";

    showMessage(
        message,
        "You have successfully logged out.",
        "success"
    );

});

// ============================================
// 17. CHECK EXISTING LOGIN SESSION
// ============================================

async function checkSession() {

    const { data, error } = await db.auth.getSession();

    if (error) {

        console.error("Session error:", error.message);

        return;
    }

    if (data.session) {

        await loadStudents();

    }

}

// START APPLICATION

checkSession();
