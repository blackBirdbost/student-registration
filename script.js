
/* =====================================================
   DEDU SECONDARY SCHOOL
   PUBLIC STUDENT REGISTRATION SYSTEM
   SUPABASE CONNECTION
===================================================== */

// 1. SUPABASE CONFIGURATION

const SUPABASE_URL =
  "https://jlmrsnbpavxgugjzjrde.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_M1wE0gEnYzCTE-SnFlbU1A_O03aaGxr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// 2. GET HTML ELEMENTS

const registrationForm =
  document.getElementById("registrationForm");

const fullNameInput =
  document.getElementById("fullName");

const emailInput =
  document.getElementById("email");

const phoneInput =
  document.getElementById("phoneNumber");

const gradeInput =
  document.getElementById("grade");

const streamInput =
  document.getElementById("stream");

const streamContainer =
  document.getElementById("streamContainer");

const sectionInput =
  document.getElementById("section");

const registerBtn =
  document.getElementById("registerBtn");

const registrationError =
  document.getElementById("registrationError");

const registrationMessage =
  document.getElementById("registrationMessage");

const successStudentName =
  document.getElementById("successStudentName");

const successGrade =
  document.getElementById("successGrade");

const successStream =
  document.getElementById("successStream");

const successSection =
  document.getElementById("successSection");

const successRegistrationId =
  document.getElementById("successRegistrationId");

const registerAnotherBtn =
  document.getElementById("registerAnotherBtn");


// 3. POPULATE SECTION OPTIONS

function populateSections() {

  sectionInput.innerHTML =
    '<option value="">Choose Section</option>';

  for (let i = 65; i <= 90; i++) {

    const letter = String.fromCharCode(i);

    const option = document.createElement("option");

    option.value = letter;
    option.textContent = "Section " + letter;

    sectionInput.appendChild(option);

  }

}

populateSections();


// 4. HANDLE GRADE AND STREAM

function updateStreamVisibility() {

  const grade = Number(gradeInput.value);

  if (grade === 11 || grade === 12) {

    streamContainer.style.display = "block";
    streamInput.required = true;

  } else {

    streamContainer.style.display = "none";
    streamInput.required = false;
    streamInput.value = "";

  }

}

gradeInput.addEventListener(
  "change",
  updateStreamVisibility
);

updateStreamVisibility();


// 5. VALIDATION FUNCTIONS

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


// 6. DISPLAY ERROR

function showError(message) {

  registrationError.textContent = message;

  registrationError.style.display = "block";

  registrationError.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}


// 7. CLEAR ERROR

function clearError() {

  registrationError.textContent = "";

  registrationError.style.display = "none";

}


// 8. SUBMIT REGISTRATION

registrationForm.addEventListener(
  "submit",
  async function (event) {

    event.preventDefault();

    clearError();

    // Get form values

    const fullName =
      fullNameInput.value.trim();

    const email =
      emailInput.value.trim().toLowerCase();

    const phoneNumber =
      phoneInput.value.trim();

    const grade =
      Number(gradeInput.value);

    const stream =
      grade >= 11 ? streamInput.value : null;

    const section =
      sectionInput.value;


    // Validate full name

    if (!validateFullName(fullName)) {

      showError(
        "Enter a valid full name using 3–50 English letters."
      );

      return;

    }


    // Validate email

    if (!validateEmail(email)) {

      showError(
        "Please enter a valid email address."
      );

      return;

    }


    // Validate phone

    if (!validatePhone(phoneNumber)) {

      showError(
        "Enter a valid Ethiopian phone number: 09XXXXXXXX, 07XXXXXXXX, +2519XXXXXXXX or +2517XXXXXXXX."
      );

      return;

    }


    // Validate grade

    if (![9, 10, 11, 12].includes(grade)) {

      showError(
        "Please select a valid grade."
      );

      return;

    }


    // Validate stream

    if (
      (grade === 11 || grade === 12) &&
      !["Social", "Natural"].includes(stream)
    ) {

      showError(
        "Please select Social or Natural stream."
      );

      return;

    }


    // Validate section

    if (!/^[A-Z]$/.test(section)) {

      showError(
        "Please select a valid section."
      );

      return;

    }


    // Disable button

    registerBtn.disabled = true;

    registerBtn.textContent = "Submitting...";


    try {

      // 9. SEND DATA TO SUPABASE

      const { data, error } =
        await supabaseClient.rpc(
          "register_student",
          {
            p_full_name: fullName,
            p_email: email,
            p_grade: grade,
            p_stream: stream,
            p_section: section,
            p_phone_number: phoneNumber
          }
        );


      if (error) {

        throw error;

      }


      // 10. GET REGISTRATION ID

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


      if (!registrationId) {

        throw new Error(
          "Registration was submitted, but the registration ID was not returned. Please contact the school administrator before submitting again."
        );

      }


      // 11. DISPLAY SUCCESS INFORMATION

      successStudentName.textContent = fullName;

      successGrade.textContent = grade;

      successStream.textContent =
        stream || "Not applicable";

      successSection.textContent = section;

      successRegistrationId.textContent =
        registrationId;


      // 12. SHOW SUCCESS MESSAGE

      registrationForm.style.display = "none";

      registrationMessage.style.display = "block";

      registrationMessage.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    } catch (error) {

      console.error(
        "Registration error:",
        error
      );

      const message =
        error.message || "Unknown error";

      if (
        message.toLowerCase().includes("duplicate") ||
        message.toLowerCase().includes("already exists")
      ) {

        showError(
          "This email or registration information may already exist. Please check your details."
        );

      } else {

        showError(
          "Registration failed: " + message
        );

      }

    } finally {

      // 13. RESTORE BUTTON

      registerBtn.disabled = false;

      registerBtn.textContent =
        "Submit Registration";

    }

  }
);


// 14. REGISTER ANOTHER STUDENT

registerAnotherBtn.addEventListener(
  "click",
  function () {

    registrationForm.reset();

    clearError();

    registrationMessage.style.display = "none";

    registrationForm.style.display = "block";

    updateStreamVisibility();

    registrationForm.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }
);


// 15. INITIAL PAGE STATE

registrationMessage.style.display = "none";

registrationError.style.display = "none";

console.log(
  "Dedu Secondary School Registration System Ready."
);
