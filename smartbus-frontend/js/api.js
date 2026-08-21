/* ==========================================================================
   SmartBus - API Service Layer (api.js)
   
   HOW THIS WORKS:
   1. During hackathon: Resolves mock data for STUDENT, DRIVER, and ADMIN.
   2. When backend is ready: Replace the mock return with standard `fetch()`.
   Your HTML and UI JavaScript code will NOT need to change at all!
   ========================================================================== */

const SmartBusAPI = {
  // Base backend URL placeholder (when backend is running)
  BASE_URL: "http://localhost:5000/api",

  /**
   * 1. Multi-Role Authentication (Student, Driver, Admin)
   * @param {Object} credentials - { role, rollNo, email, driverId, adminId, identifier, password }
   */
  async loginUser(credentials) {
    // --- REAL BACKEND CODE (UNCOMMENT WHEN BACKEND IS READY): ---
    /*
    try {
      const response = await fetch(`${this.BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      });
      return await response.json();
    } catch (error) {
      return { success: false, message: "Server connection failed. Is the backend running?" };
    }
    */

    return new Promise((resolve) => {
      setTimeout(() => {
        const role = (credentials.role || "student").toLowerCase();
        const password = (credentials.password || "").trim();

        if (role === "student") {
          const student = MOCK_DATA.student;
          const inputRoll = (credentials.rollNo || credentials.identifier || "").trim().toLowerCase();
          const inputEmail = (credentials.email || "").trim().toLowerCase();

          const rollMatches = inputRoll === student.rollNo.toLowerCase() || inputRoll === student.id.toLowerCase();
          const emailMatches = inputEmail === student.email.toLowerCase();
          const passwordMatches = password === student.password;

          if ((rollMatches || emailMatches) && passwordMatches) {
            resolve({
              success: true,
              role: "student",
              redirectUrl: "dashboard.html",
              data: student,
              message: "Student login successful! Welcome back, " + student.name
            });
          } else {
            resolve({
              success: false,
              message: "Invalid Student credentials. Use Roll No: 24CS108 and Password: password123"
            });
          }
        } 
        else if (role === "driver") {
          const driver = MOCK_DATA.driverAccount;
          const inputDriverId = (credentials.driverId || credentials.identifier || "").trim().toUpperCase();
          const idMatches = inputDriverId === driver.driverId || inputDriverId === driver.id;
          const passwordMatches = password === driver.password;

          if (idMatches && passwordMatches) {
            resolve({
              success: true,
              role: "driver",
              redirectUrl: "driver.html",
              data: driver,
              message: "Driver login successful! Welcome, " + driver.name
            });
          } else {
            resolve({
              success: false,
              message: "Invalid Driver credentials. Use Driver ID: DRV-882 and Password: driver123"
            });
          }
        } 
        else if (role === "admin") {
          const admin = MOCK_DATA.adminAccount;
          const inputAdminId = (credentials.adminId || credentials.identifier || "").trim().toUpperCase();
          const idMatches = inputAdminId === admin.adminId || inputAdminId === admin.id;
          const passwordMatches = password === admin.password;

          if (idMatches && passwordMatches) {
            resolve({
              success: true,
              role: "admin",
              redirectUrl: "admin.html",
              data: admin,
              message: "Admin login successful! Welcome, " + admin.name
            });
          } else {
            resolve({
              success: false,
              message: "Invalid Admin credentials. Use Admin ID: ADMIN001 and Password: admin123"
            });
          }
        }
      }, 300);
    });
  },

  /**
   * 2. Backward-compatible student login helper
   */
  async loginStudent(credentials) {
    return this.loginUser({ ...credentials, role: "student" });
  },

  /**
   * 3. Get Logged-in Student Profile
   */
  async getStudentProfile() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = Auth.getLoggedInUser() || MOCK_DATA.student;
        resolve({ success: true, data: user });
      }, 60);
    });
  },

  /**
   * 4. Get Logged-in Driver Profile & Assigned Bus Telemetry
   */
  async getDriverDashboardData(driverId = "DRV-882") {
    return new Promise((resolve) => {
      setTimeout(() => {
        const driver = MOCK_DATA.driverAccount;
        const bus = MOCK_DATA.buses[driver.assignedBusId] || MOCK_DATA.buses["BUS-24"];
        const route = MOCK_DATA.routes[driver.assignedRouteId] || MOCK_DATA.routes["ROUTE-4B"];
        resolve({
          success: true,
          data: {
            driver,
            bus,
            route
          }
        });
      }, 80);
    });
  },

  /**
   * 5. Get Admin Control Center Dashboard Data
   */
  async getAdminDashboardData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            admin: MOCK_DATA.adminAccount,
            stats: MOCK_DATA.adminStats,
            fleet: MOCK_DATA.adminFleet,
            alerts: MOCK_DATA.adminAlerts,
            routes: MOCK_DATA.routes
          }
        });
      }, 80);
    });
  },

  /**
   * 6. Get Live Telemetry for a specific bus
   */
  async getLiveBusData(busId) {
    return new Promise((resolve) => {
      const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
      if (bus) {
        resolve({ success: true, data: bus });
      } else {
        resolve({ success: false, message: "Bus not found" });
      }
    });
  },

  /**
   * 7. Get Route and Stop Sequence
   */
  async getRouteDetails(routeId) {
    return new Promise((resolve) => {
      const route = MOCK_DATA.routes[routeId] || MOCK_DATA.routes["ROUTE-4B"];
      if (route) {
        resolve({ success: true, data: route });
      } else {
        resolve({ success: false, message: "Route not found" });
      }
    });
  },

  /**
   * 8. Update Bus Passenger Occupancy (from Driver Dashboard)
   */
  async updateBusOccupancy(busId, newCount) {
    return new Promise((resolve) => {
      const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
      if (bus) {
        bus.currentOccupancy = Math.max(0, Math.min(bus.capacity, newCount));
        resolve({ success: true, occupancy: bus.currentOccupancy });
      } else {
        resolve({ success: false, message: "Bus not found" });
      }
    });
  },

  /**
   * 9. Update Trip Status (from Driver Dashboard)
   */
  async updateTripStatus(busId, newStatus) {
    return new Promise((resolve) => {
      const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
      if (bus) {
        bus.tripStatus = newStatus;
        bus.statusDetail = newStatus === "Active" ? "On Schedule" : newStatus;
        resolve({ success: true, tripStatus: bus.tripStatus });
      } else {
        resolve({ success: false, message: "Bus not found" });
      }
    });
  },

  /**
   * 10. Update Student Boarding Stop Preference
   */
  async updateStudentStop(newStopId, newStopName) {
    return new Promise((resolve) => {
      MOCK_DATA.student.assignedStopId = newStopId;
      if (newStopName) MOCK_DATA.student.assignedStopName = newStopName;
      resolve({ success: true, message: "Stop updated successfully" });
    });
  }
};
