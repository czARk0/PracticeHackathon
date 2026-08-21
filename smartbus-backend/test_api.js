const http = require("http");

function request(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : {}
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data
          });
        }
      });
    });

    req.on("error", (err) => reject(err));

    if (postData) {
      req.write(typeof postData === "string" ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log("==================================================");
  console.log("SMARTBUS BACKEND API TEST SUITE");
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

  // 1. Root
  await test("GET / -> 200 with SmartBus running message", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/", method: "GET" });
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.body.success || res.body.message !== "SmartBus backend is running!") {
      throw new Error(`Unexpected body: ${JSON.stringify(res.body)}`);
    }
  });

  // 2. Health
  await test("GET /api/health -> 200 with API healthy message", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/health", method: "GET" });
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.body.success || res.body.message !== "API is healthy") {
      throw new Error(`Unexpected body: ${JSON.stringify(res.body)}`);
    }
  });

  // 3. Auth - Student Login
  await test("POST /api/auth/login -> Student login (rollNo)", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" }
      },
      { role: "student", rollNo: "24CS108", password: "password123" }
    );
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.body.success || res.body.role !== "student" || res.body.redirectUrl !== "dashboard.html") {
      throw new Error(`Unexpected response: ${JSON.stringify(res.body)}`);
    }
    if (!res.body.data || res.body.data.name !== "Alex") {
      throw new Error(`Invalid student data returned: ${JSON.stringify(res.body.data)}`);
    }
  });

  // 4. Auth - Student Login with email
  await test("POST /api/auth/login -> Student login (email)", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" }
      },
      { role: "student", email: "alex.johnson@college.edu", password: "password123" }
    );
    if (res.statusCode !== 200 || !res.body.success) {
      throw new Error(`Student email login failed: ${JSON.stringify(res.body)}`);
    }
  });

  // 5. Auth - Driver Login
  await test("POST /api/auth/login -> Driver login", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" }
      },
      { role: "driver", driverId: "DRV-882", password: "driver123" }
    );
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.body.success || res.body.role !== "driver" || res.body.redirectUrl !== "driver.html") {
      throw new Error(`Unexpected response: ${JSON.stringify(res.body)}`);
    }
    if (!res.body.data || res.body.data.name !== "Rajesh Kumar") {
      throw new Error(`Invalid driver data returned: ${JSON.stringify(res.body.data)}`);
    }
  });

  // 6. Auth - Admin Login
  await test("POST /api/auth/login -> Admin login", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" }
      },
      { role: "admin", adminId: "ADMIN001", password: "admin123" }
    );
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.body.success || res.body.role !== "admin" || res.body.redirectUrl !== "admin.html") {
      throw new Error(`Unexpected response: ${JSON.stringify(res.body)}`);
    }
    if (!res.body.data || res.body.data.name !== "Dr. K. Sharma") {
      throw new Error(`Invalid admin data returned: ${JSON.stringify(res.body.data)}`);
    }
  });

  // 7. Auth - Invalid Login
  await test("POST /api/auth/login -> Invalid credentials returns 401", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" }
      },
      { role: "student", rollNo: "24CS108", password: "wrongpassword" }
    );
    if (res.statusCode !== 401 || res.body.success !== false) {
      throw new Error(`Expected 401 with success:false, got ${res.statusCode}`);
    }
  });

  // 8. Student Profile
  await test("GET /api/student/profile -> 200 with student profile", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/student/profile", method: "GET" });
    if (res.statusCode !== 200 || !res.body.success || !res.body.data) {
      throw new Error(`Failed to get student profile: ${JSON.stringify(res.body)}`);
    }
  });

  // 9. Update Student Stop
  await test("PUT /api/student/stop -> Update student stop", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/student/stop",
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      },
      { stopId: "STOP-02", stopName: "Silk Board Junction" }
    );
    if (res.statusCode !== 200 || !res.body.success) {
      throw new Error(`Failed to update student stop: ${JSON.stringify(res.body)}`);
    }
    if (res.body.data.assignedStopId !== "STOP-02") {
      throw new Error(`assignedStopId not updated: ${res.body.data.assignedStopId}`);
    }
  });

  // 10. Driver Dashboard
  await test("GET /api/driver/dashboard -> 200 with driver, bus, and route data", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/driver/dashboard", method: "GET" });
    if (res.statusCode !== 200 || !res.body.success || !res.body.data.driver || !res.body.data.bus || !res.body.data.route) {
      throw new Error(`Invalid driver dashboard response: ${JSON.stringify(res.body)}`);
    }
  });

  // 11. Bus Telemetry
  await test("GET /api/buses/BUS-24 -> 200 with bus details", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/buses/BUS-24", method: "GET" });
    if (res.statusCode !== 200 || !res.body.success || res.body.data.id !== "BUS-24") {
      throw new Error(`Failed to get bus: ${JSON.stringify(res.body)}`);
    }
  });

  // 12. Update Bus Occupancy
  await test("PUT /api/buses/BUS-24/occupancy -> Updates bus occupancy", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/buses/BUS-24/occupancy",
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      },
      { occupancy: 38 }
    );
    if (res.statusCode !== 200 || !res.body.success || res.body.occupancy !== 38) {
      throw new Error(`Failed to update occupancy: ${JSON.stringify(res.body)}`);
    }
  });

  // 13. Update Bus Status
  await test("PUT /api/buses/BUS-24/status -> Updates bus trip status", async () => {
    const res = await request(
      {
        hostname: "localhost",
        port: 5000,
        path: "/api/buses/BUS-24/status",
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      },
      { status: "Active" }
    );
    if (res.statusCode !== 200 || !res.body.success || res.body.tripStatus !== "Active") {
      throw new Error(`Failed to update status: ${JSON.stringify(res.body)}`);
    }
  });

  // 14. Route Details
  await test("GET /api/routes/ROUTE-4B -> 200 with route and stops", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/routes/ROUTE-4B", method: "GET" });
    if (res.statusCode !== 200 || !res.body.success || !Array.isArray(res.body.data.stops)) {
      throw new Error(`Failed to get route: ${JSON.stringify(res.body)}`);
    }
  });

  // 15. Admin Dashboard
  await test("GET /api/admin/dashboard -> 200 with admin, stats, fleet, alerts, routes", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/admin/dashboard", method: "GET" });
    if (
      res.statusCode !== 200 ||
      !res.body.success ||
      !res.body.data.admin ||
      !res.body.data.stats ||
      !Array.isArray(res.body.data.fleet) ||
      !Array.isArray(res.body.data.alerts) ||
      !res.body.data.routes
    ) {
      throw new Error(`Invalid admin dashboard response: ${JSON.stringify(res.body)}`);
    }
  });

  // 16. 404 for non-existent bus
  await test("GET /api/buses/BUS-999 -> 404 Bus not found", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/buses/BUS-999", method: "GET" });
    if (res.statusCode !== 404 || res.body.success !== false) {
      throw new Error(`Expected 404, got ${res.statusCode}`);
    }
  });

  // 17. 404 for non-existent route
  await test("GET /api/routes/ROUTE-UNKNOWN -> 404 Route not found", async () => {
    const res = await request({ hostname: "localhost", port: 5000, path: "/api/routes/ROUTE-UNKNOWN", method: "GET" });
    if (res.statusCode !== 404 || res.body.success !== false) {
      throw new Error(`Expected 404, got ${res.statusCode}`);
    }
  });

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
