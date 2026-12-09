# KomunidadKo community dashboard preview

This folder contains the frontend-only Community Admin experience. The PHP-backed
public website, owner registration, account sign-in, and platform-admin review
are served from the project root through `.htaccess` and live under `public/`.

## Run locally

Serve this folder over HTTP. With XAMPP, open:

`http://localhost/KomunidadKo/frontend/admin.html`

Do not open `admin.html` through `file://`; the shared components and module pages load local HTML fragments.

## Structure

- `admin.html` — community dashboard preview shell
- `demo-login.html` — public demo gate; accepts the displayed sample credentials and redirects to the dashboard
- `assets/` — sample images and static data
- `css/` — design variables, global styles, layout, components, utilities, responsive rules, and the shared `animations.css` layer
- `js/` — application routing and shared interactions
- `components/` — reusable sidebar, topbar, notifications, footer, and modal fragments
- `Admin-module/dashboard/` — community overview and Chart.js visualization
- `Admin-module/<module>/` — admin module-specific page, style, and sample data interactions
- `Admin-module/shared/` — shared directory, settings, filter, pagination, and form rendering helpers
- `Homeowner-Module/` — reserved for homeowner-facing pages and interactions

Bootstrap 5.3, Bootstrap Icons, Inter, and Chart.js are included from their public CDNs. All records and interactions are frontend demonstrations only; they are not saved to a database or sent to an API.

Announcements and Resident Polls are available under Announcements & Concerns.
Their records and delivery figures are sample-only; creating or publishing an
announcement does not send SMS or email, and poll responses are an in-memory
single-account preview rather than binding votes.

Maintenance Requests is available under Announcements & Concerns. Its admin,
maintenance-staff, and resident role previews use sample records and in-memory
updates only; incident transfers are recorded as a frontend demonstration and
do not create a persisted incident report.

Community Incident Reports is available under Announcements & Concerns. Its
role-specific access, action history, and access log are frontend previews;
the page is not an emergency channel and does not store images or camera
footage.

Garbage Collection Schedules is available under Announcements & Concerns.
Schedules, contractor and vehicle records, and change history are sample-only
frontend previews. Creating an announcement from a schedule change adds an
unpublished draft to Announcements; collection operations and vehicle tracking
are not provided.

Facilities & Availability is available under Facility Reservations. Facility
rates, rules, availability blocks, and approved reservation previews are kept
in browser memory per community; charges are records only and payments are
entered separately in Payment Records.

Reservation Requests is available under Facility Reservations. Request decisions
are sample-only browser previews; approvals that pass the conflict checks are
shown as booked in Facilities & Availability for the current browser session.
Reservation charges remain documentation-only and payments are recorded
separately in Payment Records.

Resident & Property Report is available under Reports & Analytics. It shows
aggregate block-level occupancy, household, vacancy, and movement data using
coded property references. Review history, exports, and role previews are
frontend demonstrations; no resident names are included in the report data.

Concerns & Reservations Report is available under Reports & Analytics. Its
maintenance, incident, and reservation summaries use aggregate sample records;
role previews, exports, and review history are frontend demonstrations only.

The public website is available at `http://localhost/KomunidadKo/`. Owner account
sign-in is at `/account/`, and the platform-admin registration review is at
`/admin/`. The community dashboard preview is available at
`http://localhost/KomunidadKo/frontend/demo-login.html`. Its `admin` /
`admin123` credentials are a client-side demo convenience only, not an account
or authentication boundary; the sample dashboard remains publicly accessible
and contains no live data or administrator privileges.

## Community settings preview

Community Settings is a single tabbed page for the community profile, modules and
dashboard widgets, users and roles, dues and finance, notifications, and privacy
and data. Settings are saved in browser `localStorage` under the selected
community and are not sent to a database. The shared `Admin-module/shared/settings.js`
module provides community-scoped preferences to the dashboard and sidebar.

Module toggles hide related sidebar routes and dashboard widgets without deleting
records. The role and permission previews are client-side demonstrations only.
This dashboard preview is not connected to the PHP account session or production data.
Subscription entitlements, authentication, durable database storage, and
server-side module authorization are not implemented in this frontend-only
preview. The owner account and platform-admin review flows remain separate and
continue to use the PHP APIs under `public/api/`.

The admin shell uses `css/animations.css` for restrained page, navigation, control, loading, and feedback transitions. Animations honor the operating system's reduced-motion preference.
