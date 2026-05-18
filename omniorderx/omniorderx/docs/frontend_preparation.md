# OmniOrderX — Frontend Preparation Guide

A single document covering the **complete workflow, JWT token process, Angular concepts, every component, and the backend wiring** — in simple, interview-ready language.

---

## 1. Project at a Glance

**OmniOrderX** is a full-stack **E-commerce Order Management System (OMS)** that handles the entire order lifecycle — from order capture all the way to delivery, returns, and refunds.

| Layer | Technology |
|---|---|
| Frontend | **Angular 17** (standalone components, signals, reactive forms) |
| Backend | **Spring Boot 3.2.5** REST API on port **8081** |
| Database | **MySQL** (schema `omni`) |
| Auth | **JWT (HS256)** with BCrypt password hashing |
| Build | Maven (backend), Angular CLI (frontend) |
| Frontend port | **4200** (proxies API calls to 8081) |

There are **16 feature modules** on the UI (orders, shipments, customers, inventory, fulfillment, returns, refunds, cancellations, payments, reservations, sourcing, business-rules, csa-tickets, notifications, analytics, dashboard) and matching REST controllers on the backend.

### High-level architecture

![High-level architecture](images/01-architecture.png)

---

## 2. Big-Picture Workflow (Frontend ↔ Backend)

![Big-picture workflow](images/02-workflow.png)

### Frontend → Backend (forward path)
1. User clicks a button or submits a form.
2. The component calls a method on its **service** (e.g., `OrdersService.create(order)`).
3. The service uses Angular's `HttpClient` to send a `POST/GET/PUT/DELETE` request.
4. The **jwtInterceptor** silently attaches `Authorization: Bearer <token>` (except for `/auth/*`).
5. The request hits Spring Boot's filter chain.
6. **JwtFilter** validates the token and populates `SecurityContextHolder`.
7. The **Controller** receives it, calls the **Service**, which calls the **Repository**, which talks to MySQL via Hibernate.
8. A `ResponseEntity` returns up the stack.

### Backend → Frontend (return path)
1. The controller returns a `ResponseEntity<T>` (or throws an exception).
2. Spring serializes the object to JSON.
3. If an exception was thrown, **GlobalExceptionHandler** catches it and returns a clean JSON error with the right HTTP status.
4. The Angular service receives the response via the `Observable` returned by `HttpClient`.
5. The component's `.subscribe({ next, error })` updates its **signals**, which makes the template re-render.
6. The user sees the new data, a toast notification, a redirect, or an error message.

---

## 3. JWT Token Process (Start to Finish)

### 3.1 What a JWT looks like
```
HEADER . PAYLOAD . SIGNATURE
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkYXJzaGFuIiwicm9sZSI6IkFETUlOIn0.X8aSIeY3...
```
- **Header** — `{"alg":"HS256","typ":"JWT"}`
- **Payload (claims)** — `{"sub":"darshan","role":"ADMIN","iat":...,"exp":...}`
- **Signature** — `HMAC-SHA256(header + "." + payload, SECRET)` — proves nobody tampered with the token.

### 3.2 Login flow

![Login flow](images/03-login-flow.png)

**In words:**
1. User types username + password on `/auth` and clicks **Sign In**.
2. `AuthPageComponent.onLogin()` calls `AuthService.login(...)`.
3. Service does `POST /auth/login` with `{ username, password }`.
4. Spring Security's `SecurityFilterChain` permits `/auth/**` without a token.
5. `AuthController.login()` → `AuthServiceImpl.login()`:
   - `AuthenticationManager` runs `DaoAuthenticationProvider`.
   - It loads the user via `UserDetailsService` (DB lookup by username).
   - **BCryptPasswordEncoder** compares the raw password against the stored hash.
   - On success, `JwtUtil.generateToken(username, role)` builds a token with `subject = username`, `role` claim, `exp = now + 1 hour`, signs it with HS256.
6. Response: `{ "message": "Login successful", "token": "eyJhbGciOi..." }`.
7. `AuthService` stores the token in `localStorage['omni_token']`.
8. Component navigates: `router.navigate(['/dashboard'])`.
9. The **authGuard** sees a token in localStorage → allows the route → the dashboard renders.

### 3.3 Subsequent API calls (the protected stuff)

![API request flow](images/04-api-request.png)

**In words:**
1. Every Angular HTTP call goes through the **jwtInterceptor**:
   ```
   Authorization: Bearer eyJhbGciOi...
   ```
2. On the backend, **JwtFilter** (extends `OncePerRequestFilter`) runs on every request:
   - Reads the `Authorization` header.
   - Strips `"Bearer "`.
   - `JwtUtil.validateToken(token)` checks signature + expiry.
   - `JwtUtil.extractUsername(token)` reads the `sub` claim.
   - Loads the user from DB → builds a Spring `Authentication` with `ROLE_<role>`.
   - Sets it on `SecurityContextHolder`.
3. The controller runs as if the user is logged in. `@PreAuthorize("hasRole('ADMIN')")` works here.

### 3.4 Decision tree — what happens to a request

![Decision tree](images/05-decision-tree.png)

### 3.5 Failure paths
- **Wrong password** → `BadCredentialsException` → `GlobalExceptionHandler` → `401 + { message: "Invalid username or password." }` → toast shown.
- **Expired / tampered token** → `JwtUtil.validateToken` returns false → Spring returns `401/403` → **errorInterceptor** clears the token and redirects to `/auth`.
- **Logout** → `localStorage.removeItem('omni_token')` + `router.navigate(['/auth'])`. Backend does nothing (JWT is stateless).

---

## 4. Angular Concepts Used in This Project

| Concept | Where We Use It | What It Does |
|---|---|---|
| **Standalone Components** | Every component (`standalone: true`) | No NgModules — each component declares its own imports |
| **Signals** | `signal()`, `computed()` in services and components | Reactive state — auto-rerenders on change |
| **Reactive Forms** | All create/edit pages (`FormBuilder`, `FormGroup`, `Validators`) | Type-safe forms with validators (`required`, `email`, `pattern`, `minLength`) |
| **Lazy Loading** | `app.routes.ts` — `loadChildren`, `loadComponent` | Each feature loads its JS bundle only when visited |
| **Route Guards** | `authGuard`, `roleGuard` | Block unauthenticated/under-privileged users |
| **HTTP Interceptors** | `jwtInterceptor`, `errorInterceptor`, `loadingInterceptor` | Cross-cutting HTTP behavior |
| **RxJS Observables** | All service calls return `Observable<T>` | Async data streams; subscribe with `next` / `error` |
| **Dependency Injection** | `inject(FormBuilder)`, `inject(HttpClient)` | Modern alternative to constructor injection |
| **`@if`, `@for`, `@else if`** | Templates | Angular 17's new built-in control flow |
| **Pipes** | `\| date`, `\| number`, `\| slice` | Template-level formatting |
| **Router** | `RouterLink`, `Router.navigate(...)`, `ActivatedRoute` | SPA navigation, URL params |
| **Environment files** | `environments/environment.ts` | API base URL config |
| **Toasts (custom service)** | `ToastService.success(...)` / `.error(...)` | Lightweight popups for user feedback |
| **Status badges + chips** | Shared UI components | Color-coded status indicators |

---

## 5. Project Folder Structure (Frontend)

```
src/omniorderx-ui/src/app/
├── app.routes.ts                ← top-level routing
├── app.config.ts                ← bootstrap config (providers, interceptors)
├── layout/
│   └── main-layout.component    ← sidebar + header shell
├── core/
│   ├── guards/   (authGuard, roleGuard)
│   ├── interceptors/ (jwtInterceptor, errorInterceptor, loadingInterceptor)
│   ├── services/ (tokenService, toastService)
│   └── models/   (auth.model.ts)
├── shared/
│   ├── components/ (page-header, status-badge, loading-spinner, toast, empty-state)
│   └── styles/    (shared-styles.css)
└── features/
    ├── auth/
    ├── dashboard/
    ├── orders/
    ├── customers/
    ├── inventory/
    ├── reservations/
    ├── sourcing/
    ├── fulfillment/
    ├── shipments/
    ├── payments/
    ├── cancellations/
    ├── returns/
    ├── notifications/
    ├── csa-tickets/
    ├── analytics/
    └── business-rules/
```

---

## 6. Component-by-Component Explanation

### 6.1 `AuthPageComponent` — `features/auth/auth-page/`
- **Purpose:** Login + Register screen (same page, tab-based).
- **State:** `mode` (login/register), `loading`, `errorMsg`, `successMsg` — all signals.
- **Forms:** Reactive forms with `Validators.required`, `Validators.minLength(6)`.
- **Flow:** Calls `AuthService.login()` → on success, navigates to `/dashboard`. On register success, auto-switches back to the Login tab.

### 6.2 `MainLayoutComponent` — `layout/`
- **Purpose:** The shell shown after login — sidebar nav, header, and an outlet for routed pages.
- **Children:** Every feature module (dashboard, orders, etc.) renders inside this layout via `<router-outlet>`.
- **Guarded by:** `authGuard` — unauthenticated users can't see this.

### 6.3 `DashboardHomeComponent` — `features/dashboard/dashboard-home/`
- **Purpose:** Welcome screen with KPI cards (Orders, Revenue, Pending Shipments, Open Tickets…) and a **Recent Orders** table.
- **Data:** Pulls from `OrdersService.getAll()` and similar — uses signals to drive the view.
- **UX:** Shimmer skeletons while loading, empty-state card if no data.

### 6.4 Orders module — `features/orders/`
- **OrderListComponent** — paginated table of orders, filter by customer/status.
- **OrderCreateComponent** — full order capture form: customer, channel, fulfillment, plus child lists for **lines** and **addresses**.
- **OrderDetailComponent** — order header + tabs (Lines, Addresses, Payments, Shipments, Cancellations, Returns, CSA Tickets).
- **OrderEditComponent** — update header fields.
- **Service:** `OrdersService` — `HttpClient` calls to `/api/v1/orders/**`.

### 6.5 Customers — `features/customers/`
- List / Create / Edit / Detail.
- **CustomerCreate** has the **phone number validation** we recently added (`Validators.pattern(/^(\+\d{1,3}[\s-]?)?\d{10}$/)`).

### 6.6 Inventory — `features/inventory/`
- Stock table per SKU + location.
- Available / Reserved quantities.

### 6.7 Reservations — `features/reservations/`
- When an order is captured, inventory is **reserved** until shipment.

### 6.8 Sourcing — `features/sourcing/`
- Lists **Sourcing Rules** and **Sourcing Decisions** (the location chosen for each order line).
- Admin creates rules with `priority`, `strategy` (NEAREST_LOCATION / LOWEST_COST / HIGHEST_STOCK) and a `criteriaJson`.

### 6.9 Fulfillment — `features/fulfillment/`
- Pick → Pack → Ship → Deliver tasks per order line.
- Logs fulfillment events (PICK_DONE, PACK_DONE, etc.).

### 6.10 Shipments — `features/shipments/`
- Tracks carrier, tracking number, status (Pending → Shipped → Delivered).
- Sub-table of **tracking events** (PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED).

### 6.11 Payments — `features/payments/`
- Payment references — orderId, amount, mode (UPI/CARD/COD…), authCode, status.

### 6.12 Cancellations — `features/cancellations/`
- Cancel a full order or a single line, with reason and date.

### 6.13 Returns + Refunds — `features/returns/`
- `ReturnListComponent` / `ReturnCreateComponent` — customer return requests.
- `RefundListComponent` / `RefundCreateComponent` / `RefundEditComponent` — refunds linked to a return.
- Routed at `/returns` and `/refunds`.

### 6.14 Notifications — `features/notifications/`
- Auto-generated whenever an order is created (see `OrderService.createOrder()` on the backend) plus manual notifications.
- Unread / Read status.

### 6.15 CSA Tickets — `features/csa-tickets/`
- Customer service agent tickets — orderId, issueType, notes, status (Open / InProgress / Closed).
- Notes are shown in a **clean white box** below the info grid on the detail page (recent UX fix).

### 6.16 Analytics — `features/analytics/`
- Scope (DAILY / WEEKLY / MONTHLY / CUSTOM) + metrics JSON.

### 6.17 Business Rules — `features/business-rules/`
- General policies (discounts, free shipping, return windows).
- Has an **iOS-style toggle switch** (recent UX fix) to activate/deactivate rules on the fly.

### 6.18 Core building blocks
- **TokenService** — signal-based token holder; decodes JWT payload (`sub`, `role`).
- **AuthService** — `login()`, `register()`, `logout()`, `getRole()`, `hasRole()`.
- **ToastService** — `success()`, `error()`, `info()` pop-ups.
- **jwtInterceptor** — adds `Authorization` header.
- **errorInterceptor** — clears token on 401, redirects to `/auth`, shows toasts on 403/0/other errors.
- **authGuard** — token present? allow : redirect to `/auth`.
- **roleGuard** — decode JWT → check `role` claim against `route.data['roles']`.

---

## 7. Backend Explanation

### 7.1 Entry point
```java
@SpringBootApplication
public class OmniorderxApplication {
    public static void main(String[] args) {
        SpringApplication.run(OmniorderxApplication.class, args);
    }
}
```
`@SpringBootApplication` = `@Configuration` + `@EnableAutoConfiguration` + `@ComponentScan`. It boots the IoC container, scans for components, starts embedded Tomcat on 8081, and reads `application.properties`.

### 7.2 Layered architecture
```
Controller (@RestController)
   ↓
Service (@Service) — business logic
   ↓
Repository (@Repository, JpaRepository) — DB access
   ↓
Hibernate → MySQL
```

### 7.3 Example flow — Capture an Order
1. `POST /api/v1/orders/capture` with JSON body.
2. **JwtFilter** validates the token.
3. **OrderController.captureOrder()** receives the JSON via `@RequestBody`.
4. Calls **OrderService.createOrder()**:
   - Sets `orderDate = now`, default status `Created`.
   - Links every `OrderLine` and `Address` to the parent order.
   - Calculates `lineAmount = unitPrice × quantity`.
   - Calls `orderHeaderRepo.save(order)` → cascades to children.
   - Creates an auto-notification via `NotificationService`.
5. Hibernate generates `INSERT INTO order_header / order_line / address`.
6. The saved order returns up the stack → JSON → Angular.

### 7.4 Security (`config/`)
- **SecurityConfig** — stateless, CORS allows `localhost:4200`, `/auth/**` permitAll, everything else authenticated.
- **JwtUtil** — generate + validate tokens (HS256, 1-hour expiry, hard-coded secret).
- **JwtFilter** — sits before `UsernamePasswordAuthenticationFilter`, populates `SecurityContextHolder` from the JWT.

### 7.5 Persistence
- **JPA entities** — `OrderHeaderModel`, `OrderLineModel`, `CustomerModel`, `ShipmentModel`, etc. Each has `@Entity`, `@Id`, `@GeneratedValue`, relationships (`@OneToMany`, `@ManyToOne`).
- **Repositories** — extend `JpaRepository<Entity, ID>` to get `save()`, `findAll()`, `findById()`, `deleteById()` for free. Custom methods like `findByCustomerId(Long)` are auto-implemented from the method name.

### 7.6 Cross-cutting concerns
- **LoggingAspect (`@Aspect`)** — logs entry/exit and errors of every service method.
- **GlobalExceptionHandler (`@RestControllerAdvice`)** — converts every exception into clean JSON.

![Exception handling](images/06-exception-handling.png)

### 7.7 Validation
DTOs like `RegisterRequest` use `@NotBlank`, `@Size(min=6)`. Controllers annotate the body with `@Valid` so Spring auto-validates and throws `MethodArgumentNotValidException` on bad input.

---

## 8. Important Spring Annotations (Quick Reference)

| Annotation | Purpose |
|---|---|
| `@SpringBootApplication` | Boots the app — Configuration + Auto-config + Component scan |
| `@RestController` | Class returns JSON; `@Controller` + `@ResponseBody` |
| `@RequestMapping("/api/v1/orders")` | Base URL for the controller |
| `@GetMapping`, `@PostMapping`, etc. | HTTP method mapping |
| `@PathVariable` | Read `{id}` from URL |
| `@RequestBody` | Map JSON body → Java object |
| `@RequestParam` | Read query string params |
| `@Valid` | Trigger DTO validation |
| `@Service` | Mark a class as business-logic bean |
| `@Repository` | Mark a class as data-access bean (auto JPA error translation) |
| `@Entity`, `@Table`, `@Id`, `@GeneratedValue` | JPA mapping |
| `@OneToMany`, `@ManyToOne` | Entity relationships |
| `@Autowired` / `@RequiredArgsConstructor` | Inject dependencies |
| `@Configuration` + `@Bean` | Manual bean definitions |
| `@EnableWebSecurity`, `@EnableMethodSecurity` | Turn on security + method-level auth |
| `@RestControllerAdvice` + `@ExceptionHandler` | Global error handling |
| `@Aspect`, `@Around`, `@Before`, `@After` | AOP cross-cutting |
| `@Component` | Generic Spring bean |
| `@Data`, `@RequiredArgsConstructor` (Lombok) | Auto getters/setters/constructors |

---

## 9. End-to-End Trace — Login + Create an Order

![End-to-end login + create order](images/07-end-to-end.png)

### Visual: How the layers stack

![Layer stack](images/08-layer-stack.png)

---

## 10. TL;DR — Speak This in an Interview

> OmniOrderX is a Spring Boot + Angular 17 e-commerce order management system covering 16 modules from order capture to refund. The frontend uses standalone components, signals for reactive state, reactive forms with validators, lazy-loaded feature routes, an HTTP interceptor for attaching JWT tokens, and route guards for authentication and role-based access. The backend is a layered REST API: controllers receive JSON, services hold business logic, repositories extend `JpaRepository` for free CRUD against MySQL via Hibernate. Security is **stateless JWT** — on login, credentials are verified by Spring's `AuthenticationManager` + `BCryptPasswordEncoder`, then `JwtUtil` issues a signed HS256 token with username and role claims and a 1-hour expiry; the frontend stores it in `localStorage` and attaches it to every request, where a custom `JwtFilter` validates it on each call and populates `SecurityContextHolder`. Cross-cutting concerns are handled cleanly — AOP for logging via `@Aspect`, and global JSON error responses via `@RestControllerAdvice` + `@ExceptionHandler`.
