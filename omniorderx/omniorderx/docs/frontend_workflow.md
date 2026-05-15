# OmniOrderX Frontend Workflow

This document provides a clean, simple, and high-level overview of how the OmniOrderX Angular frontend operates, from the moment a user opens the application to how data is fetched and displayed on the screen.

## 1. High-Level Architecture Overview

The frontend is built as a **Single Page Application (SPA)** using **Angular 17+** with standalone components. This means the browser loads the application once, and subsequent navigations just swap out the views seamlessly without reloading the page.

Here is the high-level workflow:

```mermaid
flowchart TD
    User([User Opens App]) --> Boot[Bootstrap App \n `main.ts` & `app.config.ts`]
    Boot --> Routing{Routing & Auth Guard}
    Routing -- Not Logged In --> Auth[Auth Page \n Login Form]
    Routing -- Logged In --> Layout[Main Layout \n Topbar & Sidebar]
    
    Layout --> Features[Feature Modules \n Dashboard, Orders, Inventory...]
    
    Features --> State[Component State \n Angular Signals]
    Features --> Services[Feature Services \n HTTP Requests]
    
    Services --> Interceptors[HTTP Interceptors \n Attach JWT, Handle Errors]
    Interceptors --> API[(Spring Boot API)]
    
    API -.->|JSON Response| Services
    Services -.->|Updates| State
    State -.->|Re-renders| UI[User Interface]
```

---

## 2. Step-by-Step Execution Workflow

### Step 1: Application Bootstrapping (`main.ts` & `app.config.ts`)
When the application starts, `main.ts` kicks off the process by loading the root component (`AppComponent`). At this stage, `app.config.ts` registers core global settings:
- **Routing Rules**: Dictates which URL loads which component.
- **HTTP Interceptors**: Global middle-men that intercept every outgoing network request and incoming response (see Step 5).
- **Animations**: Enables smooth UI transitions.

### Step 2: Routing & Authentication Guards (`app.routes.ts`)
Before rendering anything, Angular checks the current URL against `app.routes.ts`. 
- An **`authGuard`** checks if a valid `omni_token` (JWT) is present in `localStorage`.
- If **missing**, the user is redirected to the `AuthPageComponent`.
- If **present**, the user is granted access to the `MainLayoutComponent`.

### Step 3: Layout Wrapper (`MainLayoutComponent`)
Once authenticated, the app loads the Main Layout. This layout acts as the "shell" of the application:
- It renders the **Sidebar** for navigation.
- It renders the **Topbar** (search, profile dropdown).
- In the center, it provides a `<router-outlet>`, a placeholder where dynamic feature components are injected based on what menu item the user clicks.

### Step 4: Feature Modules (The "Pages")
Inside the `<router-outlet>`, Angular lazy-loads specific feature folders (e.g., `/features/orders/`, `/features/dashboard/`).
- Every feature contains **Components** (the logic `.ts` and view `.html`).
- **Lazy Loading**: If a user never visits the "Analytics" page, the browser never downloads the code for it, keeping the app lightning-fast.

### Step 5: Data Fetching & Interceptors
When a component needs data (e.g., the `DashboardHomeComponent` needs KPI data), it delegates the task to a **Service** (e.g., `HttpClient`).

Before the request leaves the browser, it passes through **Interceptors**:
1. **`jwtInterceptor`**: Automatically grabs the authentication token from storage and attaches it to the HTTP Headers (`Authorization: Bearer <token>`).
2. **`loadingInterceptor`**: Triggers a global loading spinner.
3. **`errorInterceptor`**: Catches unauthorized (401) or failing requests globally to show error toasts.

### Step 6: State Management & Reactivity (Angular Signals)
When the Spring Boot backend replies with data, the Component receives it and stores it using **Angular Signals** (e.g., `kpis = signal([])`).
- Signals act as reactive data wrappers. 
- As soon as the service updates the signal (`this.kpis.set(data)`), the HTML Template instantly detects the change and updates the DOM dynamically.

---

## 3. Project Structure Guide

Now that the components have been refactored cleanly, here is how the source code is organized:

```text
src/
└── app/
    ├── app.config.ts         # Global app setup (Providers, Interceptors)
    ├── app.routes.ts         # Master routing map
    ├── core/                 # App backbone
    │   ├── guards/           # Security checkpoints (auth.guard)
    │   └── interceptors/     # HTTP Request modifiers (jwt.interceptor)
    ├── layout/               # Shell components (Topbar, Sidebar, Main Wrapper)
    ├── shared/               # Reusable dumb components (Status badges, Toasts)
    └── features/             # The meat of the application!
        ├── auth/             # Login logic
        ├── orders/           # Order management
        │   ├── order-list/           # List view component (.ts & .html)
        │   ├── order-detail/         # Detail view component (.ts & .html)
        │   └── orders.service.ts     # Data fetching logic for orders
        ├── dashboard/
        └── (other modules...)
```

---

## 4. The User Journey (From localhost:4200)

When you start the app and open `http://localhost:4200` in your browser, here is the exact sequence of events that occurs:

### Phase 1: Landing & Login
1. **Initial Hit**: You visit `http://localhost:4200/`.
2. **Route Match**: The Angular router looks at `app.routes.ts`. It sees `{ path: '', redirectTo: 'auth' }`.
3. **Redirect to Auth**: The URL instantly changes to `http://localhost:4200/auth`.
4. **Login Page Render**: The router loads the `AuthPageComponent`, showing you the login form.
5. **Form Submission**: You enter your credentials (e.g., admin / admin) and click "Sign In".
6. **API Call**: The `AuthService` makes a POST request to the Spring Boot backend (`/api/v1/auth/login`) with your username and password.
7. **Token Received**: The backend verifies your identity and responds with a JWT (JSON Web Token).
8. **Token Saved**: The `AuthService` saves this token directly into your browser's `localStorage` under the key `omni_token`.
9. **Navigation**: Upon successful login, the `AuthService` immediately navigates you to `/dashboard`.

### Phase 2: Loading the Dashboard
10. **Auth Guard Check**: The router tries to load the `/dashboard` route. This route is protected by `canActivate: [authGuard]`.
11. **Guard Passes**: The `authGuard` checks `localStorage` for `omni_token`. Since you just logged in, it finds the token and allows the navigation to proceed.
12. **Layout Render**: The `MainLayoutComponent` is loaded first, which renders the Sidebar (left) and Topbar (top).
13. **Dashboard Render**: The `DashboardHomeComponent` is injected into the empty space in the Main Layout.

### Phase 3: Populating the Data
14. **Data Request**: As soon as the dashboard loads (`ngOnInit`), it asks the `HttpClient` to fetch data (like total orders, reservations, etc.).
15. **Interceptor Magic**: The request leaves the component. Before hitting the network, the `jwtInterceptor` catches it, reads your `omni_token` from `localStorage`, and silently attaches it to the request headers (`Authorization: Bearer <token>`).
16. **API Processing**: The Spring Boot backend receives the request, sees the valid token, and returns the requested JSON data.
17. **UI Update**: The Dashboard receives the JSON data, updates its internal signals (`this.kpis.set(data)`), and the screen magically populates with numbers and charts!

## Summary
1. User **authenticates**.
2. **Router** injects **Feature Components** into the **Main Layout**.
3. **Components** use **Services** to request data.
4. **Interceptors** securely package the request to the **Backend API**.
5. Responses update **Signals**, which instantly **refresh the UI**.
