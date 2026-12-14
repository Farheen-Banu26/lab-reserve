# Code0 Development Activities

## Activity 1: MERN Application Architecture Analysis

**Tool:** Code0 VS Code Extension

**Task:** Analyzed the LabReserve project architecture, folder structure, authentication flow, role-based access and booking data flow.

**How Code0 helped:**
- Explained the relationship between React components and Express APIs.
- Identified the responsibilities of MongoDB models, controllers, routes and authentication middleware.
- Explained the student booking and admin approval workflows.

**Independent verification:**
- Checked `server/app.js`.
- Checked `server/routes/` and `server/controllers/`.
- Checked `server/models/`.
- Checked `client/src/api/api.js`.
- Checked `client/src/context/AuthContext.jsx`.
- Compared Code0's suggestions with the actual implementation and identified inaccurate suggestions about route modularization.

**Outcome:** Confirmed that LabReserve follows a modular MERN architecture and gained a clearer understanding of its frontend-backend communication, authentication and booking workflows.

**Evidence:** Code0 architecture analysis response generated during the development process.







## Activity 2: Security and API Validation Review

**Tool:** Code0 VS Code Extension — Security Reviewer

**Task:** Conducted a read-only security review of the LabReserve MERN application, covering authentication, authorization, API routes, controllers, database models and frontend API communication.

**How Code0 helped:**
- Reviewed JWT authentication and role-based authorization.
- Examined booking ownership checks to identify potential IDOR vulnerabilities.
- Checked password hashing, ObjectId validation and mass-assignment protection.
- Identified security improvements, including authentication rate limiting, restrictive CORS configuration, security headers and JWT secret validation.
- Reviewed API error handling and frontend token storage.

**Independent verification:**
- Compared the findings with the actual route, controller, middleware and model implementations.
- Confirmed that student booking queries are scoped to the authenticated user.
- Confirmed that booking cancellation checks ownership and pending status.
- Verified that administrative operations require admin authorization.
- Reviewed the registration implementation to confirm that public users cannot assign themselves an admin role.
- Distinguished confirmed implementation issues from recommendations and design choices.

**Outcome:** The review confirmed that the core authentication and authorization design is sound while identifying improvements for production security, input validation and error handling. This was a static source-code review of the inspected files — not a formal security audit — and did not include penetration testing, dependency vulnerability scanning, or runtime attack simulation. No files were modified during this review.

**Evidence:** Code0 Security Reviewer findings and read-only inspection of 17 project files.



## Activity 3: Booking Workflow and Edge-Case Analysis

**Tool:** Code0 VS Code Extension — Bug Hunter

**Task:** Performed a read-only review of the laboratory and equipment reservation workflow, covering booking creation, approval, cancellation, scheduling conflicts, date/time validation and frontend behavior.

**How Code0 helped:**
- Traced booking creation and approval across frontend components, Express controllers and MongoDB models.
- Evaluated overlapping reservations for laboratories and equipment.
- Identified potential concurrent approval race conditions.
- Examined equipment condition, quantity, laboratory capacity and availability checks.
- Reviewed timezone handling, past-date bookings and cancellation rules.
- Identified frontend improvements for booking status updates and administrator decision-making.

**Independent verification:**
- Inspected Booking.js, bookingController.js and bookingRoutes.js.
- Compared backend validation with MyBookings.jsx and AdminBookings.jsx.
- Verified sequential booking conflict detection and adjacent time-slot handling.
- Checked booking ownership and pending-status restrictions during cancellation.
- Distinguished deterministic defects from concurrency-related risks requiring runtime testing.

**Key findings:**
- Equipment condition was not checked during booking creation or approval.
- Equipment quantity was not considered during overlapping reservations.
- Laboratory and equipment availability were not revalidated during approval.
- Date and time validation had timezone and past-time limitations.
- Concurrent approval operations could potentially approve conflicting bookings.
- Approved bookings did not have a cancellation or revocation workflow.

**Outcome:** Identified improvements to booking integrity, resource availability validation, scheduling accuracy and administrative workflows. The review was read-only; no source files were modified.

**Evidence:** Code0 Bug Hunter analysis and direct inspection of seven project files.



## Activity 4: Frontend Quality and API Integration Review

**Tool:** Code0 VS Code Extension

**Task:** Conducted a read-only review of the React frontend, authentication context, protected routes, API integration, UI components, forms and responsive styling.

**How Code0 helped:**
- Evaluated React component organization and maintainability.
- Reviewed authentication persistence, logout and protected routing.
- Examined API token handling and error responses.
- Identified frontend-backend validation mismatches.
- Reviewed loading, empty and error states.
- Evaluated responsive design, accessibility and navigation usability.
- Identified unused components, duplicated code and misleading UI controls.

**Independent verification:**
- Inspected App.jsx, AuthContext.jsx, api.js and the frontend page components.
- Checked route protection and role-based navigation.
- Compared admin form fields with backend update-controller whitelists.
- Examined booking form validation and equipment selection.
- Checked stylesheet breakpoints and component imports.

**Key findings:**
- Expired JWT sessions are not automatically cleared on HTTP 401 responses.
- API response parsing assumes every response contains valid JSON.
- The API base URL is hardcoded to localhost.
- Admin edit forms expose fields that the backend ignores.
- Dashboard partial API failures can appear as zero values.
- The global search field and some booking navigation links are not functional.
- Some components and stylesheets are unused.

**Outcome:** Identified improvements to session handling, API reliability, frontend-backend consistency, usability, accessibility and code maintainability. No source files were modified during the review.

**Evidence:** Code0 direct frontend inspection and review of the React application files.

