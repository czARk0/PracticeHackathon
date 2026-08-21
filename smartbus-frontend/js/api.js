/* ==========================================================================
   SmartBus - API Service Layer (api.js)
   
   HOW THIS WORKS:
   1. Primary: Communicates with the live Express backend at http://localhost:5000/api
   2. Fallback: If backend is unreachable or offline, seamlessly falls back to MOCK_DATA.
   ========================================================================== */

const SmartBusAPI = {
  // Base backend URL
  BASE_URL: "http://localhost:5000/api",

  /**
   * 1. Multi-Role Authentication (Student, Driver, Admin)
   * @param {Object} credentials - { role, rollNo, email, driverId, adminId, identifier, password }
   */
  async loginUser(credentials) {
    try {
      const response = await fetch(`${this.BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      });
      return await response.json();
    } catch (error) {
      console.warn("Backend unavailable, falling back to local demo authentication:", error);
      return this._fallbackLogin(credentials);
    }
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
    try {
      const response = await fetch(`${this.BASE_URL}/student/profile`);
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Profile request failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, falling back to mock student profile:", error);
      const user = Auth.getLoggedInUser() || (typeof MOCK_DATA !== "undefined" ? MOCK_DATA.student : null);
      return { success: true, data: user };
    }
  },

  /**
   * 4. Get Logged-in Driver Profile & Assigned Bus Telemetry
   */
  async getDriverDashboardData(driverId = "DRV-882") {
    try {
      const response = await fetch(`${this.BASE_URL}/driver/dashboard`);
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Driver dashboard request failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, falling back to mock driver dashboard data:", error);
      if (typeof MOCK_DATA !== "undefined") {
        const driver = MOCK_DATA.driverAccount;
        const bus = MOCK_DATA.buses[driver.assignedBusId] || MOCK_DATA.buses["BUS-24"];
        const route = MOCK_DATA.routes[driver.assignedRouteId] || MOCK_DATA.routes["ROUTE-4B"];
        return {
          success: true,
          data: { driver, bus, route }
        };
      }
      return { success: false, message: "Driver data unavailable" };
    }
  },

  /**
   * 5. Get Admin Control Center Dashboard Data
   */
  async getAdminDashboardData() {
    try {
      const response = await fetch(`${this.BASE_URL}/admin/dashboard`);
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Admin dashboard request failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, falling back to mock admin dashboard data:", error);
      if (typeof MOCK_DATA !== "undefined") {
        return {
          success: true,
          data: {
            admin: MOCK_DATA.adminAccount,
            stats: MOCK_DATA.adminStats,
            fleet: MOCK_DATA.adminFleet,
            alerts: MOCK_DATA.adminAlerts,
            routes: MOCK_DATA.routes
          }
        };
      }
      return { success: false, message: "Admin data unavailable" };
    }
  },

  /**
   * 6. Get Live Telemetry for a specific bus
   */
  async getLiveBusData(busId) {
    try {
      const response = await fetch(`${this.BASE_URL}/buses/${encodeURIComponent(busId)}`);
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Bus telemetry request failed with status: ${response.status}`);
    } catch (error) {
      console.warn(`Backend unavailable, falling back to mock bus data for ${busId}:`, error);
      if (typeof MOCK_DATA !== "undefined") {
        const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
        return bus ? { success: true, data: bus } : { success: false, message: "Bus not found" };
      }
      return { success: false, message: "Bus data unavailable" };
    }
  },

  /**
   * 7. Get Route and Stop Sequence
   */
  async getRouteDetails(routeId) {
    try {
      const response = await fetch(`${this.BASE_URL}/routes/${encodeURIComponent(routeId)}`);
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Route details request failed with status: ${response.status}`);
    } catch (error) {
      console.warn(`Backend unavailable, falling back to mock route data for ${routeId}:`, error);
      if (typeof MOCK_DATA !== "undefined") {
        const route = MOCK_DATA.routes[routeId] || MOCK_DATA.routes["ROUTE-4B"];
        return route ? { success: true, data: route } : { success: false, message: "Route not found" };
      }
      return { success: false, message: "Route data unavailable" };
    }
  },

  /**
   * 8. Update Bus Passenger Occupancy (from Driver Dashboard)
   */
  async updateBusOccupancy(busId, newCount) {
    try {
      const response = await fetch(`${this.BASE_URL}/buses/${encodeURIComponent(busId)}/occupancy`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupancy: newCount })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Bus occupancy update failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, applying fallback occupancy update:", error);
      if (typeof MOCK_DATA !== "undefined") {
        const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
        if (bus) {
          bus.currentOccupancy = Math.max(0, Math.min(bus.capacity, newCount));
          return { success: true, occupancy: bus.currentOccupancy };
        }
      }
      return { success: false, message: "Bus not found" };
    }
  },

  /**
   * 9. Update Trip Status (from Driver Dashboard)
   */
  async updateTripStatus(busId, newStatus) {
    try {
      const response = await fetch(`${this.BASE_URL}/buses/${encodeURIComponent(busId)}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Trip status update failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, applying fallback trip status update:", error);
      if (typeof MOCK_DATA !== "undefined") {
        const bus = MOCK_DATA.buses[busId] || MOCK_DATA.buses["BUS-24"];
        if (bus) {
          bus.tripStatus = newStatus;
          bus.statusDetail = newStatus === "Active" ? "On Schedule" : newStatus;
          return { success: true, tripStatus: bus.tripStatus };
        }
      }
      return { success: false, message: "Bus not found" };
    }
  },

  /**
   * 10. Update Student Boarding Stop Preference
   */
  async updateStudentStop(newStopId, newStopName) {
    try {
      const response = await fetch(`${this.BASE_URL}/student/stop`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stopId: newStopId, stopName: newStopName })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error(`Student stop update failed with status: ${response.status}`);
    } catch (error) {
      console.warn("Backend unavailable, applying fallback student stop update:", error);
      if (typeof MOCK_DATA !== "undefined" && MOCK_DATA.student) {
        MOCK_DATA.student.assignedStopId = newStopId;
        if (newStopName) MOCK_DATA.student.assignedStopName = newStopName;
        return { success: true, message: "Stop updated successfully" };
      }
      return { success: false, message: "Failed to update stop" };
    }
  },

  /**
   * Private: Fallback authentication using local MOCK_DATA
   */
  _fallbackLogin(credentials) {
    const role = (credentials.role || "student").toLowerCase();
    const password = (credentials.password || "").trim();

    if (typeof MOCK_DATA === "undefined") {
      return { success: false, message: "Mock data not available" };
    }

    if (role === "student") {
      const student = MOCK_DATA.student;
      const inputRoll = (credentials.rollNo || credentials.identifier || "").trim().toLowerCase();
      const inputEmail = (credentials.email || "").trim().toLowerCase();
      const rollMatches = inputRoll === student.rollNo.toLowerCase() || inputRoll === student.id.toLowerCase();
      const emailMatches = inputEmail === student.email.toLowerCase();
      const passwordMatches = password === student.password;

      if ((rollMatches || emailMatches) && passwordMatches) {
        return {
          success: true,
          role: "student",
          redirectUrl: "dashboard.html",
          data: student,
          message: `Student login successful! Welcome back, ${student.name}`
        };
      }
      return {
        success: false,
        message: "Invalid Student credentials. Use Roll No: 24CS108 and Password: password123"
      };
    }

    if (role === "driver") {
      const driver = MOCK_DATA.driverAccount;
      const inputDriverId = (credentials.driverId || credentials.identifier || "").trim().toUpperCase();
      const idMatches = inputDriverId === driver.driverId || inputDriverId === driver.id;
      const passwordMatches = password === driver.password;

      if (idMatches && passwordMatches) {
        return {
          success: true,
          role: "driver",
          redirectUrl: "driver.html",
          data: driver,
          message: `Driver login successful! Welcome, ${driver.name}`
        };
      }
      return {
        success: false,
        message: "Invalid Driver credentials. Use Driver ID: DRV-882 and Password: driver123"
      };
    }

    if (role === "admin") {
      const admin = MOCK_DATA.adminAccount;
      const inputAdminId = (credentials.adminId || credentials.identifier || "").trim().toUpperCase();
      const idMatches = inputAdminId === admin.adminId || inputAdminId === admin.id;
      const passwordMatches = password === admin.password;

      if (idMatches && passwordMatches) {
        return {
          success: true,
          role: "admin",
          redirectUrl: "admin.html",
          data: admin,
          message: `Admin login successful! Welcome, ${admin.name}`
        };
      }
      return {
        success: false,
        message: "Invalid Admin credentials. Use Admin ID: ADMIN001 and Password: admin123"
      };
    }

    return {
      success: false,
      message: `Invalid role '${role}'`
    };
  }
};
