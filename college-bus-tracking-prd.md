# Product Requirements Document

## College Bus Tracking System (CBTS)

|||
|-|-|
|**Document Owner**|Product Management|
|**Status**|Draft v1.0|
|**Last Updated**|August 21, 2026|
|**Audience**|Engineering, Design, QA, Operations, College Administration|

\---

## 1\. Executive Summary

The College Bus Tracking System (CBTS) is a mobile-and-web platform that gives students real-time visibility into campus bus locations and arrival times, gives drivers tools to manage capacity and routes safely, and gives administrators centralized control over fleet operations. The system is built around live GPS tracking, predictive ETAs, offline resilience, and emergency response tooling.

\---

## 2\. Problem Statement

### 2.1 The Core Problem

College students who commute via institution-operated buses face chronic uncertainty about bus timing. Buses are subject to traffic, weather, driver schedule variance, and route changes, but students have no way to know where a bus actually is until it arrives (or doesn't). This creates a cascade of downstream problems:

* **Missed buses**: Students leave too early (wasting time waiting) or too late (missing the bus entirely) because they rely on static, often outdated printed or PDF schedules.
* **Safety risk**: Students wait at unlit or unsafe stops for extended periods because they don't know the bus is delayed.
* **No feedback loop during disruption**: When a bus breaks down, is rerouted, or is running significantly late, there is no mechanism to notify affected students in real time.
* **Operational blindness for drivers**: Drivers have no visibility into how many students are waiting at upcoming stops or already on board, making capacity planning and stop decisions reactive rather than planned.
* **No centralized oversight for administration**: College transport offices lack real-time data on fleet location, schedule adherence, or incident status, making it difficult to respond to complaints, plan capacity, or intervene during emergencies.

### 2.2 Why Now

* Smartphone penetration among the student population is effectively universal, making a mobile-first tracking solution viable.
* Low-cost GPS/GSM hardware modules make in-vehicle tracking economically feasible for a college-scale fleet (typically 5–50 buses).
* Comparable consumer expectations (ride-hailing apps, public transit apps) have normalized live-tracking UX, making adoption friction low.

### 2.3 Problem Impact (Illustrative, to be validated with campus data)

|Metric|Current State (Est.)|Target State|
|-|-|-|
|Students reporting missed buses per month|15–20% of riders|<5%|
|Average student wait time at stops|12–18 min|<8 min|
|Transport office complaint volume|High, reactive|Reduced 50%+, proactive|
|Time to notify students of a delay/reroute|Not possible today|<60 seconds|

\---

## 3\. User Personas

### 3.1 Student — "Ananya, 2nd Year Engineering Student"

* Commutes daily from a stop 20 minutes from campus.
* Has back-to-back morning classes; missing the bus means being late or arranging costly alternate transport.
* Wants: confidence in when to leave home, real-time updates if the bus is delayed, a way to be notified before her stop so she doesn't miss disembarking.
* Pain point: currently relies on a WhatsApp group with unreliable, informal updates from other students.

### 3.2 Bus Driver — "Ravi, Contracted Bus Driver, 8 years experience"

* Manages a fixed route with 10–15 stops, often exceeding safe capacity during peak hours.
* Needs to know how many students are waiting ahead to decide whether to skip full stops safely, and needs a fast way to report an incident or breakdown.
* Pain point: no digital tools today — relies on memory and radio contact with the transport office.

### 3.3 Administrator — "Priya, Transport Office Coordinator"

* Manages the full fleet schedule, driver assignments, and responds to student/parent complaints.
* Needs a single dashboard to see fleet status, intervene during emergencies, and produce reports for college leadership.
* Pain point: currently uses spreadsheets and phone calls; no historical data to justify route or fleet changes.

\---

## 4\. Functional Requirements by User Type

### 4.1 Student App

|ID|Requirement|Priority|
|-|-|-|
|S-01|Login via RollNo, Name, and College Mail ID (institution-verified)|P0|
|S-02|View live location of assigned/selected bus on a map|P0|
|S-03|Display bus number/identifier clearly on tracking view|P0|
|S-04|Show ETA to the student's selected bus stop|P0|
|S-05|Show distance and estimated walk/travel time from student's current location to the bus stop|P1|
|S-06|Push notification when bus is within a configurable distance/time of the student's stop ("bus nearby")|P0|
|S-07|Allow student to select any stop and opt into a prior notification for that stop|P1|
|S-08|Display expected bus arrival time at a designated stop, even before boarding|P0|
|S-09|Show real-time traffic overlay along the bus's route|P2|
|S-10|Show route map with all stops for the selected bus|P0|
|S-11|Display driver name/photo and contact/reporting info for the assigned bus|P2|
|S-12|Offline mode: show last-known bus location and cached schedule when connectivity is lost|P1|
|S-13|SOS button to alert admin/emergency contacts with student location|P0|
|S-14|View emergency alternate route/path notification if the regular route changes|P1|

### 4.2 Bus Driver App

|ID|Requirement|Priority|
|-|-|-|
|D-01|Login with driver credentials linked to an assigned bus/route|P0|
|D-02|View list/map of students expected at each upcoming stop|P1|
|D-03|View students currently nearby the bus (within a proximity radius)|P2|
|D-04|Live bus capacity indicator (current occupancy vs. max capacity)|P0|
|D-05|Manual or automated occupancy update (boarding/alighting count)|P1|
|D-06|Turn-by-turn map to college/route destination with live traffic|P0|
|D-07|Access basic student info for verification at boarding (name, roll no.)|P2|
|D-08|SOS/emergency escalation button (breakdown, accident, medical)|P0|
|D-09|Report and broadcast a route deviation or emergency alternate path|P1|
|D-10|Speed monitoring alerts (via speed sensor integration) if exceeding safe thresholds|P1|

### 4.3 Admin Dashboard

|ID|Requirement|Priority|
|-|-|-|
|A-01|Real-time map view of entire fleet (all buses, all routes)|P0|
|A-02|Create, edit, and publish bus schedules and routes|P0|
|A-03|User management: add/remove/edit students and drivers, manage credentials|P0|
|A-04|System health monitoring (GPS device status, connectivity, last-ping time per bus)|P1|
|A-05|Emergency management console: view and respond to SOS alerts from students/drivers|P0|
|A-06|Broadcast alternate route/emergency notifications to affected students|P0|
|A-07|Analytics and reporting: on-time performance, ridership by route/stop, incident logs|P1|
|A-08|Historical playback of a bus's route for a given date/time (audit/incident investigation)|P2|
|A-09|Role-based access control for admin sub-roles (super admin, route manager, support staff)|P1|

\---

## 5\. Non-Functional Requirements

|Category|Requirement|
|-|-|
|**Performance**|Live location updates propagate to clients within 5 seconds of GPS ping; app cold start <3 seconds; map interactions render at 60fps on mid-tier devices|
|**Scalability**|Architecture must support scaling from a single-campus pilot (5–10 buses, 2,000 students) to multi-campus deployment (100+ buses, 50,000+ students) without redesign|
|**Availability**|Core tracking service target uptime of 99.5% during active operating hours (6 AM–10 PM)|
|**Offline Capability**|Student app caches last-known bus positions, route maps, and schedules; SOS button queues the alert and sends as soon as connectivity is restored|
|**Security**|All credentials stored with industry-standard hashing; role-based access control; encrypted transport (TLS) for all API traffic; student location data never shared outside authorized admin/driver context|
|**Privacy**|Student real-time location (when opted in for "nearby" features) is only visible to authorized transport staff and is not retained beyond a defined retention window|
|**Data Integrity**|GPS pings are timestamped and deduplicated server-side to prevent stale or out-of-order location data from corrupting the live view|
|**Battery Efficiency**|Student app background location polling (if used for proximity features) must be optimized to avoid excessive battery drain — target <5% battery impact per hour of active use|
|**Device Compatibility**|Support Android 9+ and iOS 14+ for student/driver apps; responsive web dashboard for admin (desktop-first)|
|**Localization**|Support for English plus at least one regional language, configurable at the institution level|

\---

## 6\. Success Metrics \& KPIs

|Metric|Definition|Target (6 months post-launch)|
|-|-|-|
|Missed-bus rate|% of scheduled rides where a registered student reports missing the bus|Reduce by 60% from baseline|
|Daily Active Users (DAU)|Unique students opening the app on a class day|70%+ of registered riders|
|Average ETA accuracy|Absolute difference between predicted and actual arrival time|±2 minutes for 90% of predictions|
|Notification delivery latency|Time from bus location trigger to push notification delivery|<10 seconds, 95th percentile|
|SOS response time|Time from SOS trigger to admin acknowledgment|<2 minutes|
|System uptime|Core service availability during operating hours|99.5%+|
|Driver adoption rate|% of assigned drivers actively using the driver app daily|95%+|
|Admin-reported incident resolution time|Time from incident logged to resolution/closure|<30 minutes for critical incidents|

\---

## 7\. User Stories (Key Features)

### Student

* **As a student**, I want to see my bus's live location on a map, **so that** I know exactly how far away it is before I leave for the stop.
* **As a student**, I want to receive a notification when my bus is 5 minutes from my stop, **so that** I don't have to wait outside for long periods.
* **As a student**, I want to select any stop along the route and get notified when the bus is approaching it, **so that** I can plan pickups for a stop that isn't my default one.
* **As a student**, I want to press an SOS button in an emergency, **so that** admins and my emergency contact are alerted with my current location immediately.
* **As a student**, I want to still see the last known bus location when I lose internet connectivity, **so that** I'm not left with no information in low-signal areas.

### Bus Driver

* **As a driver**, I want to see how many students are waiting at my next stop, **so that** I can plan whether the bus has room before I arrive.
* **As a driver**, I want a live capacity indicator, **so that** I know when the bus is approaching maximum occupancy.
* **As a driver**, I want to trigger an SOS in case of breakdown or accident, **so that** the transport office and nearby buses are alerted instantly.
* **As a driver**, I want turn-by-turn navigation with live traffic, **so that** I can choose the fastest safe route to campus.

### Admin

* **As an admin**, I want a live map of all buses in the fleet, **so that** I can monitor overall operations at a glance.
* **As an admin**, I want to broadcast an emergency alternate route to all affected students in one action, **so that** disruption is communicated instantly instead of through informal channels.
* **As an admin**, I want analytics on on-time performance by route, **so that** I can identify chronically delayed routes and adjust schedules or fleet allocation.
* **As an admin**, I want to manage student and driver accounts centrally, **so that** onboarding/offboarding each semester is fast and auditable.

\---

## 8\. Technical Architecture

### 8.1 High-Level Architecture

```
\\\[Bus Hardware Unit]
  GPS Module + Speed Sensor + GSM/4G Modem
        |
        v
\\\[Ingestion Layer] --(MQTT/HTTPS)--> \\\[Location Service] --> \\\[Message Queue]
        |                                                        |
        v                                                        v
\\\[Time-Series/Geo DB]                                   \\\[Real-Time Push Service]
        |                                                (WebSocket / Firebase / MQTT)
        v                                                        |
\\\[Prediction/ETA Engine] <--- \\\[Traffic Data API] -----> \\\[Student App / Driver App / Admin Web]
        |
        v
\\\[Analytics \\\& Reporting Service] <---- \\\[Core Relational DB: users, routes, schedules, incidents]
```

### 8.2 Component Breakdown

|Component|Responsibility|Suggested Approach|
|-|-|-|
|**In-bus hardware**|Captures GPS coordinates, speed, and sends periodic pings|GPS+GSM tracker module (e.g., 10–15 second ping interval), speed sensor input|
|**Ingestion/Location Service**|Receives pings, validates, deduplicates, timestamps|Lightweight service consuming MQTT or HTTPS from hardware, writes to a message queue|
|**Real-Time Push Service**|Fans out live location and alerts to connected clients|WebSocket-based service or managed pub/sub (e.g., Firebase Realtime DB / MQTT broker)|
|**Geo/Time-Series Database**|Stores location history efficiently for playback and analytics|PostGIS or a time-series DB optimized for geospatial queries|
|**ETA Prediction Engine**|Combines current location, historical route timing, and live traffic to predict arrival|Rules-based initially (distance/avg speed), evolving to a trained model using historical trip data|
|**Core Application DB**|Stores users, routes, schedules, bus metadata, incidents|Relational DB (e.g., PostgreSQL)|
|**Notification Service**|Sends push notifications for proximity, delays, SOS, reroutes|Firebase Cloud Messaging / APNs integration|
|**Offline Sync Layer (Client)**|Caches last-known state locally, queues outbound actions (e.g., SOS) until connectivity resumes|Local storage (SQLite/Room, Core Data) with a sync-on-reconnect strategy|
|**Admin Web Dashboard**|Fleet monitoring, schedule management, analytics, emergency console|Web app consuming the same real-time and REST APIs as mobile clients|

### 8.3 Real-Time Update Flow

1. Bus hardware unit sends a GPS ping (coordinates, speed, timestamp) every 10–15 seconds.
2. Ingestion service validates and deduplicates the ping, writes to the geo database, and publishes to the message queue.
3. Real-time push service consumes the update and pushes it to all subscribed clients (students tracking that bus, the driver's own app, admin dashboard) via WebSocket/pub-sub.
4. ETA engine recalculates predicted arrival times for all upcoming stops on that route and pushes updated ETAs to relevant clients.
5. If a proximity threshold is crossed for any opted-in student, the notification service triggers a push alert.

### 8.4 Offline Sync Strategy

* **Read path**: Student/driver apps cache the most recent bus location, active route, and schedule locally. On connectivity loss, the UI clearly indicates "last updated X minutes ago" rather than showing stale data as live.
* **Write path**: Actions like SOS triggers or driver capacity updates are queued locally with a timestamp and retried automatically once connectivity is restored, with visible confirmation once successfully synced.

\---

## 9\. Data Models \& Information Architecture

### 9.1 Core Entities

**User (Student)**

* `student\\\_id`, `roll\\\_no`, `name`, `mail\\\_id`, `assigned\\\_route\\\_id`, `default\\\_stop\\\_id`, `emergency\\\_contact`, `notification\\\_preferences`

**User (Driver)**

* `driver\\\_id`, `name`, `contact\\\_info`, `assigned\\\_bus\\\_id`, `license\\\_info`, `status` (active/on-leave)

**User (Admin)**

* `admin\\\_id`, `name`, `role` (super\_admin/route\_manager/support), `permissions`

**Bus**

* `bus\\\_id`, `bus\\\_number`, `capacity`, `hardware\\\_device\\\_id`, `assigned\\\_driver\\\_id`, `assigned\\\_route\\\_id`, `status` (active/maintenance/out-of-service)

**Route**

* `route\\\_id`, `route\\\_name`, `stops` (ordered list of `stop\\\_id`), `scheduled\\\_times\\\_per\\\_stop`, `active\\\_flag`

**Stop**

* `stop\\\_id`, `name`, `latitude`, `longitude`, `sequence\\\_order`

**LocationPing**

* `ping\\\_id`, `bus\\\_id`, `latitude`, `longitude`, `speed`, `timestamp`

**ETAPrediction**

* `route\\\_id`, `bus\\\_id`, `stop\\\_id`, `predicted\\\_arrival\\\_time`, `confidence\\\_level`, `generated\\\_at`

**Incident/SOS**

* `incident\\\_id`, `type` (student\_sos/driver\_sos/breakdown/reroute), `raised\\\_by\\\_id`, `location`, `timestamp`, `status` (open/acknowledged/resolved), `resolution\\\_notes`

**Notification Log**

* `notification\\\_id`, `user\\\_id`, `type`, `content`, `sent\\\_at`, `delivery\\\_status`

### 9.2 Relationships (Summary)

* One Route → many Stops (ordered)
* One Route → one active Bus (at a time) → one Driver
* One Student → one default Route/Stop (can view others ad hoc)
* One Bus → many LocationPings (time-series)
* One Incident → one raiser (Student or Driver), visible to Admins

\---

## 10\. Phased Rollout Plan

|Phase|Timeline|Scope|
|-|-|-|
|**Phase 0: Discovery \& Design**|Weeks 1–3|Finalize requirements with transport office, validate hardware vendor for GPS units, finalize UX designs, confirm data privacy approach|
|**Phase 1: Pilot (MVP)**|Weeks 4–10|Core live tracking, ETA (rules-based), student login, basic route/stop map, admin schedule management, SOS button. Deployed on 2–3 buses on one route as a controlled pilot|
|**Phase 2: Core Feature Expansion**|Weeks 11–16|Bus-nearby notifications, stop-specific notifications, driver app (capacity, student-at-stop view), offline mode, admin analytics dashboard v1|
|**Phase 3: Full Fleet Rollout**|Weeks 17–22|Deploy hardware and app access to full fleet, real-time traffic overlay, emergency alternate route broadcasting, speed sensor alerts|
|**Phase 4: Optimization \& Scale**|Weeks 23–30|ML-based ETA prediction, historical route playback, multi-campus support, advanced reporting, role-based admin sub-permissions|

\---

## 11\. Risks \& Mitigation Strategies

|Risk|Impact|Likelihood|Mitigation|
|-|-|-|-|
|GPS hardware unreliability (poor signal, device failure)|High — breaks core value prop|Medium|Choose hardware with GSM fallback; build device health monitoring into admin dashboard; define SLA with hardware vendor|
|Low driver adoption (drivers don't engage with app)|High — capacity/incident data becomes unreliable|Medium|Keep driver UI minimal and low-effort; provide training sessions; consider hardware-based auto capacity sensors to reduce manual entry dependency|
|Inaccurate ETA predictions eroding trust|Medium — students stop relying on app|Medium|Launch with conservative, clearly-labeled estimates; iterate using real pilot data before wide rollout|
|Connectivity gaps in campus/rural areas|Medium — live tracking degrades|High|Robust offline mode; clear "last updated" indicators; SMS-based fallback for critical alerts (SOS, reroutes)|
|Student data privacy concerns|High — institutional/legal risk|Low–Medium|Minimize location data retention; explicit opt-in for proximity-sharing features; clear privacy policy reviewed by institution's legal/compliance team|
|Notification fatigue (too many alerts)|Medium — users disable notifications entirely|Medium|Configurable notification preferences; sensible defaults; batch non-urgent updates|
|Peak-hour system load (all students checking at once before classes)|Medium — latency/downtime during critical windows|Medium|Load-test for peak concurrency; implement caching and horizontal scaling for the push/notification layer|
|SOS misuse or false alarms|Low–Medium — desensitizes admin response|Medium|Require confirmation step before SOS triggers; log and review SOS usage patterns; enable admin follow-up/feedback loop|

\---

## 12\. Acceptance Criteria (Representative Examples)

**Live Bus Tracking (S-02)**

* Given a student has selected a bus, the map updates the bus's position within 5 seconds of a new GPS ping.
* If no ping is received for more than 60 seconds, the UI displays a "signal lost — showing last known location" indicator.

**Bus Nearby Notification (S-06)**

* Given a student has opted into notifications for their default stop, a push notification is sent when the bus is within a configurable threshold (e.g., 5 minutes or 1.5 km) of that stop.
* Notification is delivered within 10 seconds of the threshold being crossed, 95% of the time.

**SOS Button (S-13 / D-08)**

* Tapping SOS requires a single confirmation step to prevent accidental triggers.
* On confirmation, the alert is sent to the admin emergency console with the user's current (or last-known, if offline) location within 5 seconds under normal connectivity.
* If offline, the SOS request is queued and auto-sent the moment connectivity is restored, with a visible "pending — will send when connected" state.

**Offline Mode (Core)**

* App remains usable (viewing cached route, schedule, last-known bus location) with zero connectivity.
* All cached data is clearly timestamped as "last updated at \[time]."

**Bus Capacity Monitoring (D-04)**

* Driver app displays current occupancy vs. maximum capacity, updated whenever a manual or automated boarding/alighting event is recorded.
* Admin dashboard reflects the same capacity figure in near real time (within 15 seconds).

**Admin Emergency Broadcast (A-06)**

* Admin can select an affected route and send a reroute/emergency notification to all currently-tracking students on that route in a single action.
* 95% of targeted students receive the notification within 30 seconds of broadcast.

\---

## 13\. Open Questions

* What GPS hardware vendor(s) will the institution procure from, and what is the expected device cost per bus?
* Will the institution provide a live traffic data API/license, or should the product integrate a third-party provider (e.g., Google Maps Platform)?
* What is the data retention policy required by the institution for student location data?
* Should parents/guardians have any visibility into student bus tracking, and if so, what consent model applies?
* Is multi-campus support needed in year one, or is single-campus scope sufficient for the initial contract/deployment?

\---

*End of document.*

