
/* =====================================================
   DEDU SECONDARY SCHOOL
   STUDENT REGISTRATION + STATUS CHECKER
   VERSION 12 - GENDER SUPPORT
===================================================== */


// =====================================================
// 1. SUPABASE CONFIGURATION
// =====================================================

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

if (!window.supabase) {
  throw new Error(
    "Supabase library not loaded. Check index.html."
  );
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// =====================================================
// 2. GET HTML ELEMENTS
// =====================================================

const getElement = id =>
  document.getElementById(id);


// REGISTRATION ELEMENTS

const registrationForm =
  getElement("registrationForm");

const fullNameInput =
  getElement("fullName");

const emailInput =
  getElement("email");

const phoneInput =
  getElement("phoneNumber");

const genderInput =
  getElement("gender");

const gradeInput =
  getElement("grade");

const streamInput =
  getElement("stream");

const streamContainer =
  getElement("streamContainer");

const sectionInput =
  getElement("section");

const registerBtn =
  getElement("registerBtn");

const registrationError =
  getElement("registrationError");

const successCard =
  getElement("successCard");

const registrationMessage =
  getElement("registrationMessage");

const successStudentName =
  getElement("successStudentName");

const successGrade =
  getElement("successGrade");

const successStream =
  getElement("successStream");

const successSection =
  getElement("successSection");

const successRegistrationId =
  getElement("successRegistrationId");

const registerAnotherBtn =
  getElement("registerAnotherBtn");


// STATUS CHECKER ELEMENTS

const statusCheckForm =
  getElement("statusCheckForm");

const checkRegistrationId =
  getElement("checkRegistrationId");

const checkEmail =
  getElement("checkEmail");

const checkStatusBtn =
  getElement("checkStatusBtn");

const statusCheckError =
  getElement("statusCheckError");

const statusResult =
  getElement("statusResult");

const resultRegistrationId =
  getElement("resultRegistrationId");

const resultStatus =
  getElement("resultStatus");

const studentIdResult =
  getElement("studentIdResult");

const resultStudentId =
  getElement("resultStudentId");

const statusInformation =
  getElement("statusInformation");


// =====================================================
// 3. CHECK REQUIRED HTML ELEMENTS
// =====================================================

const requiredElements = [
  registrationForm,
  fullNameInput,
  emailInput,
  phoneInput,
  genderInput,
  gradeInput,
  streamInput,
  streamContainer,
  sectionInput,
  registerBtn,
  registrationError,
  successCard,
  registrationMessage,
  successStudentName,
  successGrade,
  successStream,
  successSection,
  successRegistrationId,
  registerAnotherBtn,
  statusCheckForm,
  checkRegistrationId,
  checkEmail,
  checkStatusBtn,
  statusCheckError,
  statusResult,
  resultRegistrationId,
  resultStatus,
  studentIdResult,
  resultStudentId,
  statusInformation
];

if (requiredElements.some(element => !element)) {

  console.error(
    "Some required HTML elements are missing. Check index.html IDs."
  );

  throw new Error(
    "Website initialization failed: missing HTML elements."
  );

}


// =====================================================
// 4. INITIAL PAGE STATE
// =====================================================

function initializePage() {

  registrationError.style.display = "none";

  statusCheckError.style.display = "none";

  registrationMessage.style.display = "none";

  successCard.hidden = true;

  statusResult.hidden = true;

  studentIdResult.hidden = true;

  updateStreamVisibility();

}

initializePage();


// =====================================================
// 5. POPULATE SECTION OPTIONS
// =====================================================

function populateSections() {

  sectionInput.innerHTML =
    '<option value="">Select Section</option>';

  for (let i = 65; i <= 90; i++) {

    const letter = String.fromCharCode(i);

    const option = document.createElement("option");

    option.value = letter;

    option.textContent = "Section " + letter;

    sectionInput.appendChild(option);

  }

}

populateSections();


// =====================================================
// 6. GRADE AND STREAM CONTROL
// =====================================================

function updateStreamVisibility() {

  const grade = Number(gradeInput.value);

  const requiresStream =
    grade === 11 || grade === 12;

  if (requiresStream) {

    streamContainer.hidden = false;

    streamInput.required = true;

  } else {

    streamContainer.hidden = true;

    streamInput.required = false;

    streamInput.value = "";

  }

}

gradeInput.addEventListener(
  "change",
  updateStreamVisibility
);


// =====================================================
// 7. VALIDATION FUNCTIONS
// =====================================================

function validateFullName(name) {

  const pattern =
    /^[A-Za-z][A-Za-z\s'-]{1,48}[A-Za-z]$/;

  return pattern.test(name);

}


function validateEmail(email) {

  const pattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return pattern.test(email);

}


function validatePhone(phone) {

  const pattern =
    /^(09|07)\d{8}$|^\+251[97]\d{8}$/;

  return pattern.test(phone);

}


function validateGender(gender) {

  return ["Male", "Female"].includes(gender);

}


// =====================================================
// 8. ERROR DISPLAY FUNCTIONS
// =====================================================

function showRegistrationError(message) {

  registrationError.textContent = message;

  registrationError.style.display = "block";

}


function clearRegistrationError() {

  registrationError.textContent = "";

  registrationError.style.display = "none";

}


function showStatusError(message) {

  statusCheckError.textContent = message;

  statusCheckError.style.display = "block";

}


function clearStatusError() {

  statusCheckError.textContent = "";

  statusCheckError.style.display = "none";

}


// =====================================================
// 9. STUDENT REGISTRATION
// =====================================================

registrationForm.addEventListener(
  "submit",
  async function(event) {

    event.preventDefault();

    clearRegistrationError();

    if (registerBtn.disabled) {
      return;
    }

    const fullName =
      fullNameInput.value.trim();

    const email =
      emailInput.value.trim().toLowerCase();

    const phoneNumber =
      phoneInput.value.trim();

    const gender =
      genderInput.value;

    const grade =
      Number(gradeInput.value);

    const stream =
      grade === 11 || grade === 12
        ? streamInput.value
        : null;

    const section =
      sectionInput.value;


    // VALIDATE FULL NAME

    if (!validateFullName(fullName)) {

      showRegistrationError(
        "Enter a valid full name using 3–50 English letters."
      );

      return;

    }


    // VALIDATE EMAIL

    if (!validateEmail(email)) {

      showRegistrationError(
        "Please enter a valid email address."
      );

      return;

    }


    // VALIDATE PHONE

    if (!validatePhone(phoneNumber)) {

      showRegistrationError(
        "Enter a valid Ethiopian phone number: 09XXXXXXXX, 07XXXXXXXX, +2519XXXXXXXX or +2517XXXXXXXX."
      );

      return;

    }


    // VALIDATE GENDER

    if (!validateGender(gender)) {

      showRegistrationError(
        "Please select Male or Female."
      );

      return;

    }


    // VALIDATE GRADE

    if (![9, 10, 11, 12].includes(grade)) {

      showRegistrationError(
        "Please select a valid grade."
      );

      return;

    }


    // VALIDATE STREAM FOR GRADES 11 AND 12

    if (
      (grade === 11 || grade === 12) &&
      !["Social", "Natural"].includes(stream)
    ) {

      showRegistrationError(
        "Please select Social or Natural stream."
      );

      return;

    }


    // VALIDATE SECTION

    if (!/^[A-Z]$/.test(section)) {

      showRegistrationError(
        "Please select a valid section."
      );

      return;

    }


    // DISABLE BUTTON

    registerBtn.disabled = true;

    registerBtn.textContent = "Submitting...";


    try {

      // CALL SUPABASE REGISTRATION FUNCTION

      const { data, error } =
        await supabaseClient.rpc(
          "register_student",
          {
            p_full_name: fullName,
            p_email: email,
            p_grade: grade,
            p_stream: stream,
            p_section: section,
            p_phone_number: phoneNumber,
            p_gender: gender
          }
        );

      if (error) {
        throw error;
      }


      // EXTRACT REGISTRATION ID

      let registrationId = null;

      if (typeof data === "string") {

        registrationId = data;

      } else if (Array.isArray(data)) {

        registrationId =
          data[0]?.registration_id ??
          data[0]?.register_student ??
          data[0]?.id;

      } else if (data && typeof data === "object") {

        registrationId =
          data.registration_id ??
          data.register_student ??
          data.id;

      }


      if (
        !registrationId ||
        typeof registrationId !== "string"
      ) {

        throw new Error(
          "Registration ID was not returned correctly. Please contact the school administration."
        );

      }


      // DISPLAY STUDENT INFORMATION

      successStudentName.textContent =
        fullName;

      successGrade.textContent =
        "Grade: " + grade;

      successStream.textContent =
        "Stream: " + (stream || "Not applicable");

      successSection.textContent =
        "Section: " + section;

      successRegistrationId.textContent =
        registrationId;

      registrationMessage.textContent =
        "Your application is now pending administrator approval.";


      // HIDE FORM AND SHOW SUCCESS CARD

      registrationForm.hidden = true;

      successCard.hidden = false;

      successCard.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

    } catch (error) {

      console.error(
        "Registration error:",
        error
      );

      showRegistrationError(
        error.message ||
        "Registration failed. Please try again."
      );

    } finally {

      registerBtn.disabled = false;

      registerBtn.textContent =
        "Submit Registration";

    }

  }
);


// =====================================================
// 10. REGISTER ANOTHER STUDENT
// =====================================================

registerAnotherBtn.addEventListener(
  "click",
  function() {

    registrationForm.reset();

    clearRegistrationError();

    registrationMessage.textContent = "";

    successCard.hidden = true;

    registrationForm.hidden = false;

    updateStreamVisibility();

    registrationForm.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }
);


// =====================================================
// 11. CHECK REGISTRATION STATUS
// =====================================================

statusCheckForm.addEventListener(
  "submit",
  async function(event) {

    event.preventDefault();

    clearStatusError();

    statusResult.hidden = true;

    studentIdResult.hidden = true;

    resultStudentId.textContent = "";

    const registrationId =
      checkRegistrationId.value.trim();

    const email =
      checkEmail.value.trim().toLowerCase();


    // VALIDATE INPUTS

    if (!registrationId || !validateEmail(email)) {

      showStatusError(
        "Please enter your Registration ID and a valid email address."
      );

      return;

    }


    // PREVENT DUPLICATE CHECKING

    if (checkStatusBtn.disabled) {
      return;
    }


    // DISABLE BUTTON

    checkStatusBtn.disabled = true;

    checkStatusBtn.textContent = "Checking...";


    try {

      // CALL SUPABASE STATUS FUNCTION

      const { data, error } =
        await supabaseClient.rpc(
          "check_registration_status",
          {
            p_registration_id: registrationId,
            p_email: email
          }
        );

      if (error) {
        throw error;
      }


      // CHECK RESPONSE

      if (!Array.isArray(data) || data.length === 0) {

        showStatusError(
          "No matching application found. Check your Registration ID and email address."
        );

        return;

      }


      const student = data[0];

      if (!student || !student.application_status) {

        throw new Error(
          "Invalid status response from database."
        );

      }

      const status =
        String(student.application_status).toLowerCase();


      // DISPLAY REGISTRATION ID

      resultRegistrationId.textContent =
        "Registration ID: " + registrationId;


      // DISPLAY STATUS

      resultStatus.textContent =
        status.toUpperCase();


      // RESET STUDENT ID

      resultStudentId.textContent = "";

      studentIdResult.hidden = true;


      // PENDING

      if (status === "pending") {

        statusInformation.textContent =
          "Your application is waiting for administrator approval.";

      }


      // APPROVED

      else if (status === "approved") {

        statusInformation.textContent =
          "Congratulations! Your application has been approved.";

        if (student.assigned_student_id) {

          resultStudentId.textContent =
            student.assigned_student_id;

          studentIdResult.hidden = false;

        }

      }


      // REJECTED

      else if (status === "rejected") {

        statusInformation.textContent =
          "Your application was not approved. Please contact the school administration.";

      }


      // UNKNOWN

      else {

        statusInformation.textContent =
          "Your application status is currently unavailable.";

      }


      // SHOW RESULT

      statusResult.hidden = false;

      statusResult.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

    } catch (error) {

      console.error(
        "Status checking error:",
        error
      );

      showStatusError(
        error.message ||
        "Unable to check your status. Please try again."
      );

    } finally {

      checkStatusBtn.disabled = false;

      checkStatusBtn.textContent =
        "Check Status";

    }

  }
);


// =====================================================
// 12. FINAL INITIALIZATION
// =====================================================

console.log(
  "Dedu Secondary School Portal Version 12 Ready."
);
