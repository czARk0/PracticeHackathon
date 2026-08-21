/* ==========================================================================
   SmartBus - Admin Control Center Controller (admin.js)
   Handles fleet telemetry, real-time dispatch alerts, route directory,
   and driver management tables.
   ========================================================================== */

let adminData = null;

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Authenticate Admin Role
  const activeAdmin = Auth.requireAdminAuth();

  // Set admin name in header
  const adminNameEl = document.getElementById("adminNavName");
  const adminTitleEl = document.getElementById("adminHeading");
  if (adminNameEl) adminNameEl.textContent = activeAdmin.name || "Dr. K. Sharma";
  if (adminTitleEl) adminTitleEl.textContent = `Welcome, ${activeAdmin.name || 'Dr. K. Sharma'} 🛡️`;

  // 2. Load Control Center Metrics & Fleet Data
  await loadAdminDashboard();
});

async function loadAdminDashboard() {
  try {
    const res = await SmartBusAPI.getAdminDashboardData();
    adminData = res.data;

    // Render All Sections
    renderMetrics(adminData.stats);
    renderFleetTable(adminData.fleet);
    renderAlerts(adminData.alerts);
    renderRouteDirectory(adminData.routes);

  } catch (error) {
    console.error("Failed to load admin control center data:", error);
  }
}

function renderMetrics(stats) {
  const totalBusesEl = document.getElementById("statTotalBuses");
  const activeBusesEl = document.getElementById("statActiveBuses");
  const totalStudentsEl = document.getElementById("statTotalStudents");
  const activeRoutesEl = document.getElementById("statActiveRoutes");
  const delayedBusesEl = document.getElementById("statDelayedBuses");

  if (totalBusesEl) totalBusesEl.textContent = stats.totalBuses;
  if (activeBusesEl) activeBusesEl.textContent = stats.activeBuses;
  if (totalStudentsEl) totalStudentsEl.textContent = stats.totalStudents.toLocaleString();
  if (activeRoutesEl) activeRoutesEl.textContent = stats.activeRoutes;
  if (delayedBusesEl) delayedBusesEl.textContent = stats.delayedBuses;
}

function renderFleetTable(fleet) {
  const tbody = document.getElementById("fleetTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";
  fleet.forEach(bus => {
    const tr = document.createElement("tr");
    tr.style.borderBottom = "1px solid var(--border-color)";

    const isDelayed = bus.delay.includes("Delayed");
    const isHighOccupancy = bus.occupancy >= 45;
    const occupancyPercent = Math.round((bus.occupancy / bus.capacity) * 100);

    tr.innerHTML = `
      <td style="padding: 0.875rem 1rem; font-weight: 700; color: var(--primary);">
        ${bus.busNumber}
      </td>
      <td style="padding: 0.875rem 1rem;">
        <div style="font-weight: 600; color: var(--text-main);">${bus.driverName}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted);">${bus.driverId} • ${bus.driverPhone}</div>
      </td>
      <td style="padding: 0.875rem 1rem; font-weight: 500;">
        ${bus.routeName}
      </td>
      <td style="padding: 0.875rem 1rem;">
        <span class="badge ${bus.status === 'In Transit' ? 'badge-success' : 'badge-warning'}">
          ${bus.status}
        </span>
      </td>
      <td style="padding: 0.875rem 1rem;">
        <div style="font-weight: 600; font-size: 0.8125rem;">
          ${bus.occupancy} / ${bus.capacity} (${occupancyPercent}%)
        </div>
        <div class="progress-bar-bg" style="height: 6px; margin-top: 4px; width: 100px;">
          <div class="progress-bar-fill" style="width: ${occupancyPercent}%; background-color: ${isHighOccupancy ? 'var(--color-danger)' : 'var(--color-relax)'};"></div>
        </div>
      </td>
      <td style="padding: 0.875rem 1rem;">
        <div style="font-weight: 600;">${bus.nextStop}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted);">ETA: ${bus.eta}</div>
      </td>
      <td style="padding: 0.875rem 1rem;">
        <span class="badge ${isDelayed ? 'badge-danger' : 'badge-primary'}">
          ${bus.delay}
        </span>
      </td>
      <td style="padding: 0.875rem 1rem;">
        <button type="button" class="btn btn-outline btn-sm" onclick="showBusModal('${bus.busNumber}', '${bus.driverName}', '${bus.driverPhone}', '${bus.routeName}', '${bus.occupancy}', '${bus.capacity}')">
          Details ↗
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAlerts(alerts) {
  const container = document.getElementById("adminAlertsContainer");
  if (!container) return;

  container.innerHTML = "";
  alerts.forEach(alert => {
    const item = document.createElement("div");
    item.style.padding = "0.75rem 1rem";
    item.style.borderRadius = "var(--radius-sm)";
    item.style.marginBottom = "0.625rem";
    item.style.fontSize = "0.8125rem";

    if (alert.type === "warning") {
      item.style.backgroundColor = "var(--color-danger-bg)";
      item.style.border = "1px solid var(--color-danger-border)";
      item.style.color = "#991b1b";
    } else if (alert.type === "info") {
      item.style.backgroundColor = "var(--color-warning-bg)";
      item.style.border = "1px solid var(--color-warning-border)";
      item.style.color = "#92400e";
    } else {
      item.style.backgroundColor = "var(--color-relax-bg)";
      item.style.border = "1px solid var(--color-relax-border)";
      item.style.color = "#065f46";
    }

    item.innerHTML = `
      <div style="display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 2px;">
        <span>${alert.title}</span>
        <span style="font-size: 0.75rem; opacity: 0.8;">${alert.timestamp}</span>
      </div>
      <div>${alert.message}</div>
    `;
    container.appendChild(item);
  });
}

function renderRouteDirectory(routes) {
  const container = document.getElementById("adminRoutesGrid");
  if (!container) return;

  container.innerHTML = "";

  const routeList = [
    { name: "Route 4B (Ring Road)", code: "ROUTE-4B", stops: 6, busCount: 2, students: 280, activeStatus: "Normal Flow" },
    { name: "Route 1A (Metro North Express)", code: "ROUTE-1A", stops: 8, busCount: 2, students: 310, activeStatus: "Normal Flow" },
    { name: "Route 2C (Tech Park Link)", code: "ROUTE-2C", stops: 7, busCount: 2, students: 295, activeStatus: "+8m Traffic Delay" },
    { name: "Route 3D (South Campus)", code: "ROUTE-3D", stops: 9, busCount: 1, students: 240, activeStatus: "Normal Flow" },
    { name: "Route 5E (North Suburbs)", code: "ROUTE-5E", stops: 10, busCount: 1, students: 180, activeStatus: "Depot Standby" },
    { name: "Route 6F (East Corridor)", code: "ROUTE-6F", stops: 8, busCount: 2, students: 320, activeStatus: "Normal Flow" }
  ];

  routeList.forEach(r => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.padding = "1rem";
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
        <h4 style="font-size: 0.9375rem; color: var(--text-main);">${r.name}</h4>
        <span class="badge ${r.activeStatus.includes('Delay') ? 'badge-danger' : 'badge-primary'}">${r.code}</span>
      </div>
      <div style="font-size: 0.8125rem; color: var(--text-muted); line-height: 1.6;">
        <div>• <b>Stops:</b> ${r.stops} Sequential Stops</div>
        <div>• <b>Active Shuttles:</b> ${r.busCount} Buses Allocated</div>
        <div>• <b>Registered Students:</b> ${r.students} Passes</div>
        <div>• <b>Status:</b> ${r.activeStatus}</div>
      </div>
    `;
    container.appendChild(card);
  });
}

function showBusModal(busNumber, driverName, driverPhone, routeName, occupancy, capacity) {
  const modal = document.getElementById("adminModal");
  const titleEl = document.getElementById("adminModalTitle");
  const bodyEl = document.getElementById("adminModalBody");

  if (modal && titleEl && bodyEl) {
    titleEl.textContent = `${busNumber} Operational Details`;
    bodyEl.innerHTML = `
      <div style="font-size: 0.875rem; line-height: 1.7;">
        <div>🚌 <b>Vehicle:</b> ${busNumber} (Active Telemetry Online)</div>
        <div>👨‍✈️ <b>Assigned Driver:</b> ${driverName} (${driverPhone})</div>
        <div>🗺️ <b>Assigned Route:</b> ${routeName}</div>
        <div>👥 <b>Current Passenger Load:</b> ${occupancy} / ${capacity} passengers</div>
        <div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px dashed var(--border-color);">
          <button type="button" class="btn btn-call btn-sm" onclick="alert('Calling driver ${driverName} at ${driverPhone}...')">📞 Call Driver</button>
          <button type="button" class="btn btn-primary btn-sm" style="margin-left: 0.5rem;" onclick="window.location.href='dashboard.html'">View Student Live View ↗</button>
        </div>
      </div>
    `;
    modal.classList.add("active");
  }
}

function closeAdminModal() {
  const modal = document.getElementById("adminModal");
  if (modal) modal.classList.remove("active");
}
