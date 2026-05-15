# OmniOrderX — Interview Q&A

Interview-ready answers based on the actual OmniOrderX project.

---

## Q1. Provide an overview of the project.

**Answer:**
The project is called **OmniOrderX**. It's an **E-commerce Order Management System** that handles the complete lifecycle of an order — from order capture all the way to delivery, returns, and refunds.

It's built using a **Spring Boot REST API** as the backend and **Angular 17** as the frontend, with **MySQL** as the database. Authentication is done using **JWT tokens** with role-based access for OWNER, ADMIN, and CSA Admin.

The system covers around **16 business modules**, including:
- Orders, Order Lines, Addresses
- Customers, Inventory, Reservations
- Sourcing, Fulfillment, Shipments, Tracking
- Cancellations, Returns, Refunds, Payments
- Notifications, Analytics, Business Rules, CSA tickets

So basically, any retail or e-commerce platform can use this to manage their entire order flow in one place. I've worked on the backend REST APIs, the JWT authentication layer, and parts of the Angular UI.

---

## Q2. Explain the pom.xml file and what dependencies you have used in your project.

**Answer:**
The `pom.xml` is the **Maven configuration file**. It defines the project's identity (groupId, artifactId, version), the Java version, the parent (Spring Boot starter parent), all dependencies, and the build plugins.

In our project we use **Spring Boot 3.2.5** with **Java 17**. The main dependencies are:

| Dependency | Why we use it |
|---|---|
| `spring-boot-starter-web` | Build REST controllers, handle HTTP requests/responses |
| `spring-boot-starter-data-jpa` | Talk to MySQL using Hibernate without writing SQL |
| `spring-boot-starter-security` | Authentication, authorization, password encoding |
| `spring-boot-starter-validation` | `@Valid`, `@NotNull`, `@Email` on request DTOs |
| `spring-boot-starter-aop` | For our `LoggingAspect` — cross-cutting logging |
| `springdoc-openapi-starter-webmvc-ui` | Auto-generated Swagger UI for API testing |
| `mysql-connector-j` | MySQL JDBC driver |
| `lombok` | Removes boilerplate — `@Data`, `@Getter`, `@RequiredArgsConstructor` |
| `jjwt-api`, `jjwt-impl`, `jjwt-jackson` | Create and verify JWT tokens |
| `spring-boot-starter-test` | JUnit, Mockito for testing |

And in the build section, we have the **spring-boot-maven-plugin**, which lets us run the app with `mvn spring-boot:run` and package it as an executable JAR.

So in short — `pom.xml` is the brain of the build: it tells Maven what libraries to download and how to build the project.

---

## Q3. Explain the module you have worked on, and describe the entire flow starting from one controller to the repository.

**Answer:**
I've primarily worked on the **Order module**, which is the heart of the system. Let me explain using the "Capture Order" flow.

**Layers in order:**
```
Client (Angular)
   ↓ HTTP POST /api/v1/orders/capture
Controller  → Service → Repository → Database
```

### 1. Controller layer — `OrderController.java`
```java
@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    @Autowired private OrderService orderService;

    @PostMapping("/capture")
    public ResponseEntity<OrderHeaderModel> captureOrder(@RequestBody OrderHeaderModel order) {
        return ResponseEntity.ok(orderService.createOrder(order));
    }
}
```
The controller is just a thin layer. It receives the HTTP request, extracts the JSON body using `@RequestBody`, and delegates to the service.

### 2. Service layer — `OrderService.java`
This is where the **business logic** lives:
```java
@Service
public class OrderService {
    @Autowired private OrderHeaderRepo orderHeaderRepo;
    @Autowired private NotificationService notificationService;

    public OrderHeaderModel createOrder(OrderHeaderModel order) {
        order.setOrderDate(LocalDateTime.now());
        if (order.getStatus() == null) order.setStatus("Created");
        // link order lines and addresses to parent
        // calculate line amount = unitPrice × quantity
        OrderHeaderModel saved = orderHeaderRepo.save(order);

        // auto-create a notification for the new order
        notificationService.create(buildNotification(saved));
        return saved;
    }
}
```
So the service sets default values, calculates totals, saves the order, and then triggers a notification.

### 3. Repository layer — `OrderHeaderRepo.java`
```java
public interface OrderHeaderRepo extends JpaRepository<OrderHeaderModel, Long> {
    List<OrderHeaderModel> findByCustomerId(Long customerId);
    List<OrderHeaderModel> findByStatus(String status);
}
```
We extend **JpaRepository**, which gives us `save()`, `findAll()`, `findById()`, `deleteById()` for free. Spring Data JPA auto-implements `findByCustomerId` just from the method name.

### 4. Entity / Model — `OrderHeaderModel.java`
```java
@Entity
@Table(name = "order_header")
@Data
public class OrderHeaderModel {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderId;
    private Long customerId;
    // ...
    @OneToMany(mappedBy = "orderHeader", cascade = CascadeType.ALL)
    private List<OrderLineModel> orderLines;
}
```
This is the JPA entity that maps to the `order_header` table.

### Full flow in one line:
> Angular UI → `POST /api/v1/orders/capture` → `JwtFilter` validates the token → `OrderController` receives the JSON → calls `OrderService.createOrder()` → business rules run → `OrderHeaderRepo.save()` → Hibernate generates an `INSERT` → MySQL persists it → response goes back as JSON.

---

## Q4. How do you handle exceptions? Explain global exception handling using annotations and the flow.

**Answer:**
Earlier, the problem was that every controller had to write its own `try-catch`, which made the code repetitive. Spring solves this with **`@RestControllerAdvice` + `@ExceptionHandler`** — a single class that handles exceptions for **all controllers**.

In our project, the file is `GlobalExceptionHandler.java`.

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(...) {
        // return 400 Bad Request with field errors
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrity(...) {
        // return 409 Conflict
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleBadCredentials(...) {
        // return 401 Unauthorized
    }

    @ExceptionHandler(Exception.class)   // last-resort fallback
    public ResponseEntity<Map<String, Object>> handleGlobal(...) {
        // return 500 Internal Server Error
    }
}
```

### Annotations used:
- **`@RestControllerAdvice`** = `@ControllerAdvice` + `@ResponseBody`. Tells Spring this class intercepts exceptions thrown by any controller, and returns JSON.
- **`@ExceptionHandler(SomeException.class)`** — maps a specific exception to a method that produces a clean response.

### The flow:
1. A controller calls the service.
2. Service throws an exception — say `RuntimeException("Order not found")`.
3. Spring sees the exception bubbling up.
4. Before sending the default 500 stack trace to the client, Spring looks for the **most specific** `@ExceptionHandler` in any `@RestControllerAdvice`.
5. The matching handler builds a clean JSON like:
```json
{
  "timestamp": "2026-05-14T10:30:00",
  "status": 404,
  "error": "Resource Not Found",
  "message": "Order not found with id: 12"
}
```
6. Client gets a proper HTTP status + meaningful JSON instead of a raw stack trace.

In our handler we cover: **validation errors, data integrity, empty results, illegal arguments, bad credentials, runtime exceptions, null pointers, and a generic Exception fallback** — so no exception escapes uncaught.

---

## Q5. Show and explain the architectural diagram of the project.

**Answer:**
The project follows a **classic 3-tier layered architecture** with JWT-secured REST APIs.

```
┌─────────────────────────────────────────────────────────────────┐
│                   ANGULAR 17 FRONTEND (port 4200)               │
│   ┌─────────────┐  ┌────────────┐  ┌────────────────────────┐   │
│   │ Auth Page   │  │ Dashboard  │  │ 16 Feature Modules     │   │
│   │             │  │ + Layout   │  │ (orders, shipments…)   │   │
│   └─────────────┘  └────────────┘  └────────────────────────┘   │
│            │                                                    │
│   ┌────────▼─────────┐  ┌──────────────┐  ┌──────────────┐      │
│   │  AuthGuard /     │  │ JWT          │  │ Error        │      │
│   │  RoleGuard       │  │ Interceptor  │  │ Interceptor  │      │
│   └──────────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTPS / JSON
                          │ Authorization: Bearer <JWT>
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              SPRING BOOT BACKEND (port 8081)                    │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ SECURITY LAYER                                            │  │
│  │  CORS Filter → JwtFilter → SecurityContextHolder          │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ CONTROLLER LAYER  (@RestController)                       │  │
│  │  AuthCtrl, OrderCtrl, ShipmentCtrl, … (19 controllers)    │  │
│  └───────────────────────┬───────────────────────────────────┘  │
│  ┌───────────────────────▼───────────────────────────────────┐  │
│  │ SERVICE LAYER  (@Service)   — business logic              │  │
│  │  OrderService, AuthService, NotificationService, …        │  │
│  └───────────────────────┬───────────────────────────────────┘  │
│  ┌───────────────────────▼───────────────────────────────────┐  │
│  │ REPOSITORY LAYER  (@Repository, extends JpaRepository)    │  │
│  │  OrderHeaderRepo, UserRepo, ShipmentRepo, …               │  │
│  └───────────────────────┬───────────────────────────────────┘  │
│                          │ JPA / Hibernate                      │
│  ┌──────── Cross-cutting concerns ────────┐                     │
│  │ LoggingAspect (@Aspect)                │                     │
│  │ GlobalExceptionHandler (@ControllerAdvice)                   │
│  └────────────────────────────────────────┘                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │ JDBC
                          ▼
                   ┌────────────────┐
                   │  MySQL (omni)  │
                   └────────────────┘
```

**Explanation:**
- The **Angular frontend** has feature modules, route guards, and an HTTP interceptor that attaches the JWT to every API call.
- The request hits Spring Boot, where the **JwtFilter** validates the token before any controller runs.
- The **Controller** layer is just an HTTP entry/exit point.
- The **Service** layer holds the business rules.
- The **Repository** layer uses Spring Data JPA to talk to MySQL via Hibernate.
- **Cross-cutting concerns** like logging (using AOP) and exception handling (using `@RestControllerAdvice`) work across all layers.
- Swagger UI is exposed at `/swagger-ui.html` for API documentation.

---

## Q6. Explain JWT authentication in detail.

**Answer:**
**JWT = JSON Web Token**. It's a **stateless authentication mechanism** — meaning the server doesn't store session data; the token itself proves who the user is.

A JWT has three parts separated by dots:
```
HEADER . PAYLOAD . SIGNATURE
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkYXJzaGFuIiwicm9sZSI6IkFETUlOIn0.xyz...
```
- **Header** — algorithm (HS256) and type
- **Payload** — claims: username (`sub`), `role`, `iat` (issued at), `exp` (expiry)
- **Signature** — HMAC-SHA256 of `header.payload` signed using a secret key

### Flow in our project:

**Step 1 — Login**
User submits username + password from Angular's auth page → `POST /auth/login`.

**Step 2 — Authentication (`AuthServiceImpl.java`)**
```java
authenticationManager.authenticate(
    new UsernamePasswordAuthenticationToken(username, password));
```
Spring's `DaoAuthenticationProvider` loads the user via `UserDetailsService` and verifies the password using **BCryptPasswordEncoder**.

**Step 3 — Token generation (`JwtUtil.java`)**
```java
Jwts.builder()
    .setSubject(username)
    .claim("role", role)
    .setIssuedAt(new Date())
    .setExpiration(new Date(System.currentTimeMillis() + 3600000))  // 1 hr
    .signWith(getKey(), SignatureAlgorithm.HS256)
    .compact();
```
Token is returned to Angular.

**Step 4 — Token storage (Frontend)**
```ts
localStorage.setItem('omni_token', res.token);
this.router.navigate(['/dashboard']);
```

**Step 5 — Every subsequent request**
The Angular **JWT interceptor** adds the header:
```
Authorization: Bearer eyJhbGciOi...
```

**Step 6 — Token validation (`JwtFilter.java`)**
On the backend, the `JwtFilter extends OncePerRequestFilter`:
1. Reads `Authorization` header.
2. Strips `Bearer ` prefix.
3. `jwtUtil.validateToken(token)` — checks signature + expiry.
4. Extracts the username, loads the user from DB, builds an `Authentication` with `ROLE_<role>`, and sets it on `SecurityContextHolder`.
5. The request continues to the controller.

If the token is missing, invalid, or expired → Spring returns **401/403**, Angular redirects back to `/auth`.

**Why JWT?**
- **Stateless** — no server-side session, scales horizontally.
- **Self-contained** — the token carries identity + role.
- **Signed** — tampering breaks the signature.

---

## Q7. Explain the Main class and the role of `@SpringBootApplication` annotation.

**Answer:**
Our main class is `OmniorderxApplication.java`:

```java
@SpringBootApplication
public class OmniorderxApplication {
    public static void main(String[] args) {
        SpringApplication.run(OmniorderxApplication.class, args);
    }
}
```

This single class is the **entry point** of the entire Spring Boot application. The `main()` method calls `SpringApplication.run(...)` which:

1. Creates the Spring **ApplicationContext** (IoC container).
2. Scans the package for components.
3. Starts the embedded **Tomcat** server on port 8081.
4. Reads `application.properties`.
5. Creates a connection pool to MySQL.
6. Registers all beans (`@Component`, `@Service`, `@Repository`, `@Controller`, `@Configuration`).

### `@SpringBootApplication` is a **shortcut for 3 annotations**:

| Annotation | Purpose |
|---|---|
| `@Configuration` | Marks this class as a source of bean definitions |
| `@EnableAutoConfiguration` | Auto-configures Spring based on JARs in the classpath (e.g., sees `spring-data-jpa` → configures Hibernate; sees `mysql-connector` → sets up DataSource) |
| `@ComponentScan` | Scans the current package and sub-packages for `@Component`, `@Service`, `@Repository`, `@Controller` and registers them as beans |

So just by adding `@SpringBootApplication`, we get an **auto-configured, runnable web application** without writing any boilerplate XML config like in old Spring MVC.

---

## Q8. Explain the main Spring annotations and their flow when asked during explanation.

**Answer:**
Here are the most important annotations used in our project, grouped by purpose. I'll explain how they connect during a request flow.

### Bean / Component annotations (IoC container)
| Annotation | Meaning |
|---|---|
| `@Component` | Generic Spring-managed bean |
| `@Service` | Specialization of `@Component` — used for business logic (OrderService) |
| `@Repository` | Specialization for data access — adds exception translation (`OrderHeaderRepo`) |
| `@RestController` | `@Controller` + `@ResponseBody` — REST endpoints returning JSON |
| `@Configuration` | Class that defines beans using `@Bean` methods (SecurityConfig, JwtUtil) |
| `@Bean` | Marks a method whose return value is registered as a bean |

### Dependency injection
| Annotation | Meaning |
|---|---|
| `@Autowired` | Inject a bean by type (field, constructor, or setter) |
| `@RequiredArgsConstructor` (Lombok) | Generates a constructor for `final` fields — preferred over `@Autowired` |

### Web / REST annotations
| Annotation | Meaning |
|---|---|
| `@RequestMapping("/api/v1/orders")` | Base URL for the controller |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` | HTTP method mapping |
| `@PathVariable` | Extracts `{id}` from URL |
| `@RequestBody` | Converts JSON body → Java object |
| `@RequestParam` | Reads query string params (`?customerId=1`) |
| `@Valid` | Triggers validation on the request body |

### JPA / persistence annotations
| Annotation | Meaning |
|---|---|
| `@Entity` | Marks a class as a JPA entity (DB table) |
| `@Table(name="…")` | Custom table name |
| `@Id` | Primary key field |
| `@GeneratedValue(strategy=IDENTITY)` | Auto-increment primary key |
| `@OneToMany`, `@ManyToOne` | Relationships between entities |

### Spring Security
| Annotation | Meaning |
|---|---|
| `@EnableWebSecurity` | Turns on Spring Security |
| `@EnableMethodSecurity` | Enables `@PreAuthorize("hasRole('ADMIN')")` |

### Cross-cutting
| Annotation | Meaning |
|---|---|
| `@RestControllerAdvice` | Global exception handler for all REST controllers |
| `@ExceptionHandler(X.class)` | Catches exception type `X` |
| `@Aspect` | AOP class for cross-cutting concerns (logging) |
| `@Around`, `@Before`, `@After` | AOP advice types |

### Lombok
| Annotation | Meaning |
|---|---|
| `@Data` | Getters + setters + toString + equals + hashCode |
| `@NoArgsConstructor` / `@AllArgsConstructor` | Generate constructors |
| `@RequiredArgsConstructor` | Constructor for final fields (for DI) |

---

### How they all flow together in a single request:

> A user clicks "Create Order" on the Angular dashboard:

1. Angular sends `POST /api/v1/orders/capture` with `Authorization: Bearer <jwt>`.
2. **`JwtFilter`** (registered via **`@Component`**) validates the token and sets the user in `SecurityContextHolder`.
3. Spring routes the request to **`OrderController`** (`@RestController` + `@RequestMapping`).
4. `@PostMapping("/capture")` matches the URL.
5. `@RequestBody` converts JSON → `OrderHeaderModel` object.
6. Controller calls `orderService.createOrder(order)` — `OrderService` is injected via `@Autowired` (because it's a `@Service`).
7. Service applies business rules and calls `orderHeaderRepo.save(order)` — repository is a `@Repository` interface extending `JpaRepository`.
8. Spring Data JPA converts `save()` → SQL `INSERT` via Hibernate (entity defined using `@Entity`, `@Id`, `@GeneratedValue`).
9. The `LoggingAspect` (`@Aspect`) automatically logs the entry/exit of the service method.
10. If anything throws, `GlobalExceptionHandler` (`@RestControllerAdvice` + `@ExceptionHandler`) catches it and returns a clean JSON error.
11. Controller returns `ResponseEntity.ok(saved)`, Spring serializes it to JSON, sends 200 OK back to Angular.

**So in one line:**
> `@SpringBootApplication` starts everything → `@ComponentScan` discovers beans (`@RestController`, `@Service`, `@Repository`, `@Configuration`) → `@Autowired` wires them → `@RequestMapping` routes the call → `@Entity` + JPA persists it → `@RestControllerAdvice` handles failures.
