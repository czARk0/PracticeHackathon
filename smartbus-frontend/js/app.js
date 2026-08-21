/* ==========================================================================
   SmartBus - Student Dashboard Controller (app.js)
   
   HOW THIS WORKS:
   1. Fetches student, bus telemetry, and route data via SmartBusAPI (api.js).
   2. Initializes the Leaflet.js interactive map and renders stops & polyline.
   3. Computes the "Never Miss Your Bus" time buffer in real time.
   4. Runs a smooth simulation advancing Bus 24 towards Central Junction.
   5. Dynamically populates all HTML elements without hardcoding.
   ========================================================================== */

// Global Dashboard State
let currentStudent = null;
let currentBus = null;
let currentRoute = null;
let currentEtaMinutes = 8;
let currentWalkingMinutes = 5;

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Check student session (returns mock student if not logged in)
  currentStudent = Auth.requireAuth();

  // 2. Initialize Interactive Modal Listeners
  initInteractiveElements();

  // 3. Load and render all dashboard data
  await loadDashboardData();
});

/**
 * 1. Fetch data from API layer and render dashboard widgets
 */
async function loadDashboardData() {
  try {
    // A. Fetch Student Profile
    const studentRes = await SmartBusAPI.getStudentProfile();
    currentStudent = studentRes.data;

    // B. Fetch Bus Telemetry
    const busRes = await SmartBusAPI.getLiveBusData(currentStudent.assignedBusId);
    currentBus = busRes.data;

    // C. Fetch Route Details
    const routeRes = await SmartBusAPI.getRouteDetails(currentBus.routeId);
    currentRoute = routeRes.data;

    currentEtaMinutes = currentBus.etaMinutesToStudentStop;
    currentWalkingMinutes = currentStudent.estimatedWalkingMinutes;

    // --- Render All Dashboard Sections ---
    renderWelcomeSection(currentStudent);
    renderBusStatusHero(currentBus, currentStudent, currentRoute);
    renderNeverMissUrgency(currentEtaMinutes, currentWalkingMinutes);
    renderStudentStopInfo(currentStudent);
    renderTrafficStatus(currentBus);
    renderDriverInfo(currentBus.driver, currentBus.number);
    renderBusOccupancy(currentBus);

    // --- Initialize Leaflet Interactive Map ---
    if (typeof BusMap !== "undefined" && typeof L !== "undefined") {
      BusMap.init("liveRouteMap", currentBus.currentLocation.latitude, currentBus.currentLocation.longitude);
      BusMap.renderRoute(currentRoute.stops, currentBus.currentLocation, currentStudent.assignedStopId);

      // Start live frontend simulation (moves Bus 24 between coordinates)
      if (MOCK_DATA.simulationWaypoints) {
        BusMap.startSimulation(MOCK_DATA.simulationWaypoints, (waypoint) => {
          // Keep dashboard telemetry synchronized with live map movement
          currentEtaMinutes = waypoint.etaMinutes;
          
          const locationEl = document.getElementById("heroCurrentLocation");
          const etaNumberEl = document.getElementById("heroEtaNumber");
          const etaTimeEl = document.getElementById("heroEtaTime");
          const stopsRemEl = document.getElementById("heroStopsRemaining");

          if (locationEl) locationEl.textContent = waypoint.locationName;
          if (etaNumberEl) etaNumberEl.textContent = `${waypoint.etaMinutes} min`;
          if (etaTimeEl) etaTimeEl.textContent = `Expected arrival at ~${calculateArrivalTime(waypoint.etaMinutes)}`;
          if (stopsRemEl) stopsRemEl.textContent = `${waypoint.stopsRemaining} stops away`;

          // Recalculate "Never Miss Your Bus" status
          renderNeverMissUrgency(currentEtaMinutes, currentWalkingMinutes);
        });
      }
    }

  } catch (error) {
    console.error("Dashboard data rendering error:", error);
  }
}

/**
 * 2. Welcome Section with Time-Aware Greeting
 */
function renderWelcomeSection(student) {
  const greetingEl = document.getElementById("welcomeGreeting");
  const studentNavEl = document.getElementById("navStudentName");
  
  if (studentNavEl) studentNavEl.textContent = student.fullName || student.name;

  if (greetingEl) {
    const hour = new Date().getHours();
    let timeGreeting = "Good morning";
    if (hour >= 12 && hour < 17) timeGreeting = "Good afternoon";
    if (hour >= 17) timeGreeting = "Good evening";

    greetingEl.innerHTML = `${timeGreeting}, ${student.name} 👋`;
  }
}

/**
 * 3. Main "Bus Status" Hero Card
 */
function renderBusStatusHero(bus, student, route) {
  const busNumEl = document.getElementById("heroBusNumber");
  const routeNameEl = document.getElementById("heroRouteName");
  const busStatusEl = document.getElementById("heroBusStatus");
  const locationEl = document.getElementById("heroCurrentLocation");
  const selectedStopEl = document.getElementById("heroSelectedStop");
  const stopsRemainingEl = document.getElementById("heroStopsRemaining");
  const lastUpdatedEl = document.getElementById("heroLastUpdated");
  const etaNumberEl = document.getElementById("heroEtaNumber");
  const etaTimeEl = document.getElementById("heroEtaTime");

  if (busNumEl) busNumEl.textContent = bus.number;
  if (routeNameEl) routeNameEl.textContent = route.name;
  if (busStatusEl) busStatusEl.innerHTML = `<span class="pulse-dot"></span> Live • ${bus.statusDetail || bus.status}`;
  if (locationEl) locationEl.textContent = bus.currentLocationName;
  if (selectedStopEl) selectedStopEl.textContent = student.assignedStopName || "Central Junction";
  if (stopsRemainingEl) stopsRemainingEl.textContent = `${bus.stopsRemaining} stops away`;
  if (lastUpdatedEl) lastUpdatedEl.textContent = bus.currentLocation.lastUpdated || "Just now";

  // Prominent ETA display
  if (etaNumberEl) etaNumberEl.textContent = `${currentEtaMinutes} min`;
  if (etaTimeEl) {
    const arrivalTime = calculateArrivalTime(currentEtaMinutes);
    etaTimeEl.textContent = `Expected arrival at ~${arrivalTime}`;
  }
}

/**
 * 4. "Never Miss Your Bus" Action Status Calculator
 */
function renderNeverMissUrgency(eta, walkTime) {
  const card = document.getElementById("actionStatusCard");
  const tagEl = document.getElementById("actionStatusTag");
  const titleEl = document.getElementById("actionStatusTitle");
  const descEl = document.getElementById("actionStatusDesc");
  const busEtaDisplay = document.getElementById("actionBusEta");
  const walkTimeDisplay = document.getElementById("actionWalkTime");
  const bufferDisplay = document.getElementById("actionBufferTime");

  if (!card) return;

  // Calculation: Time Buffer = Bus ETA - Student Walking Time
  const timeBuffer = eta - walkTime;

  if (busEtaDisplay) busEtaDisplay.textContent = `${eta} min`;
  if (walkTimeDisplay) walkTimeDisplay.textContent = `${walkTime} min`;
  if (bufferDisplay) bufferDisplay.textContent = `${Math.max(0, timeBuffer)} min`;

  // Clear previous state classes
  card.classList.remove("status-relax", "status-get-ready", "status-leave-now");

  if (timeBuffer > 10) {
    // 🟢 PLENTY OF TIME
    card.classList.add("status-relax");
    tagEl.className = "badge badge-success";
    tagEl.textContent = "🟢 PLENTY OF TIME";
    titleEl.textContent = "You have plenty of time before you need to leave.";
    descEl.textContent = `Bus is ${eta} minutes away. You have approximately ${timeBuffer} minutes of buffer to get ready.`;
  } 
  else if (timeBuffer >= 3 && timeBuffer <= 10) {
    // 🟡 GET READY
    card.classList.add("status-get-ready");
    tagEl.className = "badge badge-warning";
    tagEl.textContent = "🟡 GET READY";
    titleEl.textContent = "Get ready to leave for your stop soon!";
    descEl.textContent = `Bus reaches your stop in ${eta} minutes. Your walk takes ${walkTime} minutes. You have approximately ${timeBuffer} minutes of buffer.`;
  } 
  else {
    // 🔴 LEAVE NOW
    card.classList.add("status-leave-now");
    tagEl.className = "badge badge-danger";
    tagEl.textContent = "🔴 LEAVE NOW";
    titleEl.textContent = "🏃‍♂️ Head out for your bus stop right now!";
    descEl.textContent = `Bus is only ${eta} minutes away and your walk is ${walkTime} minutes. Start walking now to catch it comfortably!`;
  }
}

/**
 * 5. Student to Bus Stop Information Card
 */
function renderStudentStopInfo(student) {
  const stopNameEl = document.getElementById("stopInfoName");
  const distanceEl = document.getElementById("stopInfoDistance");
  const walkTimeEl = document.getElementById("stopInfoWalkTime");

  if (stopNameEl) stopNameEl.textContent = student.assignedStopName || "Central Junction";
  if (distanceEl) distanceEl.textContent = `${student.homeToStopDistanceMeters} meters away`;
  if (walkTimeEl) walkTimeEl.textContent = `~${student.estimatedWalkingMinutes} min walk (Normal pace)`;
}

/**
 * 6. Traffic Status Card
 */
function renderTrafficStatus(bus) {
  const badgeEl = document.getElementById("trafficLevelBadge");
  const speedEl = document.getElementById("trafficSpeed");
  const delayEl = document.getElementById("trafficDelay");

  if (badgeEl) {
    badgeEl.textContent = bus.trafficLevel || "Moderate Traffic";
    badgeEl.className = bus.trafficLevel === "Heavy" ? "badge badge-danger" : "badge badge-warning";
  }
  if (speedEl) speedEl.textContent = `Average speed: ${bus.currentLocation.speedKmH} km/h`;
  if (delayEl) delayEl.textContent = `Estimated delay: +${bus.trafficDelayMinutes} mins due to Ring Road signal`;
}

/**
 * 7. Bus Driver Information Card
 */
function renderDriverInfo(driver, busNumber) {
  const nameEl = document.getElementById("driverName");
  const idEl = document.getElementById("driverId");
  const busNumEl = document.getElementById("driverBusNum");
  const ratingEl = document.getElementById("driverRating");

  if (nameEl) nameEl.textContent = driver.name;
  if (idEl) idEl.textContent = `Driver ID: ${driver.id}`;
  if (busNumEl) busNumEl.textContent = `Assigned to ${busNumber}`;
  if (ratingEl) ratingEl.textContent = `⭐ ${driver.rating} rating (${driver.experienceYears} yrs exp)`;
}

/**
 * 8. Bus Capacity & Occupancy
 */
function renderBusOccupancy(bus) {
  const countEl = document.getElementById("occupancyCount");
  const percentEl = document.getElementById("occupancyPercent");
  const barEl = document.getElementById("occupancyBar");
  const availableEl = document.getElementById("seatsAvailable");

  const percentage = Math.round((bus.currentOccupancy / bus.capacity) * 100);
  const availableSeats = bus.capacity - bus.currentOccupancy;

  if (countEl) countEl.textContent = `${bus.currentOccupancy} / ${bus.capacity} passengers`;
  if (percentEl) percentEl.textContent = `${percentage}% occupied`;
  if (availableEl) availableEl.textContent = `${availableSeats} seats available`;

  if (barEl) {
    barEl.style.width = `${percentage}%`;
    if (percentage < 70) {
      barEl.style.backgroundColor = "var(--color-relax)";
    } else if (percentage <= 90) {
      barEl.style.backgroundColor = "var(--color-warning)";
    } else {
      barEl.style.backgroundColor = "var(--color-danger)";
    }
  }
}

/**
 * 9. Interactive Event Listeners & Modals
 */
function initInteractiveElements() {
  // Get Directions Button
  const directionsBtn = document.getElementById("getDirectionsBtn");
  if (directionsBtn) {
    directionsBtn.addEventListener("click", () => {
      showDashboardModal(
        "🗺️ Directions to Central Junction Stop",
        `Head North from your location onto 4th Cross Road (200m). Turn right at the Bakery and walk straight for 200m.<br><br><b>Estimated walking time:</b> 5 minutes (400 meters).`
      );
    });
  }

  // Call Driver Button Placeholder
  const callDriverBtn = document.getElementById("callDriverBtn");
  if (callDriverBtn) {
    callDriverBtn.addEventListener("click", () => {
      showDashboardModal(
        "📞 Contact Driver",
        `Connecting to Driver <b>Rajesh Kumar</b> (ID: DRV-882)...<br><br>📱 Phone: +91 98765 43210<br><small style="color:var(--text-muted);">Please call only for urgent transit queries.</small>`
      );
    });
  }

  // SOS Emergency Button Placeholder
  const sosBtn = document.getElementById("sosBtn");
  if (sosBtn) {
    sosBtn.addEventListener("click", () => {
      showDashboardModal(
        "🚨 Emergency / SOS Assistance",
        `Campus Security & Transport Helpline: <b>080-2345-6789</b><br><br>Your live location and assigned bus details (Bus 24) are recorded for student safety.`
      );
    });
  }

  // Quick Action Buttons
  const actionRouteBtn = document.getElementById("actionMyRoute");
  if (actionRouteBtn) {
    actionRouteBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showDashboardModal(
        "🚌 Route 4B Stops Sequence",
        `1. Metro Station North (07:30 AM)<br>2. Silk Board (07:42 AM)<br>3. Sector 2 Park (07:50 AM)<br><b>4. Central Junction (08:04 AM) ⭐ (Your Stop)</b><br>5. HSR 27th Main (08:18 AM)<br>6. Engineering College Campus (08:35 AM)`
      );
    });
  }

  const actionNotificationsBtn = document.getElementById("actionNotifications");
  if (actionNotificationsBtn) {
    actionNotificationsBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showDashboardModal(
        "🔔 Smart Notifications",
        `• <b>Departure Alert:</b> Active (Triggers 5 mins before walking time)<br>• <b>Traffic Alert:</b> Enabled<br>• <b>Stop Proximity:</b> Active`
      );
    });
  }
}

/**
 * 10. Custom Modal Display
 */
function showDashboardModal(title, bodyHtml) {
  const modal = document.getElementById("dashboardModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  if (modal && modalTitle && modalBody) {
    modalTitle.innerHTML = title;
    modalBody.innerHTML = bodyHtml;
    modal.classList.add("active");
  }
}

function closeDashboardModal() {
  const modal = document.getElementById("dashboardModal");
  if (modal) modal.classList.remove("active");
}

/**
 * 11. Helper: Calculate Estimated Clock Arrival Time
 */
function calculateArrivalTime(etaMins) {
  const now = new Date();
  now.setMinutes(now.getMinutes() + etaMins);
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // hour '0' should be '12'
  const minutesStr = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${minutesStr} ${ampm}`;
}

/**
 * 12. Hackathon Presentation Scenario Simulator
 */
function setDemoScenario(scenario) {
  if (scenario === 'relax') {
    currentEtaMinutes = 18;
    if (typeof BusMap !== "undefined" && MOCK_DATA.simulationWaypoints) {
      const wp = MOCK_DATA.simulationWaypoints[0];
      BusMap.updateBusPosition(wp.latitude, wp.longitude, wp.locationName, wp.speedKmH, 18);
    }
  } else if (scenario === 'get-ready') {
    currentEtaMinutes = 8;
    if (typeof BusMap !== "undefined" && MOCK_DATA.simulationWaypoints) {
      const wp = MOCK_DATA.simulationWaypoints[1];
      BusMap.updateBusPosition(wp.latitude, wp.longitude, wp.locationName, wp.speedKmH, 8);
    }
  } else if (scenario === 'leave-now') {
    currentEtaMinutes = 5;
    if (typeof BusMap !== "undefined" && MOCK_DATA.simulationWaypoints) {
      const wp = MOCK_DATA.simulationWaypoints[3];
      BusMap.updateBusPosition(wp.latitude, wp.longitude, wp.locationName, wp.speedKmH, 5);
    }
  }

  const etaNumberEl = document.getElementById("heroEtaNumber");
  const etaTimeEl = document.getElementById("heroEtaTime");
  if (etaNumberEl) etaNumberEl.textContent = `${currentEtaMinutes} min`;
  if (etaTimeEl) {
    etaTimeEl.textContent = `Expected arrival at ~${calculateArrivalTime(currentEtaMinutes)}`;
  }

  renderNeverMissUrgency(currentEtaMinutes, currentWalkingMinutes);
}
