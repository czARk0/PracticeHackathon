/**
 * SmartBus Frontend-to-Backend Integration Verification Script
 * Validates all methods in smartbus-frontend/js/api.js against the live Express backend (http://localhost:5000/api).
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const sandbox = {
  console,
  fetch,
  setTimeout,
  clearTimeout,
  window: {},
  document: {}
};
vm.createContext(sandbox);

// 1. Run mockData.js
const mockDataCode = fs.readFileSync(path.join(__dirname, "js", "mockData.js"), "utf8");
sandbox.MOCK_DATA = vm.runInContext(mockDataCode + "\nMOCK_DATA;", sandbox);

// 2. Mock Auth object
sandbox.Auth = {
  getLoggedInUser: () => sandbox.MOCK_DATA.student
};

// 3. Run api.js
const apiCode = fs.readFileSync(path.join(__dirname, "js", "api.js"), "utf8");
const SmartBusAPI = vm.runInContext(apiCode + "\nSmartBusAPI;", sandbox);

async function runIntegrationTests() {
  console.log("==================================================");
  console.log("FRONTEND-TO-BACKEND INTEGRATION TEST SUITE");
  console.log("Target Backend:", SmartBusAPI.BASE_URL);
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ FAIL: ${name}`);
      console.error(`   Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Student Login via API
  await test("SmartBusAPI.loginUser() - Student Login", async () => {
    const res = await SmartBusAPI.loginUser({
      role: "student",
      rollNo: "24CS108",
      password: "password123"
    });
    if (!res.success || res.role !== "student" || res.redirectUrl !== "dashboard.html") {
      throw new Error(`Invalid student login response: ${JSON.stringify(res)}`);
    }
  });

  // 2. Student Login Helper
  await test("SmartBusAPI.loginStudent() - Student Helper Method", async () => {
    const res = await SmartBusAPI.loginStudent({
      identifier: "24CS108",
      password: "password123"
    });
    if (!res.success || res.role !== "student") {
      throw new Error(`Student login helper failed: ${JSON.stringify(res)}`);
    }
  });

  // 3. Driver Login via API
  await test("SmartBusAPI.loginUser() - Driver Login", async () => {
    const res = await SmartBusAPI.loginUser({
      role: "driver",
      driverId: "DRV-882",
      password: "driver123"
    });
    if (!res.success || res.role !== "driver" || res.redirectUrl !== "driver.html") {
      throw new Error(`Invalid driver login response: ${JSON.stringify(res)}`);
    }
  });

  // 4. Admin Login via API
  await test("SmartBusAPI.loginUser() - Admin Login", async () => {
    const res = await SmartBusAPI.loginUser({
      role: "admin",
      adminId: "ADMIN001",
      password: "admin123"
    });
    if (!res.success || res.role !== "admin" || res.redirectUrl !== "admin.html") {
      throw new Error(`Invalid admin login response: ${JSON.stringify(res)}`);
    }
  });

  // 5. Get Student Profile
  await test("SmartBusAPI.getStudentProfile() - Live Student Profile", async () => {
    const res = await SmartBusAPI.getStudentProfile();
    if (!res.success || !res.data || res.data.rollNo !== "24CS108") {
      throw new Error(`Failed to fetch student profile: ${JSON.stringify(res)}`);
    }
  });

  // 6. Get Driver Dashboard Data
  await test("SmartBusAPI.getDriverDashboardData() - Live Driver Telemetry & Route", async () => {
    const res = await SmartBusAPI.getDriverDashboardData("DRV-882");
    if (!res.success || !res.data.driver || !res.data.bus || !res.data.route) {
      throw new Error(`Failed to fetch driver dashboard: ${JSON.stringify(res)}`);
    }
    if (res.data.bus.id !== "BUS-24" || res.data.route.id !== "ROUTE-4B") {
      throw new Error(`Incorrect driver dashboard payload: ${JSON.stringify(res.data)}`);
    }
  });

  // 7. Get Admin Dashboard Data
  await test("SmartBusAPI.getAdminDashboardData() - Live Admin Control Center Data", async () => {
    const res = await SmartBusAPI.getAdminDashboardData();
    if (!res.success || !res.data.admin || !res.data.stats || !Array.isArray(res.data.fleet) || !Array.isArray(res.data.alerts) || !res.data.routes) {
      throw new Error(`Failed to fetch admin dashboard: ${JSON.stringify(res)}`);
    }
  });

  // 8. Get Live Bus Data
  await test("SmartBusAPI.getLiveBusData() - Specific Bus Telemetry", async () => {
    const res = await SmartBusAPI.getLiveBusData("BUS-24");
    if (!res.success || !res.data || res.data.id !== "BUS-24") {
      throw new Error(`Failed to fetch live bus data: ${JSON.stringify(res)}`);
    }
  });

  // 9. Get Route Details
  await test("SmartBusAPI.getRouteDetails() - Route Stop Sequence", async () => {
    const res = await SmartBusAPI.getRouteDetails("ROUTE-4B");
    if (!res.success || !res.data || !Array.isArray(res.data.stops)) {
      throw new Error(`Failed to fetch route details: ${JSON.stringify(res)}`);
    }
  });

  // 10. Update Bus Occupancy
  await test("SmartBusAPI.updateBusOccupancy() - Update Passenger Count", async () => {
    const res = await SmartBusAPI.updateBusOccupancy("BUS-24", 36);
    if (!res.success || res.occupancy !== 36) {
      throw new Error(`Failed to update occupancy: ${JSON.stringify(res)}`);
    }
  });

  // 11. Update Trip Status
  await test("SmartBusAPI.updateTripStatus() - Update Bus Trip Status", async () => {
    const res = await SmartBusAPI.updateTripStatus("BUS-24", "Active");
    if (!res.success || res.tripStatus !== "Active") {
      throw new Error(`Failed to update trip status: ${JSON.stringify(res)}`);
    }
  });

  // 12. Update Student Stop
  await test("SmartBusAPI.updateStudentStop() - Update Boarding Stop Preference", async () => {
    const res = await SmartBusAPI.updateStudentStop("STOP-03", "Sector 2 Park");
    if (!res.success) {
      throw new Error(`Failed to update student stop: ${JSON.stringify(res)}`);
    }
  });

  // 13. Offline Fallback verification
  await test("SmartBusAPI Offline Fallback - Graceful degradation when base URL is invalid", async () => {
    const originalUrl = SmartBusAPI.BASE_URL;
    SmartBusAPI.BASE_URL = "http://localhost:59999/api"; // Non-existent port
    try {
      const fallbackLogin = await SmartBusAPI.loginUser({
        role: "student",
        rollNo: "24CS108",
        password: "password123"
      });
      if (!fallbackLogin.success) {
        throw new Error("Fallback login failed when backend offline");
      }
      const fallbackProfile = await SmartBusAPI.getStudentProfile();
      if (!fallbackProfile.success || !fallbackProfile.data) {
        throw new Error("Fallback profile fetch failed when backend offline");
      }
    } finally {
      SmartBusAPI.BASE_URL = originalUrl;
    }
  });

  console.log("\n==================================================");
  console.log(`INTEGRATION TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runIntegrationTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
