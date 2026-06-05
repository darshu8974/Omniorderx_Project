# OmniOrderX — Final Interview Notes (Q & A)

---

## 1. About the Project

### Q1. What is OmniOrderX?
**A.** OmniOrderX is a full‑stack **Omni‑channel Order Management System (OMS)** that handles the complete order lifecycle in a retail / e‑commerce business — from customer order placement, inventory reservation, sourcing, fulfillment, shipment, payment, cancellation, return, refund, all the way to analytics and CSA (customer service) ticket handling.

It is built as an **enterprise‑style application** with role‑based access (ADMIN / USER), JWT authentication, and a clean separation between backend (Spring Boot REST API) and frontend (Angular SPA).

### Q2. Why is it called "Omni"?
**A.** Because it supports **multiple channels** (web, mobile, store) and multiple fulfillment types (ship‑from‑store, warehouse, pickup). The `channel` and `fulfillmentType` fields in `OrderHeaderModel` carry this information.

### Q3. What modules / features does it have?
**A.** 18+ modules — Orders, Customers, Inventory, Reservations, Sourcing, Fulfillment, Shipments, Payments, Cancellations, Returns, Refunds, Notifications, CSA Tickets, Analytics, Business Rules, Auth, Dashboard, Tracking Events.

---

## 2. Tech Stack

### Q4. What technologies are used?
**A.**

| Layer | Technology |
|---|---|
| **Backend** | Java 17, Spring Boot 3.x, Spring Security, Spring Data JPA, Hibernate |
| **Auth** | JWT (jjwt library), BCrypt |
| **Database** | MySQL 8 |
| **AOP / Logging** | Spring AOP, SLF4J, Logback |
| **Build** | Maven |
| **Boilerplate** | Lombok |
| **Frontend** | Angular 17 (standalone components), TypeScript, RxJS |
| **Frontend HTTP** | Angular HttpClient with functional interceptors |
| **Styling** | SCSS / CSS |

---

## 3. Backend — Security Framework Flow

### Q5. Explain the security flow (SecurityConfig).
**A.** The class `SecurityConfig.java` is annotated with `@Configuration`, `@EnableWebSecurity`, `@EnableMethodSecurity`, `@RequiredArgsConstructor`. The `SecurityFilterChain` bean does the following in order:

1. **CORS enabled** — allows requests only from `http://localhost:4200` (the Angular app).
2. **CSRF disabled** — because the app is **stateless** (REST + JWT). CSRF protection is only needed for session‑cookie based apps.
3. **Session policy = STATELESS** — Spring will not create an `HttpSession`; every request must carry the JWT.
4. **URL authorization:**
   - `/auth/**`, `/swagger-ui/**`, `/v3/api-docs/**` → `permitAll()` (open).
   - **Every other request → `authenticated()`** (token required).
5. **Authentication Provider** = `DaoAuthenticationProvider` wired with `UserDetailsService` + `BCryptPasswordEncoder`.
6. **JwtFilter is registered BEFORE `UsernamePasswordAuthenticationFilter`** — so the JWT is read and the user is authenticated before the default Spring filter runs.

### Q6. What does `UserDetailsService` do here?
**A.** It is a lambda — given a username, it looks up the user in MySQL through `UserRepository.findByUsername()`, and builds a Spring Security `User` object with username, password and role. If not found, throws `UsernameNotFoundException`.

### Q7. What does the CORS configuration do?
**A.** It tells the browser:
- Allowed origin → only Angular (`http://localhost:4200`).
- Allowed methods → GET, POST, PUT, DELETE, PATCH, OPTIONS.
- Allowed headers → Authorization, Content‑Type, Accept, X‑Requested‑With.
- Exposed headers → Authorization (so frontend can read the JWT).
- `allowCredentials = true` and `maxAge = 3600s` (browser caches the pre‑flight for 1 hour).

---

## 4. JwtFilter & JwtUtil

### Q8. What is JwtFilter?
**A.** A custom `OncePerRequestFilter` that runs **once per HTTP request**. Steps:

1. `shouldNotFilter()` skips the filter for `/auth/**` URLs (login/register don't have a token yet).
2. Reads `Authorization` header → strips the `"Bearer "` prefix.
3. Calls `jwtUtil.validateToken(token)`.
4. If valid → extracts username, looks up user, builds a `UsernamePasswordAuthenticationToken` with role `"ROLE_" + user.getRole()`, and puts it in the `SecurityContextHolder`.
5. Calls `filterChain.doFilter()` to continue the request.

If the token is missing/invalid, the SecurityContext stays empty and Spring Security will reject the request with **401**.

### Q9. What is JwtUtil?
**A.** A `@Component` that handles three things:

| Method | Purpose |
|---|---|
| `generateToken(username, role)` | Builds a signed JWT with `subject = username`, custom claim `role`, `issuedAt`, `expiration`. Signed with HS256 using the secret key. |
| `validateToken(token)` | Parses the token with the secret key — returns `true` if signature & expiry are valid. |
| `extractUsername(token)` | Parses claims and returns `subject` (username). |

### Q10. Why is the secret key kept in `application.properties`?
**A.**
- The secret is the **shared key** used to **sign** and **verify** the JWT (HMAC‑SHA256).
- Keeping it in `application.properties` (`jwt.secret=...`) makes it **externally configurable** — DevOps can change it per environment (dev / staging / prod) without changing code.
- If someone obtains the secret key, they can forge tokens → that's why it must be **≥ 32 chars**, kept secret, and ideally moved to environment variables / vault in production.
- `jwt.expiration=3600000` (ms) = 1 hour token lifetime.

---

## 5. Request Flow: After Security → Controller → Service → Repository

### Q11. After security passes, what happens?
**A.** A typical request, e.g. `GET /orders/5`:

1. **Filter chain** finishes → SecurityContext has the authenticated user.
2. **DispatcherServlet** routes the request to `OrderController.getOrderById(5)` based on `@RequestMapping`.
3. **Controller** validates input (`@Valid`), then delegates to **Service**.
4. **Service layer** (`OrderService`) — contains business logic, transactions (`@Transactional` if used), calls one or more **Repository** methods.
5. **Repository layer** — `OrderHeaderRepo extends JpaRepository<OrderHeaderModel, Long>` — Spring Data JPA auto‑implements `findById`, `findAll`, `save`, custom finder methods like `findByCustomerId(Long)`.
6. **Hibernate** generates SQL → MySQL returns rows → JPA maps rows → entity objects.
7. Service returns the result up to Controller → wrapped in `ResponseEntity` → serialized to JSON by Jackson → sent back as HTTP response.

### Q12. Annotations used at each layer?
**A.**

| Layer | Key annotations |
|---|---|
| Controller | `@RestController`, `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@RequestBody`, `@Valid`, `@PathVariable` |
| Service | `@Service`, `@RequiredArgsConstructor`, optionally `@Transactional` |
| Repository | `extends JpaRepository<Entity, ID>` (no need for `@Repository` — Spring detects it) |
| Entity | `@Entity`, `@Table`, `@Id`, `@GeneratedValue`, `@Column`, `@OneToMany`, `@ManyToOne`, `@Data` (Lombok) |

**Controller layer**

- `@RestController` → Marks a class as a web controller that returns JSON responses
- `@RequestMapping` → Sets the base URL path for all APIs in the class
- `@GetMapping` → Handles HTTP GET requests (used to fetch data)
- `@PostMapping` → Handles HTTP POST requests (used to send/create data)
- `@RequestBody` → Converts incoming JSON request into a Java object
- `@Valid` → Checks if the input data follows validation rules
- `@PathVariable` → Extracts values from the URL path

**Service layer**

- `@Service` → Marks a class where business logic is written
- `@RequiredArgsConstructor` → Auto-creates a constructor for final fields (Lombok)
- `@Transactional` → Ensures DB operations run safely as a single transaction

**Repository layer**

- `JpaRepository<Entity, ID>` → Provides built-in methods to interact with the database (save, find, delete)

**Entity layer**

- `@Entity` → Marks a class as a database table
- `@Table` → Specifies the table name in the database
- `@Id` → Marks the primary key column
- `@GeneratedValue` → Auto-generates the primary key value
- `@Column` → Maps a field to a table column
- `@OneToMany` → Defines a one-to-many relationship between tables
- `@ManyToOne` → Defines a many-to-one relationship between tables
- `@Data` → Lombok annotation that auto-generates getters, setters, etc.

---

## 6. Main Class — OmniorderxApplication

### Q13. Explain the main class.
**A.**
```java
@SpringBootApplication
public class OmniorderxApplication {
    public static void main(String[] args) {
        SpringApplication.run(OmniorderxApplication.class, args);
    }
}
```
- The `main` method is the entry point — `SpringApplication.run()` boots the embedded Tomcat, loads the IoC container, scans components, and starts the server on port **8081**.

### Q14. What are the 3 annotations bundled inside `@SpringBootApplication`?
**A.** `@SpringBootApplication` is a **meta‑annotation** = combination of:

1. **`@Configuration`** — marks this class as a source of Spring bean definitions.
2. **`@EnableAutoConfiguration`** — tells Spring Boot to auto‑configure beans based on classpath (e.g., it sees `spring-boot-starter-web` → auto‑configures Tomcat, DispatcherServlet, etc.).
3. **`@ComponentScan`** — scans the current package and sub‑packages for `@Component`, `@Service`, `@Repository`, `@Controller`, `@RestController` and registers them as beans.

---

## 7. AuthService — Login & Register Flow

### Q15. Explain AuthServiceImpl.java.
**A.** Implements the `AuthService` interface. Two methods:

**register(RegisterRequest):**
1. Check if `username` already exists → if yes, throw `RuntimeException("Username already exists")`.
2. Create `User` entity, set username, **BCrypt‑encode** the password, strip any `ROLE_` prefix, save via `userRepository.save()`.
3. Return `AuthResponse("User registered successfully", null)`.

**login(AuthRequest):**
1. Call `authenticationManager.authenticate(...)` — this internally hits the `DaoAuthenticationProvider`, which uses `UserDetailsService` + `BCryptPasswordEncoder` to verify the password.
2. If credentials are bad → `BadCredentialsException` (handled by `GlobalExceptionHandler` → 401).
3. If good → load user from DB, generate JWT via `JwtUtil.generateToken(username, role)`.
4. Return `AuthResponse("Login successful", <jwt>)`.

The injected fields use **constructor injection** via `@RequiredArgsConstructor` (Lombok generates a constructor for all `final` fields).

---

## 8. Repository — JpaRepository

### Q16. What is `JpaRepository`?
**A.** A Spring Data interface that provides **CRUD + paging + sorting** methods out of the box:
- `save()`, `saveAll()`, `findById()`, `findAll()`, `deleteById()`, `count()`, `existsById()`, `findAll(Pageable)`, `findAll(Sort)` etc.
- We only have to declare the interface — Spring creates a proxy at runtime.

### Q17. Hierarchy of Spring Data repositories?
**A.**
```
Repository (marker)
   └── CrudRepository       → basic CRUD (save, findById, delete...)
        └── PagingAndSortingRepository  → adds Pageable, Sort
              └── JpaRepository  → adds JPA‑specific (flush, saveAndFlush, batch delete...)
```
We use `JpaRepository` everywhere because it gives all features.

### Q18. Example repository in this project?
**A.**
```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
}
```
- `findByUsername` is a **derived query** — Spring parses the method name and auto‑generates `SELECT * FROM users WHERE username = ?`.

```java
public interface OrderHeaderRepo extends JpaRepository<OrderHeaderModel, Long> {
    List<OrderHeaderModel> findByCustomerId(Long customerId);
    List<OrderHeaderModel> findByStatus(String status);
}
```

### Q19. What is `@Query` used for?
**A.** When the query is too complex for a derived method name, we use `@Query`:
```java
@Query("SELECT o FROM OrderHeaderModel o WHERE o.status = ?1 AND o.totalAmount > ?2")
List<OrderHeaderModel> findHighValuePending(String status, Double minAmount);
```
Or native SQL:
```java
@Query(value = "SELECT * FROM order_header WHERE channel = :ch", nativeQuery = true)
List<OrderHeaderModel> byChannel(@Param("ch") String ch);
```
> Note: In this project no `@Query` is currently used — all repository queries are **derived** from method names.

---

## 9. GlobalExceptionHandler

### Q20. What is GlobalExceptionHandler?
**A.** A class annotated with `@RestControllerAdvice` that **centralizes exception handling** for the whole application — so we don't repeat try/catch in every controller. Each method is annotated with `@ExceptionHandler(SomeException.class)`.

### Q21. Which exceptions does it handle?
**A.**

| Exception | HTTP Status | Meaning |
|---|---|---|
| `MethodArgumentNotValidException` | 400 | `@Valid` failed — returns field‑level errors |
| `DataIntegrityViolationException` | 409 | DB constraint hit (unique/foreign key) |
| `EmptyResultDataAccessException` | 404 | Entity not found |
| `IllegalArgumentException` | 400 | Bad argument passed |
| `IllegalStateException` | 409 | Invalid state transition |
| `BadCredentialsException` | 401 | Wrong username / password |
| `RuntimeException` | 409 | Generic business rule failure |
| `NullPointerException` | 500 | Internal bug |
| `Exception` (catch‑all) | 500 | Anything else |

Every response is a JSON `Map` with `timestamp`, `status`, `error`, `message` — uniform error shape for the frontend.

---

## 10. Logging Concepts

### Q22. How is logging done?
**A.** Two layers:

1. **SLF4J + Logback** (default in Spring Boot) — controlled by `application.properties`:
   - `logging.file.name=logs/omniorderx.log` → writes to file.
   - `logging.level.root=INFO`
   - `logging.pattern.console` / `logging.pattern.file` → `%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level [%thread] %logger{36} - %msg%n`.

2. **AOP — `LoggingAspect.java`** in package `aspect`:
   - Annotated `@Aspect @Component`.
   - **Pointcut:** `execution(* com.example.omniorderx.service.*.*(..))` → matches every method in every Service class.
   - **`@Before`** → logs `▶ Entering: ClassName.methodName() with args = [...]`.
   - **`@AfterReturning`** → logs `◀ Exiting: ClassName.methodName() with result = ...`.
   - **`@AfterThrowing`** → logs `✖ Exception in: ... ExceptionType : message`.

This gives **automatic entry/exit/exception logs for every service method** without touching the service code.

### Q23. Why AOP for logging?
**A.** Logging is a **cross‑cutting concern** — every method needs it but it has nothing to do with business logic. AOP keeps the service layer clean and centralises the logging logic in one file.

---

## 11. application.properties — Line by Line

### Q24. Explain `application.properties`.
**A.**

```properties
spring.application.name=omniorderx
```
Application name shown in logs / actuator.

```properties
server.port=8081
```
Embedded Tomcat listens on **port 8081** (so it doesn't clash with default 8080).

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/omni
spring.datasource.username=root
spring.datasource.password=rootsql
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```
JDBC connection details — connects to local MySQL `omni` database with user `root`.

```properties
spring.jpa.hibernate.ddl-auto=update
```
Tells Hibernate to **auto‑update the schema** at startup (creates missing tables / adds new columns). Options: `none`, `validate`, `update`, `create`, `create-drop`.

```properties
spring.jpa.show-sql=true
```
Prints every SQL Hibernate generates → useful during development.

```properties
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```
Hibernate dialect — tells it to use **MySQL‑flavored SQL**.

```properties
logging.file.name=logs/omniorderx.log
```
Log file location — relative path under project root.

```properties
logging.level.root=INFO
```
Root log level. Anything below INFO (DEBUG/TRACE) is suppressed.

```properties
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level [%thread] %logger{36} - %msg%n
logging.pattern.file=%d{yyyy-MM-dd HH:mm:ss.SSS} %-5level [%thread] %logger{36} - %msg%n
```
Format for log lines — timestamp, level, thread, logger, message.

```properties
jwt.secret=mysupersecurejwtsecretkeywithatleast32chars!!!
```
**Secret key** used by `JwtUtil` to sign / verify tokens. Must be ≥ 32 chars for HS256.

```properties
jwt.expiration=3600000
```
JWT expiry in **milliseconds** = 3,600,000 ms = **1 hour**.

---

## 12. MySQL — Tables

### Q25. What tables does MySQL have?
**A.** Hibernate auto‑creates one table per `@Entity`. The main ones:

| Table | Purpose |
|---|---|
| `users` | Auth — id, username (unique), password (BCrypt), role |
| `order_header` | Order summary — orderId, customerId, channel, orderDate, totalAmount, paymentStatus, fulfillmentType, status |
| `order_line` | Line items linked to order_header |
| `customer_model` | Customers |
| `inventory_model` | Stock per SKU / location |
| `reservation` | Soft stock reservations |
| `sourcing_decision` / `sourcing_rule` | Where the order is sourced from |
| `fulfill_model` / `fulfill_event_model` | Fulfillment status |
| `shipment_model` / `tracking_event_model` | Shipment tracking |
| `payment_ref` / `refund_ref` | Payments and refunds |
| `cancellation` | Cancelled orders |
| `return_request` | Returns |
| `notification_model` | Notifications |
| `csa_ticket` | Customer service tickets |
| `analytics_model` | Analytics reports |
| `business_rule` | Rule engine |
| `address_model` | Order shipping / billing addresses |

### Q26. Relationships?
**A.** `OrderHeaderModel` has:
- `@OneToMany(mappedBy = "orderHeader", cascade = ALL, orphanRemoval = true)` → List of `OrderLineModel`.
- `@OneToMany(...)` → List of `AddressModel`.

Cascade ALL means saving an order saves its lines and addresses. `orphanRemoval = true` means removing a line from the list deletes the row from DB.

---

# Angular Part

## 13. Angular Starting Point

### Q27. What is the entry point of the Angular app?
**A.** Boot order:

1. **`index.html`** — has `<app-root></app-root>`.
2. **`main.ts`** — first JS file executed:
   ```ts
   bootstrapApplication(AppComponent, appConfig)
       .catch(err => console.error(err));
   ```
   It bootstraps the standalone `AppComponent` with the application config.
3. **`app.config.ts`** — provides:
   - `provideRouter(routes)` — routing.
   - `provideHttpClient(withInterceptors([jwtInterceptor, loadingInterceptor, errorInterceptor]))` — HTTP client + interceptors.
   - `provideAnimations()` — Angular animations.
4. **`app.routes.ts`** — defines lazy‑loaded routes:
   - `/auth` → `AuthPageComponent` (login/register).
   - Everything else → `MainLayoutComponent` (protected by `authGuard`) with children: `dashboard`, `orders`, `customers`, `inventory`, `reservations`, `sourcing`, `fulfillment`, `shipments`, `payments`, `cancellations`, `returns`, `refunds`, `notifications`, `csa-tickets`, `analytics`, `business-rules`.
5. **`app.component.ts`** (selector `app-root`) — root component, imports `RouterOutlet`, `ToastComponent`, `LoadingSpinnerComponent`.
6. The router renders the matched feature component inside `<router-outlet>`.

### Q28. What is a **standalone component**?
**A.** Angular 17 feature — a component declares its own `imports` (no `NgModule` needed). Example:
```ts
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, LoadingSpinnerComponent],
  templateUrl: './root.component.html'
})
```

### Q29. What is **lazy loading**?
**A.** Each feature module is loaded only when its route is visited — `loadComponent: () => import('./...').then(m => m.X)` or `loadChildren: () => import('./.../routes').then(m => m.X_ROUTES)`. This shrinks the initial bundle size.

---

## 14. Interceptors

### Q30. What is an HTTP Interceptor?
**A.** A function that sits **between the app and the network**. Every `HttpClient` request passes through the chain of interceptors before going out, and every response passes through on the way back. Used for cross‑cutting tasks: adding headers, showing a spinner, handling errors globally.

In Angular 17 we use **functional interceptors** (`HttpInterceptorFn`), registered in `app.config.ts` via `withInterceptors([...])`.

### Q31. Which interceptors are used in OmniOrderX?
**A.** Three, in this order:

**1. `jwtInterceptor` (auth.interceptor.ts)**
- Skips `/auth/login` and `/auth/register` (no token yet).
- Reads `omni_token` from `localStorage`.
- If present, clones the request and adds `Authorization: Bearer <token>` header.
- This is how every protected API call carries the JWT.

**2. `loadingInterceptor` (loading.interceptor.ts)**
- Calls `loader.start()` before the request.
- Pipes the response through `finalize(() => loader.stop())` — guarantees `stop()` runs whether the request succeeds or fails.
- `LoadingService` keeps a counter and emits a `signal` so the loading spinner shows / hides automatically.

**3. `errorInterceptor` (error.interceptor.ts)**
- Uses `catchError` to inspect every HTTP error.
- **401** → clear token, redirect to `/auth`, toast "Session expired".
- **403** → toast "Access denied".
- **0** → toast "Cannot reach server".
- Else → toast the server's error message.
- Re‑throws via `throwError(() => err)` so the calling component can also react if needed.

---

## 15. Services Folder

### Q32. What's in `core/services`?
**A.** Three application‑wide singleton services (registered with `providedIn: 'root'`):

| Service | Purpose |
|---|---|
| **`TokenService`** | Wraps localStorage. Uses `signal()` to hold the token reactively. Exposes `setToken / clearToken / decodePayload`. `decodePayload` base64‑decodes the JWT payload to read `sub` (username) and `role`. |
| **`ToastService`** | In‑memory list of toasts (`signal<Toast[]>`). `show(msg, type)` adds a toast and auto‑dismisses after 4 seconds. Helpers: `success`, `error`, `info`, `warning`. |
| **`LoadingService`** | Counter‑based spinner — `start()` increments, `stop()` decrements; only when counter is 0 does the spinner hide. Prevents flicker when many requests are running. |

And per‑feature services like `auth.service.ts` (login/register/logout/getRole/getUsername) and `orders.service.ts` (CRUD calls to `/orders`).

---

## 16. Pipes

### Q33. What is a **pipe** in Angular?
**A.** A pipe is a **template‑side transformer**. Syntax: `{{ value | pipeName : arg1 : arg2 }}`. It takes input data, transforms it for display, but **never mutates the original**. Pipes are **pure by default** — they only re‑run when the input reference changes (efficient).

### Q34. Where are pipes used in OmniOrderX?
**A.** All built‑in pipes — used in HTML templates for formatting:

| Pipe | Example | Output |
|---|---|---|
| `date` | `{{ order.orderDate \| date:'dd MMM yyyy, HH:mm' }}` | `17 Nov 2025, 14:32` |
| `date:'shortDate'` | `{{ r.effectiveFrom \| date:'shortDate' }}` | `11/17/25` |
| `number` | `{{ totalAmount \| number:'1.2-2' }}` | `1234.50` (2 decimals) |
| `currency` | `{{ amount \| currency:'INR' }}` | `₹1,234.50` |
| `uppercase` / `lowercase` / `titlecase` | text transforms | — |
| `async` | `{{ user$ \| async }}` | auto‑subscribes/unsubscribes Observable |
| `json` | `{{ obj \| json }}` | pretty‑print for debugging |

### Q35. Pure vs Impure pipe?
**A.**
- **Pure** (default) — only re‑runs when input reference changes. Fast.
- **Impure** — runs on every change detection cycle (e.g., `AsyncPipe` is impure because the value comes from an async source).

---

## 17. Observable & Subscribe

### Q36. What is an Observable?
**A.** An **Observable** (from RxJS) is a **lazy stream of values over time** — it can emit zero, one or many values, plus an optional error or completion notification. Nothing happens until somebody **subscribes**.

Used everywhere in Angular for async work: HTTP, router events, forms, signals interop.

### Q37. What is `subscribe()`?
**A.** Subscribing **activates** the Observable. It takes up to 3 callbacks:
```ts
this.authService.login(u, p).subscribe({
  next:  (res) => console.log('got', res),
  error: (err) => console.error(err),
  complete: () => console.log('done')
});
```
If you don't subscribe, the HTTP call is **never sent**.

### Q38. How is it used in OmniOrderX?
**A.** Example from `AuthService`:
```ts
login(username, password): Observable<AuthResponse> {
  return this.http.post<AuthResponse>(`${this.base}/login`, { username, password })
    .pipe(
      tap(res => { if (res.token) localStorage.setItem(TOKEN_KEY, res.token); })
    );
}
```
- `this.http.post(...)` returns an `Observable<AuthResponse>`.
- `.pipe(tap(...))` runs a side‑effect (save token) without changing the stream.
- The component then `subscribe()`s to actually trigger the call.

### Q39. Common RxJS operators we use?
**A.**
| Operator | Used in | Purpose |
|---|---|---|
| `tap` | auth.service | side‑effect (save token), don't change value |
| `catchError` | error.interceptor | trap errors, optionally re‑throw or recover |
| `finalize` | loading.interceptor | run code on complete / error (stop spinner) |
| `map` | various services | transform response data |
| `throwError` | error.interceptor | re‑throw an error to the subscriber |

### Q40. Observable vs Promise?
**A.**
| Observable | Promise |
|---|---|
| Lazy — runs on subscribe | Eager — runs immediately |
| Emits **many** values | Emits **one** value |
| Cancellable (unsubscribe) | Not cancellable |
| Has operators (map, filter, retry...) | Only `.then` / `.catch` |

### Q41. What is the `async` pipe?
**A.** A pipe that **subscribes** to an Observable in the template and **unsubscribes automatically** when the component is destroyed — prevents memory leaks. Example: `<div>{{ user$ | async }}</div>`.

---

## 18. Guards

### Q42. What is a Guard?
**A.** A function that decides if a route can be activated. `authGuard` checks for `omni_token` in localStorage — if present, returns `true`; otherwise returns a `UrlTree` redirecting to `/auth`. We also have `role.guard.ts` for role‑based access (ADMIN‑only routes).

---

## 19. Quick Glossary (Common Interview Words)

| Term | One‑liner |
|---|---|
| **IoC / DI** | Spring creates objects and injects them — `@Autowired` / constructor injection. |
| **Bean** | Object managed by the Spring container. |
| **DTO** | Data Transfer Object — plain class to carry data between layers (e.g., `AuthRequest`, `AuthResponse`, `RegisterRequest`). |
| **Entity** | Java class mapped to a DB table via `@Entity`. |
| **Lombok `@Data`** | Generates getters, setters, `toString`, `equals`, `hashCode`. |
| **`@RequiredArgsConstructor`** | Lombok — generates a constructor for all `final` fields (used for constructor injection). |
| **CORS** | Cross‑Origin Resource Sharing — browser security rule, must whitelist Angular origin in backend. |
| **CSRF** | Cross‑Site Request Forgery — disabled here because JWT is stateless. |
| **BCrypt** | One‑way password hashing — same password produces different hashes (salted). |
| **Stateless** | No server‑side session — every request must carry the JWT. |
| **`@RestControllerAdvice`** | Global exception handler for all controllers. |
| **`@Valid`** | Triggers Bean Validation on a request body (`@NotNull`, `@Size`, etc.). |
| **Signal (Angular 17)** | Reactive primitive — `signal()`, `computed()`, `effect()`. Used in `TokenService`, `ToastService`, `LoadingService`. |
| **Lazy loading** | Load feature code only when the route is visited. |
| **Standalone component** | Angular component that doesn't need an `NgModule`. |

---

## 20. Likely Follow‑up Questions

### Q43. How does the JWT round‑trip work end‑to‑end?
**A.**
1. User submits login form → `AuthService.login()` → POST `/auth/login`.
2. Backend authenticates → returns JWT in response body.
3. `auth.service.ts` `.tap()` saves token in `localStorage` (`omni_token`).
4. User clicks "Orders" → Angular router activates the route → `authGuard` sees the token → allows navigation.
5. `OrdersComponent` calls `ordersService.getAll()` → HTTP request → `jwtInterceptor` attaches `Authorization: Bearer <token>` → request goes to backend.
6. Backend `JwtFilter` reads the token → validates → sets SecurityContext → `OrderController` is invoked.
7. Response returns → `loadingInterceptor` stops the spinner → component displays data.
8. If token expired: backend returns 401 → `errorInterceptor` clears token + redirects to `/auth`.

### Q44. Why use BCrypt instead of MD5 / SHA?
**A.** BCrypt is **adaptive** (work factor configurable), **salted automatically**, and **slow by design** — making brute‑force attacks expensive. MD5/SHA are fast → bad for password hashing.

### Q45. What if `application.properties` is committed to Git?
**A.** Bad practice — DB password & JWT secret leak. Production should use environment variables / Spring Cloud Config / Vault, and `application-prod.properties` profile.

### Q46. Why port 8081 and 4200?
**A.** 8081 is the backend (Tomcat), 4200 is Angular dev server (default). They are **different origins** → that's exactly why CORS configuration is needed.

### Q47. Why `@OneToMany(mappedBy = "orderHeader")`?
**A.** `mappedBy` declares **the inverse side** — it tells JPA that `OrderLineModel.orderHeader` is the owning side. Without it, JPA would create an unwanted join table.

### Q48. How would you scale this app?
**A.**
- Externalise config (env vars).
- Add Redis for token blacklist / caching.
- Move logs to ELK / Splunk.
- Containerise with Docker, deploy on Kubernetes.
- Replace `ddl-auto=update` with Flyway / Liquibase migrations.
- Add rate limiting (Bucket4j) on `/auth/login` to prevent brute force.

---

**End of file — good luck!**
