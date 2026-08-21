/* ==========================================================================
   SmartBus - Authentication & Session Helper (auth.js)
   Manages client session storage, role persistence, and access control.
   ========================================================================== */

const Auth = {
  SESSION_KEY: "smartbus_active_user",
  ROLE_KEY: "smartbus_active_role",
  REMEMBER_KEY: "smartbus_remembered_identifier",

  /**
   * Save user session after successful login and redirect to appropriate dashboard
   */
  login(userData, remember = false, customRedirect = null) {
    const role = userData.role || "student";
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(userData));
    localStorage.setItem(this.ROLE_KEY, role);

    const identifier = userData.rollNo || userData.driverId || userData.adminId || userData.id;
    if (remember && identifier) {
      localStorage.setItem(this.REMEMBER_KEY, identifier);
    } else {
      localStorage.removeItem(this.REMEMBER_KEY);
    }

    // Role-based destination redirection
    if (customRedirect) {
      window.location.href = customRedirect;
    } else if (role === "driver") {
      window.location.href = "driver.html";
    } else if (role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "dashboard.html";
    }
  },

  /**
   * Get previously remembered identifier (if any)
   */
  getRememberedIdentifier() {
    return localStorage.getItem(this.REMEMBER_KEY) || "";
  },

  /**
   * Get current logged-in user object
   */
  getLoggedInUser() {
    const session = localStorage.getItem(this.SESSION_KEY);
    if (!session) return null;
    try {
      return JSON.parse(session);
    } catch (e) {
      return null;
    }
  },

  /**
   * Get current logged-in user role
   */
  getLoggedInRole() {
    return localStorage.getItem(this.ROLE_KEY) || "student";
  },

  /**
   * Protect Student Dashboard
   */
  requireAuth() {
    const user = this.getLoggedInUser();
    if (!user || user.role !== "student") {
      // Default to demo student if not logged in
      const defaultStudent = MOCK_DATA.student;
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(defaultStudent));
      localStorage.setItem(this.ROLE_KEY, "student");
      return defaultStudent;
    }
    return user;
  },

  /**
   * Protect Driver Dashboard
   */
  requireDriverAuth() {
    const user = this.getLoggedInUser();
    if (!user || user.role !== "driver") {
      // Default to demo driver if accessing directly
      const defaultDriver = MOCK_DATA.driverAccount;
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(defaultDriver));
      localStorage.setItem(this.ROLE_KEY, "driver");
      return defaultDriver;
    }
    return user;
  },

  /**
   * Protect Admin Dashboard
   */
  requireAdminAuth() {
    const user = this.getLoggedInUser();
    if (!user || user.role !== "admin") {
      // Default to demo admin if accessing directly
      const defaultAdmin = MOCK_DATA.adminAccount;
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(defaultAdmin));
      localStorage.setItem(this.ROLE_KEY, "admin");
      return defaultAdmin;
    }
    return user;
  },

  /**
   * Logout user, clear session, and redirect to login
   */
  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    window.location.href = "index.html";
  }
};
