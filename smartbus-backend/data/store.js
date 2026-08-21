/**
 * SmartBus - In-Memory Data Store
 * Initialized with sample data matching the frontend's mock database.
 */

const dataStore = {
  // 1. Logged-in Student Profile & Demo Credentials
  student: {
    role: "student",
    id: "STU-2024-8841",
    rollNo: "24CS108",
    email: "alex.johnson@college.edu",
    password: "password123",
    name: "Alex",
    fullName: "Alex Johnson",
    department: "Computer Science & Engineering",
    semester: "6th Semester",
    assignedBusId: "BUS-24",
    assignedStopId: "STOP-04",
    assignedStopName: "Central Junction",
    homeToStopDistanceMeters: 400,
    estimatedWalkingMinutes: 5
  },

  // 2. Driver Profile & Demo Credentials
  driverAccount: {
    role: "driver",
    id: "DRV-882",
    driverId: "DRV-882",
    password: "driver123",
    name: "Rajesh Kumar",
    fullName: "Rajesh Kumar",
    phone: "+91 98765 43210",
    assignedBusId: "BUS-24",
    assignedBusNumber: "Bus 24",
    assignedRouteId: "ROUTE-4B",
    assignedRouteName: "Campus → City Center (Ring Road)",
    shift: "Morning Shift (07:00 AM - 12:30 PM)",
    experienceYears: 8,
    rating: 4.9,
    licenseNo: "DL-04-2016-884920",
    status: "On Duty",
    tripStatus: "Active"
  },

  // 3. Admin Profile & Demo Credentials
  adminAccount: {
    role: "admin",
    id: "ADMIN001",
    adminId: "ADMIN001",
    password: "admin123",
    name: "Dr. K. Sharma",
    fullName: "Dr. K. Sharma",
    title: "Chief Transport Officer",
    department: "Campus Transit & Logistics",
    email: "transport.admin@college.edu",
    phone: "+91 80 2345 6780"
  },

  // 4. Primary Bus Fleet & Telemetry
  buses: {
    "BUS-24": {
      id: "BUS-24",
      number: "Bus 24",
      registrationNo: "KA-01-EQ-4920",
      capacity: 50,
      currentOccupancy: 32,
      status: "In Transit",
      statusDetail: "On Schedule",
      tripStatus: "Active",
      trafficCondition: "Moderate Traffic",
      trafficLevel: "Moderate",
      trafficDelayMinutes: 3,
      currentLocationName: "Main Road (Near Sector 2)",
      nextStopName: "Central Junction",
      driver: {
        id: "DRV-882",
        name: "Rajesh Kumar",
        phone: "+91 98765 43210",
        rating: 4.9,
        experienceYears: 8
      },
      routeId: "ROUTE-4B",
      currentLocation: {
        latitude: 12.9235,
        longitude: 77.6190,
        speedKmH: 26,
        heading: "North-East",
        lastUpdated: "Just now"
      },
      etaMinutesToStudentStop: 8,
      stopsRemaining: 2
    },
    "BUS-12": {
      id: "BUS-12",
      number: "Bus 12",
      registrationNo: "KA-01-EQ-1212",
      capacity: 45,
      currentOccupancy: 42,
      status: "In Transit",
      statusDetail: "On Schedule",
      tripStatus: "Active",
      trafficCondition: "Smooth Traffic",
      trafficLevel: "Low",
      trafficDelayMinutes: 0,
      currentLocationName: "Silk Board Flyover",
      nextStopName: "Silk Board",
      driver: {
        id: "DRV-801",
        name: "Suresh M",
        phone: "+91 98765 11223",
        rating: 4.8,
        experienceYears: 6
      },
      routeId: "ROUTE-1A",
      currentLocation: {
        latitude: 12.9175,
        longitude: 77.6120,
        speedKmH: 34,
        heading: "North",
        lastUpdated: "Just now"
      },
      etaMinutesToStudentStop: 12,
      stopsRemaining: 3
    }
  },

  // 5. Admin Fleet Overview
  adminFleet: [
    {
      busNumber: "Bus 24",
      busId: "BUS-24",
      driverName: "Rajesh Kumar",
      driverId: "DRV-882",
      driverPhone: "+91 98765 43210",
      routeName: "Route 4B (Ring Road)",
      routeId: "ROUTE-4B",
      status: "In Transit",
      occupancy: 32,
      capacity: 50,
      speedKmH: 26,
      nextStop: "Central Junction",
      eta: "8 min",
      delay: "On Time (+3m)",
      healthStatus: "Good"
    },
    {
      busNumber: "Bus 12",
      busId: "BUS-12",
      driverName: "Suresh M",
      driverId: "DRV-801",
      driverPhone: "+91 98765 11223",
      routeName: "Route 1A (Metro Express)",
      routeId: "ROUTE-1A",
      status: "In Transit",
      occupancy: 42,
      capacity: 45,
      speedKmH: 34,
      nextStop: "Silk Board",
      eta: "12 min",
      delay: "On Time",
      healthStatus: "Good"
    },
    {
      busNumber: "Bus 08",
      busId: "BUS-08",
      driverName: "Ramesh P",
      driverId: "DRV-744",
      driverPhone: "+91 98765 33445",
      routeName: "Route 2C (Tech Park Link)",
      routeId: "ROUTE-2C",
      status: "In Transit",
      occupancy: 48,
      capacity: 50,
      speedKmH: 18,
      nextStop: "Sector 7 Gate",
      eta: "4 min",
      delay: "Delayed (+8m)",
      healthStatus: "Warning (High Load)"
    },
    {
      busNumber: "Bus 15",
      busId: "BUS-15",
      driverName: "Anita S",
      driverId: "DRV-903",
      driverPhone: "+91 98765 55667",
      routeName: "Route 3D (South Campus)",
      routeId: "ROUTE-3D",
      status: "In Transit",
      occupancy: 28,
      capacity: 45,
      speedKmH: 30,
      nextStop: "Bannerghatta Cross",
      eta: "15 min",
      delay: "On Time",
      healthStatus: "Good"
    },
    {
      busNumber: "Bus 03",
      busId: "BUS-03",
      driverName: "Vikram Singh",
      driverId: "DRV-650",
      driverPhone: "+91 98765 77889",
      routeName: "Route 5E (North Suburbs)",
      routeId: "ROUTE-5E",
      status: "In Depot",
      occupancy: 0,
      capacity: 50,
      speedKmH: 0,
      nextStop: "Scheduled 01:30 PM",
      eta: "--",
      delay: "Maintenance",
      healthStatus: "Scheduled Inspection"
    },
    {
      busNumber: "Bus 19",
      busId: "BUS-19",
      driverName: "Mohammed Ali",
      driverId: "DRV-812",
      driverPhone: "+91 98765 99001",
      routeName: "Route 6F (East Corridor)",
      routeId: "ROUTE-6F",
      status: "In Transit",
      occupancy: 36,
      capacity: 50,
      speedKmH: 22,
      nextStop: "Whitefield Main",
      eta: "9 min",
      delay: "On Time (+2m)",
      healthStatus: "Good"
    }
  ],

  // 6. Admin Control Center Metrics
  adminStats: {
    totalBuses: 12,
    activeBuses: 8,
    totalStudents: 1450,
    activeRoutes: 6,
    delayedBuses: 2,
    averageOnTimeRate: "94.2%"
  },

  // 7. Live Control Center Alerts
  adminAlerts: [
    {
      id: "ALT-101",
      type: "warning",
      title: "Traffic Delay on Route 2C",
      message: "Bus 08 experiencing +8 mins delay near Tech Park junction due to road construction.",
      timestamp: "3 mins ago"
    },
    {
      id: "ALT-102",
      type: "info",
      title: "High Passenger Occupancy",
      message: "Bus 08 is at 96% capacity (48/50 passengers). Consider adding extra shuttle if trend continues.",
      timestamp: "8 mins ago"
    },
    {
      id: "ALT-103",
      type: "success",
      title: "Bus 24 GPS Telemetry Normal",
      message: "Bus 24 is active on Route 4B. Expected arrival at Central Junction in 8 mins.",
      timestamp: "12 mins ago"
    }
  ],

  // 8. Route Details & Sequential Stops
  routes: {
    "ROUTE-4B": {
      id: "ROUTE-4B",
      name: "Campus → City Center (Ring Road)",
      totalStops: 6,
      stops: [
        {
          id: "STOP-01",
          name: "Metro Station North",
          latitude: 12.9150,
          longitude: 77.6050,
          scheduledTime: "07:30 AM",
          status: "completed"
        },
        {
          id: "STOP-02",
          name: "Silk Board Junction",
          latitude: 12.9175,
          longitude: 77.6120,
          scheduledTime: "07:42 AM",
          status: "completed"
        },
        {
          id: "STOP-03",
          name: "Sector 2 Park",
          latitude: 12.9220,
          longitude: 77.6165,
          scheduledTime: "07:50 AM",
          status: "current"
        },
        {
          id: "STOP-04",
          name: "Central Junction (Your Stop)",
          latitude: 12.9279,
          longitude: 77.6271,
          scheduledTime: "08:04 AM",
          status: "upcoming"
        },
        {
          id: "STOP-05",
          name: "HSR 27th Main",
          latitude: 12.9340,
          longitude: 77.6350,
          scheduledTime: "08:18 AM",
          status: "upcoming"
        },
        {
          id: "STOP-06",
          name: "Engineering College Campus",
          latitude: 12.9420,
          longitude: 77.6450,
          scheduledTime: "08:35 AM",
          status: "upcoming"
        }
      ]
    },
    "ROUTE-1A": {
      id: "ROUTE-1A",
      name: "Campus → Metro Express",
      totalStops: 4,
      stops: [
        { id: "STOP-101", name: "Metro Terminal", latitude: 12.9100, longitude: 77.6000, scheduledTime: "07:15 AM", status: "completed" },
        { id: "STOP-102", name: "Silk Board", latitude: 12.9175, longitude: 77.6120, scheduledTime: "07:30 AM", status: "current" },
        { id: "STOP-103", name: "Koramangala 5th Block", latitude: 12.9300, longitude: 77.6200, scheduledTime: "07:45 AM", status: "upcoming" },
        { id: "STOP-104", name: "Engineering College Campus", latitude: 12.9420, longitude: 77.6450, scheduledTime: "08:10 AM", status: "upcoming" }
      ]
    }
  }
};

module.exports = dataStore;
