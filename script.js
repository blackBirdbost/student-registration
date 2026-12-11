
// =====================================
// 1. SUPABASE CONNECTION
// =====================================

const SUPABASE_URL =
    "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

const registrationForm =
    document.getElementById("registrationForm");

const registrationMessage =
    document.getElementById("registrationMessage");

const loginForm =
    document.getElementById("loginForm");

const loginMessage =
    document.getElementById("loginMessage");

const adminLoginSection =
    document.getElementById("adminLoginSection");

const dashboardSection =
    document.getElementById("dashboardSection");

const totalStudents =
    document.getElementById("totalStudents");

const totalStudentsCard =
    document.getElementById("totalStudentsCard");

const searchInput =
    document.getElementById("searchInput");

const departmentFilter =
    document.getElementById("departmentFilter");

const studentList =
    document.getElementById("studentList");

const listHeading =
    document.getElementById("listHeading");

const logoutBtn =
    document.getElementById("logoutBtn");

const refreshBtn =
    document.getElementById("refreshBtn");

let students = [];
let alphabeticalOrder = false;


// =====================================
// 3. STUDENT REGISTRATION
// =====================================

registrationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    registrationMessage.textContent = "Registering...";
    registrationMessage.style.color = "#555";

    const fullName =
        document.getElementById("fullName").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const department =
        document.getElementById("department").value;

    if (!fullName || !email || !department) {
        registrationMessage.textContent =
            "Please complete all fields.";

        registrationMessage.style.color = "red";
        return;
    }

    try {

        const { error } = await supabaseClient
            .from("students")
            .insert([{
                full_name: fullName,
                email: email,
                department: department
            }]);

        if (error) throw error;

        registrationMessage.textContent =
            "Registration successful!";

        registrationMessage.style.color = "green";

        registrationForm.reset();

    } catch (error) {

        console.error(error);

        registrationMessage.textContent =
            "Registration failed: " + error.message;

        registrationMessage.style.color = "red";

    }

});


// =====================================
// 4. ADMIN LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    loginMessage.textContent = "Logging in...";

    const email =
        document.getElementById("adminEmail").value.trim();

    const password =
        document.getElementById("adminPassword").value;

    try {

        const { error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) throw error;

        loginForm.reset();

        loginMessage.textContent = "";

        await checkSession();

    } catch (error) {

        console.error(error);

        loginMessage.textContent =
            "Login failed: " + error.message;

        loginMessage.style.color = "red";

    }

});


// =====================================
// 5. CHECK ADMIN SESSION
// =====================================

async function checkSession() {

    const { data, error } =
        await supabaseClient.auth.getSession();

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

    studentList.innerHTML =
        "<p>Loading students...</p>";

    const { data, error } = await supabaseClient
        .from("students")
        .select("*");

    if (error) {

        console.error(error);

        studentList.textContent =
            "Could not load students: " + error.message;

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

    const searchText =
        searchInput.value.trim().toLowerCase();

    const selectedDepartment =
        departmentFilter.value;

    // SEARCH
    if (searchText) {

        filteredStudents = filteredStudents.filter(student => {

            return (
                (student.full_name || "")
                    .toLowerCase().includes(searchText) ||

                (student.email || "")
                    .toLowerCase().includes(searchText) ||

                (student.department || "")
                    .toLowerCase().includes(searchText) ||

                String(student.id)
                    .includes(searchText)
            );

        });

    }

    // DEPARTMENT FILTER
    if (selectedDepartment) {

        filteredStudents = filteredStudents.filter(student =>
            student.department === selectedDepartment
        );

    }

    // ALPHABETICAL SORTING
    if (alphabeticalOrder) {

        filteredStudents.sort((a, b) =>
            (a.full_name || "").localeCompare(
                b.full_name || "",
                undefined,
                { sensitivity: "base" }
            )
        );

    }

    listHeading.textContent = alphabeticalOrder
        ? "All Students — Alphabetical Order (A–Z)"
        : "Student List";

    studentList.replaceChildren();

    if (filteredStudents.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        emptyMessage.textContent = "No students found.";

        studentList.appendChild(emptyMessage);

        return;
    }

    // CREATE STUDENT CARDS
    filteredStudents.forEach(student => {

        const card = document.createElement("div");

        card.className = "student-card";

        const title = document.createElement("h3");

        title.textContent = student.full_name || "No name";

        const id = document.createElement("p");

        id.textContent = "Student ID: " + student.id;

        const email = document.createElement("p");

        email.textContent =
            "Email: " + (student.email || "Not available");

        const department = document.createElement("p");

        department.textContent =
            "Department: " + (student.department || "Not available");

        const date = document.createElement("p");

        date.textContent = "Registration Date: " +
            (student.created_at
                ? new Date(student.created_at).toLocaleDateString()
                : "Not available");

        const actions = document.createElement("div");

        actions.className = "student-actions";

        const editButton = document.createElement("button");

        editButton.className = "edit-btn";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editStudent(student.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.id);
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


// =====================================
// 8. TOTAL STUDENTS: A-Z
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
// 9. SEARCH STUDENTS
// =====================================

searchInput.addEventListener("input", function() {

    displayStudents();

});


// =====================================
// 10. FILTER DEPARTMENT
// =====================================

departmentFilter.addEventListener("change", function() {

    displayStudents();

});


// =====================================
// 11. EDIT STUDENT
// =====================================

async function editStudent(id) {

    const student = students.find(item =>
        String(item.id) === String(id)
    );

    if (!student) {
        alert("Student not found.");
        return;
    }

    const newName = prompt(
        "Enter new full name:",
        student.full_name
    );

    if (newName === null) return;

    const newEmail = prompt(
        "Enter new email:",
        student.email
    );

    if (newEmail === null) return;

    const newDepartment = prompt(
        "Enter department:\nSoftware Engineering\nComputer Science\nInformation Technology\nElectrical Engineering",
        student.department
    );

    if (newDepartment === null) return;

    const departments = [
        "Software Engineering",
        "Computer Science",
        "Information Technology",
        "Electrical Engineering"
    ];

    if (
        !newName.trim() ||
        !newEmail.trim() ||
        !departments.includes(newDepartment.trim())
    ) {

        alert("Please enter valid student information.");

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
// 12. DELETE STUDENT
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
// 13. REFRESH STUDENTS
// =====================================

refreshBtn.addEventListener("click", async function() {

    await loadStudents();

});


// =====================================
// 14. ADMIN LOGOUT
// =====================================

logoutBtn.addEventListener("click", async function() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {

        alert("Logout failed: " + error.message);

        return;
    }

    students = [];

    alphabeticalOrder = false;

    totalStudents.textContent = "0";

    studentList.replaceChildren();

    await checkSession();

});


// =====================================
// 15. START APPLICATION
// =====================================

checkSession();
