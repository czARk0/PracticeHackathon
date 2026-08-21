/* ==========================================================================
   SmartBus - Multi-Role Login Controller (login.js)
   Handles role selection tabs, client-side validation, password visibility,
   and mock authentication for Student, Driver, and Admin.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  let selectedRole = "student";

  const roleTabs = document.querySelectorAll(".role-tab-btn");
  const loginHeading = document.getElementById("loginHeading");
  const loginSubheading = document.getElementById("loginSubheading");
  const identifierLabel = document.getElementById("identifierLabel");
  const identifierInput = document.getElementById("identifierInput");
  const identifierHelp = document.getElementById("identifierHelp");
  const emailGroup = document.getElementById("emailGroup");
  const emailInput = document.getElementById("emailInput");
  const passwordInput = document.getElementById("passwordInput");
  const rememberMeCheckbox = document.getElementById("rememberMeCheckbox");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const submitBtn = document.getElementById("submitBtn");
  const alertBox = document.getElementById("loginAlert");
  const autofillBtn = document.getElementById("autofillDemoBtn");
  const demoTitle = document.getElementById("demoAccountTitle");
  const demoDetails = document.getElementById("demoAccountDetails");
  const loginForm = document.getElementById("loginForm");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");

  // 1. Role Tabs Switching
  roleTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      roleTabs.forEach(t => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      selectedRole = tab.dataset.role;
      updateRoleFormUI(selectedRole);
      hideAlert();
      clearInputErrors();
    });
  });

  function updateRoleFormUI(role) {
    if (role === "student") {
      loginHeading.textContent = "Student Portal Login";
      loginSubheading.textContent = "Track your assigned college bus in real-time.";
      identifierLabel.textContent = "Student Roll Number / College ID";
      identifierInput.placeholder = "e.g. 24CS108";
      identifierHelp.textContent = "Enter your university roll number or student ID.";
      emailGroup.style.display = "block";
      demoTitle.textContent = "⚡ Demo Student Account:";
      demoDetails.innerHTML = `
        <div>• Roll No: <span class="credential-chip">24CS108</span></div>
        <div>• Email: <span class="credential-chip">alex.johnson@college.edu</span></div>
        <div>• Password: <span class="credential-chip">password123</span></div>
      `;
    } 
    else if (role === "driver") {
      loginHeading.textContent = "Driver Transit Portal";
      loginSubheading.textContent = "Manage active trip, route progress, and live occupancy.";
      identifierLabel.textContent = "Driver ID";
      identifierInput.placeholder = "e.g. DRV-882";
      identifierHelp.textContent = "Enter your verified Transport Staff Driver ID.";
      emailGroup.style.display = "none";
      demoTitle.textContent = "⚡ Demo Driver Account:";
      demoDetails.innerHTML = `
        <div>• Driver ID: <span class="credential-chip">DRV-882</span></div>
        <div>• Assigned Bus: <span class="credential-chip">Bus 24</span></div>
        <div>• Password: <span class="credential-chip">driver123</span></div>
      `;
    } 
    else if (role === "admin") {
      loginHeading.textContent = "Admin Control Center";
      loginSubheading.textContent = "Full transport fleet oversight, live telemetry & dispatch.";
      identifierLabel.textContent = "Admin ID / Username";
      identifierInput.placeholder = "e.g. ADMIN001";
      identifierHelp.textContent = "Enter authorized Transport Department credentials.";
      emailGroup.style.display = "none";
      demoTitle.textContent = "⚡ Demo Admin Account:";
      demoDetails.innerHTML = `
        <div>• Admin ID: <span class="credential-chip">ADMIN001</span></div>
        <div>• Role: <span class="credential-chip">Chief Transport Officer</span></div>
        <div>• Password: <span class="credential-chip">admin123</span></div>
      `;
    }
  }

  // 2. Show / Hide Password Toggle
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", () => {
      const isPassword = passwordInput.getAttribute("type") === "password";
      passwordInput.setAttribute("type", isPassword ? "text" : "password");
      togglePasswordBtn.textContent = isPassword ? "🙈" : "👁️";
      togglePasswordBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
      passwordInput.focus();
    });
  }

  // 3. Quick Demo Auto-Fill Button
  if (autofillBtn) {
    autofillBtn.addEventListener("click", () => {
      if (selectedRole === "student") {
        identifierInput.value = MOCK_DATA.student.rollNo;
        if (emailInput) emailInput.value = MOCK_DATA.student.email;
        passwordInput.value = MOCK_DATA.student.password;
      } else if (selectedRole === "driver") {
        identifierInput.value = MOCK_DATA.driverAccount.driverId;
        passwordInput.value = MOCK_DATA.driverAccount.password;
      } else if (selectedRole === "admin") {
        identifierInput.value = MOCK_DATA.adminAccount.adminId;
        passwordInput.value = MOCK_DATA.adminAccount.password;
      }
      hideAlert();
      clearInputErrors();
    });
  }

  // 4. Help / Forgot Password Handler
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", (e) => {
      e.preventDefault();
      showAlert(
        "ℹ️ Transport Helpdesk: Contact Room 102 (Admin Block) or call helpline 080-2345-6789 for credential reset.",
        "info"
      );
    });
  }

  // 5. Form Submission & Client-Side Validation
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      hideAlert();
      clearInputErrors();

      const identifier = identifierInput ? identifierInput.value.trim() : "";
      const email = (emailInput && selectedRole === "student") ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value.trim() : "";
      const remember = rememberMeCheckbox ? rememberMeCheckbox.checked : false;

      let hasError = false;

      if (!identifier) {
        showInputError(identifierInput);
        showAlert(`Please enter your ${identifierLabel.textContent}.`, "error");
        hasError = true;
      }

      if (!password) {
        showInputError(passwordInput);
        if (!hasError) showAlert("Please enter your password.", "error");
        hasError = true;
      }

      if (hasError) return;

      // Loading state
      setLoadingState(true);

      try {
        const response = await SmartBusAPI.loginUser({
          role: selectedRole,
          identifier: identifier,
          rollNo: identifier,
          driverId: identifier,
          adminId: identifier,
          email: email,
          password: password
        });

        if (response.success) {
          showAlert(response.message || "Login successful! Redirecting...", "success");
          
          setTimeout(() => {
            Auth.login(response.data, remember, response.redirectUrl);
          }, 350);

        } else {
          setLoadingState(false);
          showAlert(response.message, "error");
          showInputError(identifierInput);
          showInputError(passwordInput);
        }

      } catch (error) {
        setLoadingState(false);
        showAlert("An unexpected error occurred during login. Please try again.", "error");
        console.error("Login error:", error);
      }
    });
  }

  // --- Helper Functions ---
  function showAlert(message, type = "error") {
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `form-alert show ${type === "success" ? "form-alert-success" : "form-alert-error"}`;
    if (type === "info") {
      alertBox.className = "form-alert show";
      alertBox.style.backgroundColor = "var(--primary-light)";
      alertBox.style.borderColor = "#bfdbfe";
      alertBox.style.color = "var(--primary-dark)";
    }
  }

  function hideAlert() {
    if (!alertBox) return;
    alertBox.className = "form-alert";
    alertBox.style.display = "none";
  }

  function showInputError(inputEl) {
    if (inputEl) inputEl.classList.add("input-error");
  }

  function clearInputErrors() {
    if (identifierInput) identifierInput.classList.remove("input-error");
    if (emailInput) emailInput.classList.remove("input-error");
    if (passwordInput) passwordInput.classList.remove("input-error");
  }

  function setLoadingState(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    if (isLoading) {
      submitBtn.dataset.originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = `<span>⏳</span> Authenticating...`;
    } else {
      submitBtn.innerHTML = submitBtn.dataset.originalText || "Sign In to SmartBus →";
    }
  }
});
