/* ==========================================================================
   SmartBus - Map Controller (map.js)
   Uses Leaflet.js & OpenStreetMap (Free, Open-Source, Zero API Keys)
   
   ==========================================================================
   📍 BACKEND DEVELOPER NOTE / REAL GPS INTEGRATION POINT:
   --------------------------------------------------------------------------
   Currently, Bus 24 positions are simulated using `BusMap.startSimulation()`
   with predefined waypoints from `mockData.js`.
   
   WHEN YOUR REAL GPS BACKEND / WEBSOCKET / API IS READY:
   1. Stop the mock simulation: `BusMap.stopSimulation();`
   2. Listen to your backend GPS telemetry endpoint or WebSocket event:
      ```javascript
      // Example Real Backend WebSocket Integration:
      socket.on("bus_telemetry_update", (gpsData) => {
        // gpsData format: { latitude: 12.9250, longitude: 77.6220, speed: 28, locationName: "Main Road" }
        BusMap.updateBusPosition(
          gpsData.latitude, 
          gpsData.longitude, 
          gpsData.locationName, 
          gpsData.speed
        );
      });
      ```
   No changes to the map tiles, polylines, or stop markers are needed!
   ========================================================================== */

const BusMap = {
  map: null,
  busMarker: null,
  stopMarkers: [],
  routePolyline: null,
  simulationInterval: null,
  currentWaypointIndex: 0,
  studentStopCoords: null,

  /**
   * 1. Initialize the Leaflet Map Container
   */
  init(containerId = "liveRouteMap", centerLat = 12.9279, centerLng = 77.6271) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.warn(`Map container #${containerId} not found in DOM.`);
      return;
    }

    if (typeof L === "undefined") {
      console.error("Leaflet.js is not loaded. Ensure the Leaflet script tag is present.");
      return;
    }

    // Prevent duplicate map initialization if already created
    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    // Create Leaflet map instance
    this.map = L.map(containerId, {
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: false // prevents accidental scroll capture on mobile
    }).setView([centerLat, centerLng], 14);

    // Add free OpenStreetMap tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: ["a", "b", "c"]
    }).addTo(this.map);
  },

  /**
   * 2. Render Route Polyline, Stops, and Initial Bus 24 Position
   */
  renderRoute(stops, initialBusLocation, studentStopId = "STOP-04") {
    if (!this.map) return;

    const latLngs = [];
    this.stopMarkers = [];

    // --- A. Render Sequential Stop Markers ---
    stops.forEach((stop, index) => {
      const isStudentStop = stop.id === studentStopId;
      const coords = [stop.latitude, stop.longitude];
      latLngs.push(coords);

      if (isStudentStop) {
        this.studentStopCoords = coords;
      }

      // Custom HTML Marker Icon
      const stopIcon = L.divIcon({
        className: "custom-map-icon",
        html: `
          <div class="${isStudentStop ? 'student-stop-marker-pin' : 'stop-marker-pin'}">
            ${isStudentStop ? '⭐' : '🚏'}
          </div>
        `,
        iconSize: isStudentStop ? [34, 34] : [26, 26],
        iconAnchor: isStudentStop ? [17, 17] : [13, 13]
      });

      // Marker Popup Content
      const popupHtml = `
        <div style="font-family: inherit; font-size: 0.8125rem; line-height: 1.4; padding: 2px;">
          <div style="font-weight: 800; color: ${isStudentStop ? '#b45309' : '#0f172a'}; font-size: 0.875rem;">
            ${isStudentStop ? '⭐ Your Boarding Stop' : `Stop #${index + 1}: ${stop.name}`}
          </div>
          ${isStudentStop ? `<div style="font-weight: 700; color: #1e293b; margin: 2px 0;">${stop.name}</div>` : ''}
          <div style="color: #64748b; font-size: 0.75rem; margin-top: 2px;">
            Scheduled: <b>${stop.scheduledTime}</b> • ${stop.status === 'completed' ? 'Passed' : 'Upcoming'}
          </div>
        </div>
      `;

      const marker = L.marker(coords, { icon: stopIcon })
        .addTo(this.map)
        .bindPopup(popupHtml);

      // Add tooltip for quick identification
      marker.bindTooltip(
        isStudentStop ? `<b>⭐ Central Junction (Your Stop)</b>` : `${index + 1}. ${stop.name}`,
        { permanent: isStudentStop, direction: "top", offset: [0, -12] }
      );

      this.stopMarkers.push(marker);
    });

    // --- B. Draw Route Polyline ---
    if (latLngs.length > 1) {
      // Outer subtle outline for road casing effect
      L.polyline(latLngs, {
        color: "#1e40af",
        weight: 7,
        opacity: 0.35
      }).addTo(this.map);

      // Inner crisp route line
      this.routePolyline = L.polyline(latLngs, {
        color: "#2563eb",
        weight: 4,
        opacity: 0.9,
        dashArray: "6, 8"
      }).addTo(this.map);

      // Auto-fit view to show the complete route
      this.map.fitBounds(this.routePolyline.getBounds(), {
        padding: [30, 30]
      });
    }

    // --- C. Add Live Bus 24 Marker ---
    const busIcon = L.divIcon({
      className: "custom-map-icon",
      html: `
        <div class="bus-marker-pin" id="busMarkerIcon">
          <span>🚌</span>
          <span class="bus-marker-label">Bus 24</span>
        </div>
      `,
      iconSize: [42, 42],
      iconAnchor: [21, 21]
    });

    const initialCoords = [
      initialBusLocation.latitude || 12.9235,
      initialBusLocation.longitude || 77.6190
    ];

    this.busMarker = L.marker(initialCoords, { icon: busIcon, zIndexOffset: 1000 })
      .addTo(this.map)
      .bindPopup(this.createBusPopupContent("Main Road (Near Sector 2)", 26, 8));

    this.busMarker.bindTooltip("<b>🚌 Bus 24 (Live)</b>", {
      direction: "top",
      offset: [0, -16]
    });
  },

  /**
   * 3. Update Bus 24 Position on the Map
   */
  updateBusPosition(latitude, longitude, locationName = "Main Road", speed = 26, etaMinutes = 8) {
    if (!this.busMarker || !this.map) return;

    const newLatLng = [latitude, longitude];
    this.busMarker.setLatLng(newLatLng);
    this.busMarker.setPopupContent(this.createBusPopupContent(locationName, speed, etaMinutes));

    // Update live coordinates telemetry element if present
    const coordsEl = document.getElementById("mapLiveCoords");
    if (coordsEl) {
      coordsEl.textContent = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)} • ${speed} km/h`;
    }
  },

  /**
   * 4. Helper to Generate Rich HTML for Bus 24 Popup
   */
  createBusPopupContent(locationName, speed, etaMinutes) {
    return `
      <div style="font-family: inherit; font-size: 0.8125rem; line-height: 1.4; min-width: 170px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
          <span style="font-weight: 800; color: #2563eb; font-size: 0.9375rem;">🚌 Bus 24</span>
          <span style="background: #ecfdf5; color: #065f46; font-size: 0.6875rem; font-weight: 700; padding: 2px 6px; border-radius: 9999px;">● Live</span>
        </div>
        <div style="color: #334155; margin-bottom: 2px;">📍 ${locationName}</div>
        <div style="color: #64748b; font-size: 0.75rem;">⚡ Speed: <b>${speed} km/h</b></div>
        <div style="margin-top: 4px; padding-top: 4px; border-top: 1px dashed #e2e8f0; font-weight: 700; color: #b45309;">
          ⏱️ ETA to Your Stop: ${etaMinutes} min
        </div>
      </div>
    `;
  },

  /**
   * 5. Smooth Frontend Simulation: Moves Bus 24 along Route Waypoints
   * (Easy to replace with real backend GPS data)
   */
  startSimulation(waypoints, onStepCallback) {
    if (!waypoints || waypoints.length === 0) return;

    this.stopSimulation(); // Clear any existing timer
    this.currentWaypointIndex = 0;

    this.simulationInterval = setInterval(() => {
      this.currentWaypointIndex = (this.currentWaypointIndex + 1) % waypoints.length;
      const currentPoint = waypoints[this.currentWaypointIndex];

      // Update marker on Leaflet map
      this.updateBusPosition(
        currentPoint.latitude,
        currentPoint.longitude,
        currentPoint.locationName,
        currentPoint.speedKmH,
        currentPoint.etaMinutes
      );

      // Trigger callback to update dashboard Hero ETA and Leave-Now status
      if (typeof onStepCallback === "function") {
        onStepCallback(currentPoint);
      }
    }, 3500); // Advances smoothly every 3.5 seconds
  },

  /**
   * 6. Stop Simulation
   */
  stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
  },

  /**
   * 7. Re-center Map on Bus 24
   */
  recenterBus() {
    if (this.map && this.busMarker) {
      const latLng = this.busMarker.getLatLng();
      this.map.setView(latLng, 15, { animate: true });
      this.busMarker.openPopup();
    }
  },

  /**
   * 8. Re-center Map on Student's Stop (Central Junction)
   */
  recenterStudentStop() {
    if (this.map && this.studentStopCoords) {
      this.map.setView(this.studentStopCoords, 15, { animate: true });
    }
  }
};
