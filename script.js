
/* =====================================
   SUPABASE CONNECTION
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
   HTML ELEMENTS
===================================== */

const registrationForm = document.getElementById("registrationForm");
const loginForm = document.getElementById("loginForm");

const registrationSection = document.getElementById("registrationSection");
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");

const registrationMessage = document.getElementById("registrationMessage");
const loginMessage = document.getElementById("loginMessage");
const dashboardMessage = document.getElementById("dashboardMessage");

const registerButton = document.getElementById("registerButton");
const loginButton = document.getElementById("loginButton");

const logoutButton = document.getElementById("logoutButton");
const refreshButton = document.getElementById("refreshButton");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");
const departmentFilter = document.getElementById("departmentFilter");

const totalStudents = document.getElementById("totalStudents");
const softwareCount = document.getElementById("softwareCount");
const computerCount = document.getElementById("computerCount");
const itCount = document.getElementById("itCount");
const electricalCount = document.getElementById("electricalCount");
const resultCount = document.getElementById("resultCount");


/* =====================================
   GENERAL MESSAGE FUNCTION
===================================== */

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = "message " + type;
}


/* =====================================
   STUDENT REGISTRATION
===================================== */

registrationForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const department = document.getElementById("department").value;

    if (!fullName || !email || !department) {
        showMessage(
            registrationMessage,
            "Please complete all fields.",
            "error"
        );
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    showMessage(registrationMessage, "", "");

    try {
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
            throw error;
        }

        showMessage(
            registrationMessage,
            "Registration successful!",
            "success"
        );

        registrationForm.reset();

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "23505") {
            showMessage(
                registrationMessage,
                "This email is already registered.",
                "error"
            );
        } else {
            showMessage(
                registrationMessage,
                "Registration failed. Please try again.",
                "error"
            );
        }

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Register Student";
    }
});


/* =====================================
   ADMIN LOGIN
===================================== */

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    showMessage(loginMessage, "", "");

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw error;
        }

        if (!data.session) {
            throw new Error("Login session was not created.");
        }

        loginForm.reset();

        showMessage(
            loginMessage,
            "Login successful!",
            "success"
        );

        await openDashboard();

    } catch (error) {
        console.error("Login error:", error);

        showMessage(
            loginMessage,
            "Login failed. Check your email and password.",
            "error"
        );

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});


/* =====================================
   OPEN ADMIN DASHBOARD
===================================== */

async function openDashboard() {
    registrationSection.hidden = true;
    loginSection.hidden = true;
    dashboard.hidden = false;

    await loadStudents();
}


/* =====================================
   LOAD STUDENTS FROM SUPABASE
===================================== */

let allStudents = [];

async function loadStudents() {
    studentList.innerHTML =
        '<p class="empty-message">Loading student records...</p>';

    showMessage(dashboardMessage, "", "");

    try {
        const { data, error } = await supabaseClient
            .from("students")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        allStudents = data || [];

        updateStatistics();
        displayStudents();

    } catch (error) {
        console.error("Loading students error:", error);

        studentList.innerHTML =
            '<p class="empty-message">Unable to load student records.</p>';

        showMessage(
            dashboardMessage,
            "Could not load students. Check your database permissions.",
            "error"
        );
    }
}


/* =====================================
   UPDATE DASHBOARD STATISTICS
===================================== */

function updateStatistics() {
    totalStudents.textContent = allStudents.length;

    softwareCount.textContent = allStudents.filter(
        student => student.department === "Software Engineering"
    ).length;

    computerCount.textContent = allStudents.filter(
        student => student.department === "Computer Science"
    ).length;

    itCount.textContent = allStudents.filter(
        student => student.department === "Information Technology"
    ).length;

    electricalCount.textContent = allStudents.filter(
        student => student.department === "Electrical Engineering"
    ).length;
}


/* =====================================
   DISPLAY STUDENTS
===================================== */

function displayStudents() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedDepartment = departmentFilter.value;

    const filteredStudents = allStudents.filter(student => {
        const matchesSearch =
            student.full_name.toLowerCase().includes(searchText) ||
            student.email.toLowerCase().includes(searchText);

        const matchesDepartment =
            !selectedDepartment ||
            student.department === selectedDepartment;

        return matchesSearch && matchesDepartment;
    });

    studentList.innerHTML = "";

    resultCount.textContent =
        filteredStudents.length + " students found";

    if (filteredStudents.length === 0) {
        studentList.innerHTML =
            '<p class="empty-message">No students found.</p>';
        return;
    }

    filteredStudents.forEach(student => {
        const card = document.createElement("article");
        card.className = "student-card";

        const title = document.createElement("h3");
        title.textContent = student.full_name;

        const id = document.createElement("p");
        id.textContent = "Student ID: " + student.id;

        const email = document.createElement("p");
        email.textContent = "Email: " + student.email;

        const department = document.createElement("p");
        department.textContent = "Department: " + student.department;

        const date = document.createElement("p");
        date.textContent =
            "Registered: " + new Date(student.created_at).toLocaleDateString();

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
            deleteStudent(student);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(id);
        card.appendChild(email);
        card.appendChild(department);
        card.appendChild(date);
        card.appendChild(actions);

        studentList.appendChild(card);
    });
}


/* =====================================
   SEARCH AND FILTER
===================================== */

searchInput.addEventListener("input", displayStudents);

departmentFilter.addEventListener("change", displayStudents);


/* =====================================
   EDIT STUDENT
===================================== */

async function editStudent(student) {
    const newName = prompt(
        "Enter updated full name:",
        student.full_name
    );

    if (newName === null) {
        return;
    }

    const newEmail = prompt(
        "Enter updated email:",
        student.email
    );

    if (newEmail === null) {
        return;
    }

    const newDepartment = prompt(
        "Enter department:\nSoftware Engineering\nComputer Science\nInformation Technology\nElectrical Engineering",
        student.department
    );

    if (newDepartment === null) {
        return;
    }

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
        showMessage(
            dashboardMessage,
            "Please enter valid student information and department.",
            "error"
        );
        return;
    }

    try {
        const { error } = await supabaseClient
            .from("students")
            .update({
                full_name: newName.trim(),
                email: newEmail.trim(),
                department: newDepartment.trim()
            })
            .eq("id", student.id);

        if (error) {
            throw error;
        }

        showMessage(
            dashboardMessage,
            "Student updated successfully.",
            "success"
        );

        await loadStudents();

    } catch (error) {
        console.error("Update error:", error);

        showMessage(
            dashboardMessage,
            "Unable to update student. Check the email and permissions.",
            "error"
        );
    }
}


/* =====================================
   DELETE STUDENT
===================================== */

async function deleteStudent(student) {
    const confirmed = confirm(
        "Are you sure you want to delete " + student.full_name + "?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const { error } = await supabaseClient
            .from("students")
            .delete()
            .eq("id", student.id);

        if (error) {
            throw error;
        }

        showMessage(
            dashboardMessage,
            "Student deleted successfully.",
            "success"
        );

        await loadStudents();

    } catch (error) {
        console.error("Delete error:", error);

        showMessage(
            dashboardMessage,
            "Unable to delete student. Check your permissions.",
            "error"
        );
    }
}


/* =====================================
   REFRESH STUDENT RECORDS
===================================== */

refreshButton.addEventListener("click", loadStudents);


/* =====================================
   ADMIN LOGOUT
===================================== */

logoutButton.addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        showMessage(
            dashboardMessage,
            "Logout failed. Please try again.",
            "error"
        );
        return;
    }

    dashboard.hidden = true;
    registrationSection.hidden = false;
    loginSection.hidden = false;

    allStudents = [];

    showMessage(loginMessage, "You have logged out.", "success");
});


/* =====================================
   CHECK EXISTING LOGIN SESSION
===================================== */

async function checkSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error);
        return;
    }

    if (data.session) {
        await openDashboard();
    }
}

checkSession();
