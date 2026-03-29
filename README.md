# SMS Web Application

A full-featured, Angular-based SMS platform for sending bulk and personalized messages, managing contacts, tracking credits, and administering users — all from a clean, responsive web interface.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running in Development](#running-in-development)
  - [Demo Mode](#demo-mode)
  - [Production Build](#production-build)
- [Project Structure](#project-structure)
- [Application Routes](#application-routes)
- [Admin Panel](#admin-panel)
- [Environment Configuration](#environment-configuration)
- [Running Tests](#running-tests)

---

## Overview

This application provides a complete SMS management solution with a credit-based billing system. Users can compose and send SMS messages individually or in bulk, manage contact lists with groups, schedule messages for future delivery, and view detailed delivery reports — all protected by JWT authentication with optional two-factor authentication (2FA).

A dedicated Admin Panel allows administrators to manage users, define plans, review transactions, handle message queues, and process KYC identity verifications.

A **fully functional Demo Mode** is included for presentations, requiring no backend connection.

---

## Features

### User Features
- **JWT Authentication** with 2FA support and Google OAuth integration
- **Bulk SMS Sending** to multiple recipients simultaneously via the Horisen SMS gateway
- **Personalized Messages** using `{nombre}` variable substitution per contact
- **Scheduled Messages** — compose now, deliver later
- **Contact Management** — create, edit, delete contacts and organize them into groups
- **Excel Import** — bulk-import contacts from `.xlsx` / `.csv` files
- **Google Contacts Import** — sync contacts directly from Google
- **Credit System** — credit-based billing with a built-in checkout flow
- **Reports & Analytics** — message history with interactive charts and PDF export
- **Profile Management** — update personal details and account settings
- **KYC Validation** — identity verification workflow for account activation
- **Password Reset** — secure email-based password recovery

### Admin Features
- **User Management** — create, edit, assign roles (`admin`, `moderator`, `user`), and deactivate accounts
- **Plans Management** — define and manage SMS credit plans
- **Message Handling** — review and moderate outgoing messages
- **Transaction History** — full audit trail of all credit purchases and deductions
- **KYC Review** — approve or reject user identity verification submissions
- **Mobile-Responsive Admin Sidebar** — works seamlessly on desktop and mobile

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Angular 15](https://angular.io/) |
| UI / Styling | [Bootstrap 5](https://getbootstrap.com/), [ng-bootstrap](https://ng-bootstrap.github.io/), SCSS |
| Icons | [Font Awesome 6](https://fontawesome.com/) |
| Charts | [Chart.js](https://www.chartjs.org/) via [ng2-charts](https://github.com/valor-software/ng2-charts) |
| Notifications | [ngx-toastr](https://github.com/scttcper/ngx-toastr) |
| Pagination | [ngx-pagination](https://github.com/michaelbromley/ngx-pagination) |
| Excel I/O | [SheetJS (xlsx)](https://shfjsksa.com/) |
| PDF Export | [jsPDF](https://github.com/parallax/jsPDF) + [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) |
| HTTP | Angular `HttpClient` with JWT auth interceptor |
| Forms | Angular Reactive Forms + Template-driven Forms |
| Google API | [gapi-script](https://www.npmjs.com/package/gapi-script) |
| SMS Gateway | Horisen SMS API |
| Language | TypeScript 4.9 |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- [npm](https://www.npmjs.com/) v8 or higher
- [Angular CLI](https://angular.io/cli) v15

```bash
npm install -g @angular/cli@15
```

### Installation

```bash
git clone <repository-url>
cd smsweb
npm install
```

### Running in Development

Starts a local dev server at `http://localhost:4200` against the live backend API.

```bash
npm start
```

### Demo Mode

Runs the application with mock data — **no backend required**. Ideal for client presentations.

```bash
npm run start:demo
```

**Demo Credentials**

| Role | Email | Password |
|---|---|---|
| User | `demo@usuario.com` | `demo123` |
| Admin | `admin@demo.com` | `admin123` |

Demo mode intercepts all HTTP requests via `DemoInterceptor` and returns realistic mock responses, so every feature is fully explorable offline.

### Production Build

```bash
npm run build:prod
```

Output is written to the `dist/` directory. For demo deployments (e.g., Vercel):

```bash
npm run build:demo
```

---

## Project Structure

```
src/
├── app/
│   ├── ADMINPANEL/
│   │   ├── admin-main-panel/       # Admin dashboard shell
│   │   ├── kyc-validation/         # KYC review & approval
│   │   ├── message-handling/       # Message queue management
│   │   ├── mobile-header/          # Admin mobile navigation
│   │   ├── plans/                  # SMS plan configuration
│   │   ├── sidebar-admin/          # Admin navigation sidebar
│   │   ├── transactions/           # Transaction history
│   │   └── user-management/        # User CRUD & role assignment
│   ├── contacts/                   # Contact list & group management
│   ├── credits/                    # Credit balance & purchase
│   ├── checkout/                   # Payment checkout flow
│   ├── demo-banner/                # Demo mode notification banner
│   ├── interface/                  # TypeScript interfaces & enums
│   ├── landing-page/               # Public marketing landing page
│   ├── login/                      # Login + 2FA
│   ├── main-screen/                # Authenticated app shell
│   ├── payment-success/            # Post-payment callback page
│   ├── profile/                    # User profile settings
│   ├── quickaccess/                # Dashboard home / overview
│   ├── register/                   # New user registration
│   ├── reports/                    # Analytics & message reports
│   ├── reset-password/             # Password recovery
│   ├── scheduled-messages/         # Scheduled message management
│   ├── services/
│   │   ├── Logic/
│   │   │   ├── AdminLogic/         # Admin-specific API services
│   │   │   ├── Contacts/           # Contacts & Google API services
│   │   │   ├── Payment/            # Payment & credits services
│   │   │   └── Sms/                # SMS sending & scheduling services
│   │   ├── Security/               # Auth service, guards, interceptor
│   │   ├── demo.interceptor.ts     # Mock data interceptor for demo mode
│   │   └── user-state.service.ts   # Global user state management
│   └── sidebar/                    # User navigation sidebar
├── assets/                         # Static assets (CSS, images, JS, vendor)
└── environments/
    ├── environment.ts              # Development configuration
    ├── environment.prod.ts         # Production configuration
    └── environment.demo.ts         # Demo mode configuration
```

---

## Application Routes

| Path | Component | Access |
|---|---|---|
| `/` | Landing Page | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/reset-password` | Reset Password | Public |
| `/payment-success-callback` | Payment Success | Public |
| `/dashboard` | Main App Shell | Authenticated |
| `/dashboard/maindash` | Quick Access Overview | Authenticated |
| `/dashboard/contacts` | Contact Management | Authenticated + Validated |
| `/dashboard/sms` | Send SMS | Authenticated + Validated |
| `/dashboard/credits` | Credit Balance | Authenticated |
| `/dashboard/reports` | Reports & Analytics | Authenticated |
| `/dashboard/checkout` | Purchase Credits | Authenticated |
| `/dashboard/profile` | User Profile | Authenticated |
| `/dashboard/scheduled-messages` | Scheduled Messages | Authenticated + Validated |
| `/adminDash` | Admin Panel | Admin Role |

> Routes marked **Validated** are additionally protected by `AccountValidationGuard`, which requires a KYC-approved account status.

---

## Admin Panel

The Admin Panel is accessible at `/adminDash` and is restricted to users with the `ADMIN` role. It includes:

- **Dashboard** — system overview with key metrics
- **User Management** — search, filter by role, create/edit/delete users
- **Plans** — define credit packages available for purchase
- **Message Handling** — inspect and manage the message queue
- **Transactions** — full transaction audit log
- **KYC Validation** — review submitted identity documents and approve or reject accounts

---

## Environment Configuration

Copy and adjust the appropriate environment file for your deployment:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'https://your-backend-api.com/api',
  googleClientId: 'your-google-oauth-client-id',
  appName: 'SMS Web Application',
  version: '1.0.0'
};
```

| Key | Description |
|---|---|
| `apiUrl` | Base URL for all backend REST API calls |
| `googleClientId` | Google OAuth client ID for Google Contacts integration |
| `appName` | Application name shown in the UI |
| `production` | Enables production-mode Angular optimizations |

The proxy configuration in `proxy.conf.json` can be used during local development to forward API requests and avoid CORS issues.

---

## Running Tests

```bash
npm test
```

Runs the unit test suite via [Karma](https://karma-runner.github.io/) and [Jasmine](https://jasmine.github.io/) with the Chrome launcher. Coverage reports are generated automatically.

---

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
