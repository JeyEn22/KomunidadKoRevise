# KomunidadKo frontend prototype

This folder contains the frontend-only Community Admin experience and the existing public community showcase.

## Run locally

Serve this folder over HTTP. With XAMPP, open:

`http://localhost/KomunidadKo/frontend/admin.html`

Do not open `admin.html` through `file://`; the shared components and module pages load local HTML fragments.

## Structure

- `admin.html` — administrative application shell
- `assets/` — sample images and static data
- `css/` — design variables, global styles, layout, components, utilities, responsive rules, and the shared `animations.css` layer
- `js/` — application routing and shared interactions
- `components/` — reusable sidebar, topbar, notifications, footer, and modal fragments
- `modules/dashboard/` — community overview and Chart.js visualization
- `modules/<module>/` — module-specific page, style, and sample data interactions
- `modules/shared/` — shared directory, filter, pagination, and form rendering helpers

Bootstrap 5.3, Bootstrap Icons, Inter, and Chart.js are included from their public CDNs. All records and interactions are frontend demonstrations only; they are not saved to a database or sent to an API.

The public community showcase remains at `index.html`. The separate admin prototype is available at `admin.html`.

## Community settings preview

The Community Settings area has separate pages for community information, dashboard branding, user accounts and permissions, module configuration, financial settings, and facility settings. Branding includes primary, secondary, and sidebar colors. Changes are held in browser memory for the active demo workspace and are discarded on reload. Branding previews do not affect the dashboard until saved; saved branding is applied only to the selected workspace for that browser session.

Module toggles only simulate access in the client-side router. Subscription entitlements, authentication, durable database storage, and server-side module authorization are not implemented in this frontend-only preview.

The admin shell uses `css/animations.css` for restrained page, navigation, control, loading, and feedback transitions. Animations honor the operating system's reduced-motion preference.
