/* ==========================================================================
   SmartBus - Driver Dashboard Controller (driver.js)
   Handles Driver telemetry, trip status updates, occupancy adjustments,
   interactive route map, and stop check-ins.
   ========================================================================== */

let activeDriver = null;
let activeBus = null;
let activeRoute = null;
let driverMap = null;

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Authenticate driver role
  activeDriver = Auth.requireDriverAuth();

  // 2. Fetch driver, bus, and route data
  await loadDriverDashboard();

  // 3. Initialize interactive action buttons
  initDriverActions();
});

async function loadDriverDashboard() {
  try {
    const res = await SmartBusAPI.getDriverDashboardData(activeDriver.id);
    const data = res.data;

    activeDriver = data.driver;
    activeBus = data.bus;
    activeRoute = data.route;

    // Render Driver Details & Telemetry
    renderDriverInfo(activeDriver, activeBus, activeRoute);
    renderOccupancyControls(activeBus);
    renderTodayStops(activeRoute.stops);

    // Initialize Driver Route Map
    initDriverMap(activeRoute.stops, activeBus.currentLocation);

  } catch (error) {
    console.error("Failed to load driver dashboard:", error);
  }
}

function renderDriverInfo(driver, bus, route) {
  // Navigation & Profile
  const navNameEl = document.getElementById("driverNavName");
  const driverNameEl = document.getElementById("driverNameHeading");
  const driverIdBadgeEl = document.getElementById("driverIdBadge");
  const busNumBadgeEl = document.getElementById("busNumBadge");
  const routeNameEl = document.getElementById("driverRouteName");
  const tripStatusBadgeEl = document.getElementById("tripStatusBadge");
  const currentLocEl = document.getElementById("driverCurrentLocation");
  const nextStopEl = document.getElementById("driverNextStop");
  const etaEl = document.getElementById("driverEta");

  if (navNameEl) navNameEl.textContent = driver.name;
  if (driverNameEl) driverNameEl.textContent = `Welcome, ${driver.name} 👨‍✈️`;
  if (driverIdBadgeEl) driverIdBadgeEl.textContent = `ID: ${driver.driverId}`;
  if (busNumBadgeEl) busNumBadgeEl.textContent = bus.number;
  if (routeNameEl) routeNameEl.textContent = route.name;
  if (tripStatusBadgeEl) {
    tripStatusBadgeEl.innerHTML = `<span class="pulse-dot"></span> Trip ${bus.tripStatus || 'Active'}`;
  }
  if (currentLocEl) currentLocEl.textContent = bus.currentLocationName;
  if (nextStopEl) nextStopEl.textContent = bus.nextStopName || "Central Junction";
  if (etaEl) etaEl.textContent = `${bus.etaMinutesToStudentStop} min`;
}

function renderOccupancyControls(bus) {
  const countEl = document.getElementById("driverOccupancyCount");
  const percentEl = document.getElementById("driverOccupancyPercent");
  const barEl = document.getElementById("driverOccupancyBar");
  const seatsAvailableEl = document.getElementById("driverSeatsAvailable");

  const percentage = Math.round((bus.currentOccupancy / bus.capacity) * 100);
  const seatsLeft = bus.capacity - bus.currentOccupancy;

  if (countEl) countEl.textContent = `${bus.currentOccupancy} / ${bus.capacity} Passengers`;
  if (percentEl) percentEl.textContent = `${percentage}% Capacity`;
  if (seatsAvailableEl) seatsAvailableEl.textContent = `${seatsLeft} Seats Available`;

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

function renderTodayStops(stops) {
  const container = document.getElementById("driverStopsList");
  if (!container) return;

  container.innerHTML = "";
  stops.forEach((stop, index) => {
    const isCompleted = stop.status === "completed";
    const isCurrent = stop.status === "current";
    const isCentral = stop.id === "STOP-04";

    const item = document.createElement("div");
    item.className = "card";
    item.style.padding = "0.875rem 1rem";
    item.style.marginBottom = "0.625rem";
    item.style.backgroundColor = isCentral ? "#fffbeb" : (isCompleted ? "#f8fafc" : "#ffffff");
    item.style.border = isCentral ? "1.5px solid #fde68a" : "1px solid var(--border-color)";

    item.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span style="width: 28px; height: 28px; border-radius: 50%; background: ${isCompleted ? '#10b981' : (isCurrent ? '#2563eb' : '#e2e8f0')}; color: ${isCompleted || isCurrent ? '#fff' : '#475569'}; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700;">
            ${isCompleted ? '✓' : (index + 1)}
          </span>
          <div>
            <div style="font-weight: 700; font-size: 0.9375rem; color: var(--text-main);">
              ${stop.name} ${isCentral ? '<span class="badge badge-warning" style="font-size: 0.65rem; margin-left: 4px;">High Boarding Zone</span>' : ''}
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">
              Scheduled: <b>${stop.scheduledTime}</b> • ${isCompleted ? 'Departed' : (isCurrent ? 'Approaching Now' : 'Upcoming')}
            </div>
          </div>
        </div>
        <div>
          ${isCompleted ? '<span class="badge badge-success">Passed</span>' : `<button type="button" class="btn btn-outline btn-sm" onclick="markStopPassed(${index})">${isCurrent ? 'Depart Stop' : 'Check-in'}</button>`}
        </div>
      </div>
    `;
    container.appendChild(item);
  });
}

function initDriverMap(stops, busLocation) {
  const container = document.getElementById("driverMap");
  if (!container || typeof L === "undefined") return;

  if (driverMap) {
    driverMap.remove();
    driverMap = null;
  }

  driverMap = L.map("driverMap", {
    zoomControl: true,
    attributionControl: false,
    scrollWheelZoom: false
  }).setView([busLocation.latitude || 12.9235, busLocation.longitude || 77.6190], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19
  }).addTo(driverMap);

  const latLngs = [];
  stops.forEach((stop, i) => {
    const coords = [stop.latitude, stop.longitude];
    latLngs.push(coords);

    const icon = L.divIcon({
      className: "custom-map-icon",
      html: `<div class="${stop.id === 'STOP-04' ? 'student-stop-marker-pin' : 'stop-marker-pin'}">${stop.id === 'STOP-04' ? '⭐' : '🚏'}</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });

    L.marker(coords, { icon: icon })
      .addTo(driverMap)
      .bindPopup(`<b>Stop #${i + 1}: ${stop.name}</b><br>Scheduled: ${stop.scheduledTime}`);
  });

  if (latLngs.length > 1) {
    const routeLine = L.polyline(latLngs, {
      color: "#2563eb",
      weight: 4,
      dashArray: "6, 8"
    }).addTo(driverMap);

    driverMap.fitBounds(routeLine.getBounds(), { padding: [25, 25] });
  }

  // Live Bus 24 Pin
  const busIcon = L.divIcon({
    className: "custom-map-icon",
    html: `<div class="bus-marker-pin">🚌<span class="bus-marker-label">Bus 24</span></div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });

  L.marker([busLocation.latitude, busLocation.longitude], { icon: busIcon, zIndexOffset: 1000 })
    .addTo(driverMap)
    .bindPopup("<b>Bus 24 (Your Vehicle)</b><br>Status: Active Trip")
    .openPopup();
}

function initDriverActions() {
  // Occupancy Adjusters
  const minusBtn = document.getElementById("btnMinusPassenger");
  const plusBtn = document.getElementById("btnPlusPassenger");
  const plusFiveBtn = document.getElementById("btnPlusFivePassengers");

  if (minusBtn) {
    minusBtn.addEventListener("click", async () => {
      activeBus.currentOccupancy = Math.max(0, activeBus.currentOccupancy - 1);
      await SmartBusAPI.updateBusOccupancy(activeBus.id, activeBus.currentOccupancy);
      renderOccupancyControls(activeBus);
    });
  }

  if (plusBtn) {
    plusBtn.addEventListener("click", async () => {
      activeBus.currentOccupancy = Math.min(activeBus.capacity, activeBus.currentOccupancy + 1);
      await SmartBusAPI.updateBusOccupancy(activeBus.id, activeBus.currentOccupancy);
      renderOccupancyControls(activeBus);
    });
  }

  if (plusFiveBtn) {
    plusFiveBtn.addEventListener("click", async () => {
      activeBus.currentOccupancy = Math.min(activeBus.capacity, activeBus.currentOccupancy + 5);
      await SmartBusAPI.updateBusOccupancy(activeBus.id, activeBus.currentOccupancy);
      renderOccupancyControls(activeBus);
    });
  }

  // Trip Control Buttons
  const startTripBtn = document.getElementById("btnStartTrip");
  const pauseTripBtn = document.getElementById("btnPauseTrip");
  const endTripBtn = document.getElementById("btnEndTrip");

  if (startTripBtn) {
    startTripBtn.addEventListener("click", async () => {
      await SmartBusAPI.updateTripStatus(activeBus.id, "Active");
      showDriverModal("🟢 Trip Resumed", "Trip status is now ACTIVE. Telemetry broadcasting to student portals.");
      renderDriverInfo(activeDriver, activeBus, activeRoute);
    });
  }

  if (pauseTripBtn) {
    pauseTripBtn.addEventListener("click", async () => {
      await SmartBusAPI.updateTripStatus(activeBus.id, "Paused / Signal Stop");
      showDriverModal("⏸️ Trip Paused", "Trip paused temporarily. Live status updated for campus control.");
      renderDriverInfo(activeDriver, activeBus, activeRoute);
    });
  }

  if (endTripBtn) {
    endTripBtn.addEventListener("click", async () => {
      await SmartBusAPI.updateTripStatus(activeBus.id, "Completed / In Depot");
      showDriverModal("🏁 Trip Completed", "Morning route completed successfully! Passenger logs uploaded.");
      renderDriverInfo(activeDriver, activeBus, activeRoute);
    });
  }

  // SOS Emergency Button
  const sosBtn = document.getElementById("driverSosBtn");
  if (sosBtn) {
    sosBtn.addEventListener("click", () => {
      showDriverModal(
        "🚨 EMERGENCY BROADCAST SENT",
        `<b>Alert dispatched to Campus Safety & Transport Control!</b><br><br>Vehicle: Bus 24 (KA-01-EQ-4920)<br>Driver: Rajesh Kumar (DRV-882)<br>Location: Main Road (Near Sector 2)<br><br>Helpline: 080-2345-6789`
      );
    });
  }
}

function markStopPassed(index) {
  if (activeRoute && activeRoute.stops[index]) {
    activeRoute.stops[index].status = "completed";
    renderTodayStops(activeRoute.stops);
    showDriverModal("✓ Stop Check-in Complete", `Marked <b>${activeRoute.stops[index].name}</b> as completed.`);
  }
}

function showDriverModal(title, body) {
  const modal = document.getElementById("driverModal");
  const titleEl = document.getElementById("driverModalTitle");
  const bodyEl = document.getElementById("driverModalBody");

  if (modal && titleEl && bodyEl) {
    titleEl.innerHTML = title;
    bodyEl.innerHTML = body;
    modal.classList.add("active");
  }
}

function closeDriverModal() {
  const modal = document.getElementById("driverModal");
  if (modal) modal.classList.remove("active");
}
