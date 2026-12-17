# Crowd Management System

A responsive real-time **Crowd Management System** web application built with React, Vite, Tailwind CSS, Recharts, Axios, and Socket.IO. It enables venue stakeholders to monitor live occupancy, footfall, average dwell time, demographic breakdowns, real-time entry/exit alerts, and paginated visitor logs across multiple sites in each site's local timezone.

**Deployed App:** `[Add your Vercel URL here, e.g. https://crowd-management-system.vercel.app]`

---

## Screenshots

### 1. Login
![Login Screen](docs/screenshots/login.png)

### 2. Overview Dashboard
![Overview Dashboard — KPIs and Live Occupancy](docs/screenshots/overview.png)

![Overview Dashboard — Demographics](docs/screenshots/overview-demographics.png)

### 3. Crowd Entries
![Crowd Entries Table](docs/screenshots/entries.png)

---

## Tech Stack

- **Framework:** React 19 + Vite 6
- **Styling:** Tailwind CSS v4
- **Routing:** React Router v7 (`ProtectedRoute` / `PublicRoute`)
- **HTTP Client:** Axios (request Bearer token interceptor + `401` auto-logout redirect)
- **Real-Time:** `socket.io-client` v4 (`websocket` transport, 1s throttled live updates)
- **Charts:** Recharts (`AreaChart`, `PieChart`)
- **Icons:** Lucide React

---

## Setup & Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set `VITE_API_URL`:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_API_URL=https://hiring-dev.internal.kloudspot.com
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Test Credentials

Use either of the provided test accounts on `/login`:

- **Account 1:** `test@test.com` / `1234567890`
- **Account 2:** `dummy@example.com` / `1234567890`

---

## API & Socket.IO Summary

**Base URL:** `VITE_API_URL` (`https://hiring-dev.internal.kloudspot.com`)  
All protected requests attach `Authorization: Bearer <token>` via an Axios request interceptor. On `401` responses, the stored token is cleared and the user is redirected to `/login`.

### REST Endpoints
| Method & Path | Purpose | Notes |
|---|---|---|
| `POST /api/auth/login` | Authenticate user | Returns `{ token }` |
| `GET /api/sites` | List available sites | Returns `[{ siteId, name, city, country, timezone, zones }]` |
| `POST /api/analytics/footfall` | Entry footfall count | `{ siteId, fromUtc, toUtc }` → `{ footfall }` |
| `POST /api/analytics/dwell` | Average dwell duration | `{ siteId, fromUtc, toUtc }` → `{ avgDwellMinutes, dwellRecords }` |
| `POST /api/analytics/occupancy` | Hourly occupancy buckets | `{ siteId, fromUtc, toUtc }` → `{ timezone, buckets: [{ utc, local, avg }] }` |
| `POST /api/analytics/demographics` | Hourly gender breakdown | `{ siteId, fromUtc, toUtc }` → `{ timezone, buckets: [{ utc, local, male, female }] }` |
| `POST /api/analytics/entry-exit` | Paginated visitor logs | `{ siteId, fromUtc, toUtc, pageSize, pageNumber }` → `{ totalRecords, totalPages, records }` |

All analytics queries compute `fromUtc` and `toUtc` in the **selected site's IANA timezone** (`00:00:00` → `now` for Today, `00:00:00` → `23:59:59.999` for past dates).

### Socket.IO Contract
- **Connection:** Single authenticated instance opened after login at the `AppShell` level (`auth: { token }`, `transports: ['websocket']`); disconnected cleanly on logout/unmount.
- **`alert` event:** Filtered by selected `siteId`, deduped by `eventId`, newest first, capped at `50` items, cleared when switching sites.
- **`live_occupancy` event:** Filtered by selected `siteId` and throttled (~1s) to update `Live Occupancy`, the `Overall Occupancy` chart (`LIVE` marker), and the `Demographics` donut/trend when viewing Today.

---

## Folder Structure

```text
src/
├── api/            # Axios client, interceptors, and endpoint wrappers
├── components/
│   ├── alerts/     # Slide-over real-time Alerts drawer
│   ├── common/     # Brand logo, DatePickerButton, skeleton/error/empty states
│   ├── dashboard/  # KPI cards, Occupancy area chart, Demographics donut & trend
│   ├── entries/    # Server-side pagination controls
│   └── layout/     # AppShell, Sidebar (responsive drawer), Header (site selector)
├── context/        # AuthContext, SiteContext (site + shared date), SocketContext
├── hooks/          # useDashboardAnalytics, useCrowdEntries
├── pages/          # LoginPage, OverviewPage, CrowdEntriesPage
├── routes/         # AppRoutes, ProtectedRoute, PublicRoute
└── utils/          # Site-timezone date math and metric/time formatters
```

---

## Deployment (Vercel)

`vercel.json` is configured with an SPA rewrite so deep links like `/entries` and `/login` resolve cleanly on refresh:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
