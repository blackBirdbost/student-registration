
// =====================================
// SUPABASE CONNECTION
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
// ELEMENTS
// =====================================

const registrationForm = document.getElementById("registrationForm");
const registrationMessage = document.getElementById("registrationMessage");

const gradeSelect = document.getElementById("grade");
const streamSelect = document.getElementById("stream");
const streamContainer = document.getElementById("streamContainer");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const adminLoginSection = document.getElementById("adminLoginSection");
const dashboardSection = document.getElementById("dashboardSection");

const totalStudents = document.getElementById("totalStudents");
const totalStudentsCard = document.getElementById("totalStudentsCard");

const searchInput = document.getElementById("searchInput");
const gradeFilter = document.getElementById("gradeFilter");
const streamFilter = document.getElementById("streamFilter");

const studentList = document.getElementById("studentList");
const listHeading = document.getElementById("listHeading");

const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");

let students = [];
let alphabeticalOrder = false;


// =====================================
// STREAM VISIBILITY
// =====================================

gradeSelect.addEventListener("change", function() {

    const needsStream =
        gradeSelect.value === "11" ||
        gradeSelect.value === "12";

    streamContainer.classList.toggle("hidden", !needsStream);

    streamSelect.required = needsStream;

    if (!needsStream) {
        streamSelect.value = "";
    }

});


// =====================================
// STUDENT REGISTRATION
// =====================================

registrationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    registrationMessage.textContent = "Registering...";

    const fullName =
        document.getElementById("fullName").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const grade = Number(gradeSelect.value);

    const stream = streamSelect.value;

    if (!fullName || !email || ![9, 10, 11, 12].includes(grade)) {
        registrationMessage.textContent = "Please complete all required fields.";
        return;
    }

    if ((grade === 11 || grade === 12) &&
        !["Social", "Natural"].includes(stream)) {

        registrationMessage.textContent = "Please select your stream.";
        return;
    }

    const studentData = {
        full_name: fullName,
        email: email,
        grade: grade,
        stream: grade >= 11 ? stream : null
    };

    const { error } = await supabaseClient
        .from("students")
        .insert([studentData]);

    if (error) {

        console.error(error);

        registrationMessage.textContent =
            "Registration failed: " + error.message;

        return;
    }

    registrationMessage.textContent =
        "Registration successful!";

    registrationMessage.style.color = "green";

    registrationForm.reset();

    streamContainer.classList.add("hidden");
    streamSelect.required = false;

});


// =====================================
// ADMIN LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    loginMessage.textContent = "Logging in...";

    const email =
        document.getElementById("adminEmail").value.trim();

    const password =
        document.getElementById("adminPassword").value;

    const { error } =
        await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

    if (error) {

        loginMessage.textContent = error.message;
        loginMessage.style.color = "red";

        return;
    }

    loginForm.reset();

    await checkSession();

});


// =====================================
// SESSION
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
// LOAD STUDENTS
// =====================================

async function loadStudents() {

    studentList.textContent = "Loading students...";

    const { data, error } = await supabaseClient
        .from("students")
        .select("*");

    if (error) {

        studentList.textContent =
            "Loading failed: " + error.message;

        console.error(error);

        return;
    }

    students = data || [];

    updateStatistics();

    displayStudents();

}


// =====================================
// STATISTICS
// =====================================

function updateStatistics() {

    totalStudents.textContent = students.length;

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


// =====================================
// DISPLAY STUDENTS
// =====================================

function displayStudents() {

    const search = searchInput.value.toLowerCase().trim();

    const selectedGrade = gradeFilter.value;

    const selectedStream = streamFilter.value;

    let filtered = students.filter(student => {

        const matchesSearch =
            (student.full_name || "").toLowerCase().includes(search) ||
            (student.email || "").toLowerCase().includes(search) ||
            String(student.id).includes(search);

        const matchesGrade =
            !selectedGrade ||
            String(student.grade) === selectedGrade;

        const matchesStream =
            !selectedStream ||
            student.stream === selectedStream;

        return matchesSearch && matchesGrade && matchesStream;

    });

    if (alphabeticalOrder) {

        filtered.sort((a, b) =>
            (a.full_name || "").localeCompare(
                b.full_name || "",
                undefined,
                { sensitivity: "base" }
            )
        );

    }

    listHeading.textContent = alphabeticalOrder
        ? "All Students - Alphabetical Order A-Z"
        : "Registered Students";

    studentList.replaceChildren();

    if (filtered.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No students found.";

        studentList.appendChild(message);

        return;
    }

    filtered.forEach(student => {

        const card = document.createElement("div");
        card.className = "student-card";

        const title = document.createElement("h3");
        title.textContent = student.full_name;

        const details = [
            "Student ID: " + student.id,
            "Email: " + (student.email || "Not available"),
            "Grade: " + (student.grade ? "Grade " + student.grade : "Not assigned"),
            "Stream: " + (student.stream || "Not applicable"),
            "Registered: " + new Date(student.created_at).toLocaleDateString()
        ];

        card.appendChild(title);

        details.forEach(detail => {

            const p = document.createElement("p");
            p.textContent = detail;
            card.appendChild(p);

        });

        const actions = document.createElement("div");
        actions.className = "student-actions";

        const edit = document.createElement("button");
        edit.className = "edit-btn";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editStudent(student.id));

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteStudent(student.id));

        actions.append(edit, remove);

        card.appendChild(actions);

        studentList.appendChild(card);

    });

}


// =====================================
// TOTAL STUDENTS A-Z
// =====================================

function showAllStudents() {

    alphabeticalOrder = true;

    searchInput.value = "";
    gradeFilter.value = "";
    streamFilter.value = "";

    displayStudents();

    studentList.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

totalStudentsCard.addEventListener("click", showAllStudents);


// =====================================
// SEARCH AND FILTER
// =====================================

searchInput.addEventListener("input", displayStudents);

gradeFilter.addEventListener("change", displayStudents);

streamFilter.addEventListener("change", displayStudents);


// =====================================
// EDIT STUDENT
// =====================================

async function editStudent(id) {

    const student = students.find(s => String(s.id) === String(id));

    if (!student) return;

    const name = prompt("Student full name:", student.full_name);

    if (name === null) return;

    const email = prompt("Student email:", student.email);

    if (email === null) return;

    const grade = prompt(
        "Enter grade (9, 10, 11, or 12):",
        student.grade
    );

    if (grade === null) return;

    const gradeNumber = Number(grade);

    if (![9, 10, 11, 12].includes(gradeNumber)) {
        alert("Invalid grade.");
        return;
    }

    let stream = null;

    if (gradeNumber === 11 || gradeNumber === 12) {

        stream = prompt(
            "Enter stream: Social or Natural",
            student.stream || ""
        );

        if (stream === null) return;

        stream = stream.trim();

        if (!["Social", "Natural"].includes(stream)) {
            alert("Invalid stream.");
            return;
        }

    }

    if (!name.trim() || !email.trim()) {
        alert("Name and email are required.");
        return;
    }

    const { error } = await supabaseClient
        .from("students")
        .update({
            full_name: name.trim(),
            email: email.trim(),
            grade: gradeNumber,
            stream: stream
        })
        .eq("id", id);

    if (error) {

        alert("Update failed: " + error.message);
        return;

    }

    alert("Student updated successfully!");

    await loadStudents();

}


// =====================================
// DELETE STUDENT
// =====================================

async function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    const { error } = await supabaseClient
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
// REFRESH
// =====================================

refreshBtn.addEventListener("click", loadStudents);


// =====================================
// LOGOUT
// =====================================

logoutBtn.addEventListener("click", async function() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    students = [];

    alphabeticalOrder = false;

    totalStudents.textContent = "0";

    studentList.replaceChildren();

    await checkSession();

});


// =====================================
// START APPLICATION
// =====================================

checkSession();
