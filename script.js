
// =====================================
// 1. SUPABASE CONFIGURATION
// =====================================

const SUPABASE_URL =
    "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// =====================================
// 2. HTML ELEMENTS
// =====================================

const registrationForm =
    document.getElementById("registrationForm");

const loginForm =
    document.getElementById("loginForm");

const message =
    document.getElementById("message");

const dashboard =
    document.getElementById("dashboard");

const studentList =
    document.getElementById("studentList");

const searchInput =
    document.getElementById("searchInput");

const logoutButton =
    document.getElementById("logoutButton");

let students = [];

// =====================================
// 3. STUDENT REGISTRATION
// =====================================

registrationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const full_name =
        document.getElementById("full_name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const department =
        document.getElementById("department").value;

    if (full_name.length < 2 || !department) {
        message.textContent = "Please enter valid information.";
        return;
    }

    message.textContent = "Registering student...";

    const { error } = await db
        .from("students")
        .insert({
            full_name,
            email,
            department
        });

    if (error) {
        message.textContent = "Registration failed: " + error.message;
        return;
    }

    message.textContent = "Registration successful!";

    registrationForm.reset();

});

// =====================================
// 4. ADMIN LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email =
        document.getElementById("adminEmail").value.trim();

    const password =
        document.getElementById("adminPassword").value;

    if (!email || !password) {
        alert("Enter your email and password.");
        return;
    }

    const loginButton = loginForm.querySelector("button");

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {

        const { data, error } = await db.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            alert("Login failed: " + error.message);
            return;
        }

        if (!data.session) {
            alert("Login failed: No active session.");
            return;
        }

        loginForm.reset();

        await loadStudents();

    } catch (error) {

        alert("Unexpected error: " + error.message);

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});

// =====================================
// 5. LOAD STUDENTS
// =====================================

async function loadStudents() {

    const { data, error } = await db
        .from("students")
        .select("*")
        .order("id", { ascending: false });

    if (error) {

        alert("Dashboard error: " + error.message);

        return;

    }

    students = data || [];

    dashboard.hidden = false;

    displayStudents(students);

}

// =====================================
// 6. DISPLAY STUDENTS
// =====================================

function displayStudents(data) {

    studentList.replaceChildren();

    if (data.length === 0) {

        studentList.textContent = "No students found.";

        return;

    }

    data.forEach(function(student) {

        const row = document.createElement("div");

        row.className = "student-row";

        const details = document.createElement("p");

        details.textContent =
            "ID: " + student.id +
            " | Name: " + student.full_name +
            " | Email: " + student.email +
            " | Department: " + student.department;

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            editStudent(student);

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteStudent(student.id);

        });

        row.appendChild(details);
        row.appendChild(editButton);
        row.appendChild(deleteButton);

        studentList.appendChild(row);

    });

}

// =====================================
// 7. SEARCH STUDENTS
// =====================================

searchInput.addEventListener("input", function() {

    const keyword = searchInput.value.toLowerCase();

    const filtered = students.filter(function(student) {

        return (
            student.full_name.toLowerCase().includes(keyword) ||
            student.email.toLowerCase().includes(keyword) ||
            student.department.toLowerCase().includes(keyword)
        );

    });

    displayStudents(filtered);

});

// =====================================
// 8. EDIT STUDENT
// =====================================

async function editStudent(student) {

    const newName = prompt(
        "Enter new name:",
        student.full_name
    );

    if (newName === null) return;

    const newEmail = prompt(
        "Enter new email:",
        student.email
    );

    if (newEmail === null) return;

    const newDepartment = prompt(
        "Enter new department:",
        student.department
    );

    if (newDepartment === null) return;

    if (
        newName.trim().length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim()) ||
        newDepartment.trim().length < 2
    ) {

        alert("Please enter valid information.");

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

    alert("Student updated successfully!");

    await loadStudents();

}

// =====================================
// 9. DELETE STUDENT
// =====================================

async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student?"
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

// =====================================
// 10. ADMIN LOGOUT
// =====================================

logoutButton.addEventListener("click", async function() {

    const { error } = await db.auth.signOut();

    if (error) {

        alert("Logout failed: " + error.message);

        return;

    }

    dashboard.hidden = true;

    studentList.replaceChildren();

    students = [];

    alert("Logged out successfully!");

});

// =====================================
// 11. CHECK EXISTING SESSION
// =====================================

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

checkSession();
