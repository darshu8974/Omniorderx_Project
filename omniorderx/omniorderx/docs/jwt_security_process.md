# OmniOrderX — JWT & Security Process

End-to-end explanation of how authentication and security work in this project, from the moment the user opens the login page to every protected API call thereafter.

---

## 1. What is JWT?

**JWT** = **JSON Web Token**. It's a small, signed, self-contained string that proves a user's identity to the server without the server having to remember anything about them. The server is **stateless** — it doesn't store sessions; the token itself is the proof.

A JWT looks like this:

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkYXJzaGFuIiwicm9sZSI6IkFETUlOIn0.X8aSIeY3...
```

It has **three parts** separated by dots:

| Part | Encoded Form | Decoded Content | Purpose |
|---|---|---|---|
| **Header** | `eyJhbGciOiJIUzI1NiJ9` | `{"alg":"HS256","typ":"JWT"}` | Algorithm + token type |
| **Payload** | `eyJzdWIiOiJkYXJzaGFuIiwicm9sZSI6IkFETUlOIn0` | `{"sub":"darshan","role":"ADMIN","iat":1715600000,"exp":1715603600}` | Claims about the user |
| **Signature** | `X8aSIeY3...` | (binary HMAC-SHA256) | Proof token hasn't been tampered with |

The signature is calculated as:
```
HMAC-SHA256(base64(header) + "." + base64(payload), SECRET_KEY)
```
If anyone modifies the payload, the signature breaks and the token is rejected.

---

## 2. Libraries Used

### Backend (`pom.xml`)
| Library | Purpose |
|---|---|
| `spring-boot-starter-security` | Spring Security — filter chain, authentication, authorization |
| `io.jsonwebtoken:jjwt-api`, `jjwt-impl`, `jjwt-jackson` (v0.11.5) | JWT generation, parsing, validation |
| `spring-boot-starter-validation` | `@Valid`, `@NotBlank` on login/register DTOs |

### Frontend (`package.json`)
- Standard Angular 17 — no extra JWT library needed; we just store the token in `localStorage` and attach it via an HTTP interceptor.

---

## 3. The Players (Files Involved)

### Backend
| File | Role |
|---|---|
| `config/SecurityConfig.java` | The main Spring Security setup — which routes are public, which are guarded, filter order, CORS, password encoder |
| `config/JwtUtil.java` | Creates and verifies JWT tokens |
| `config/JwtFilter.java` | Intercepts every request, reads the `Authorization` header, validates the token, sets the user in `SecurityContext` |
| `controller/AuthController.java` | REST endpoints `POST /auth/login` and `POST /auth/register` |
| `service/AuthServiceImpl.java` | Authentication logic — verifies credentials and issues the token |
| `model/User.java` | The `users` table — stores username, hashed password, role |
| `repository/UserRepository.java` | DB lookups `findByUsername(...)` |
| `dto/AuthRequest.java` / `RegisterRequest.java` / `AuthResponse.java` | Request and response payloads |
| `config/GlobalExceptionHandler.java` | Converts security failures (e.g. `BadCredentialsException`) into JSON 401 responses |

### Frontend
| File | Role |
|---|---|
| `features/auth/auth-page/auth-page.component.ts` | The login/register screen |
| `features/auth/auth.service.ts` | Calls `/auth/login` and `/auth/register`; stores the token in `localStorage` |
| `core/services/token.service.ts` | Signal-based token holder; decodes the JWT payload |
| `core/interceptors/auth.interceptor.ts` | Adds `Authorization: Bearer <token>` to every outgoing HTTP request |
| `core/interceptors/error.interceptor.ts` | Handles 401/403 globally (logs the user out) |
| `core/guards/auth.guard.ts` | Blocks unauthenticated users from protected routes |
| `core/guards/role.guard.ts` | Blocks users without the required role |
| `app.routes.ts` | Wires guards onto the protected `MainLayout` parent route |

---

## 4. Backend Security Configuration

`SecurityConfig.java` sets up the filter chain.

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final UserRepository userRepository;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth/**", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
```

### Key settings explained
| Setting | What it does |
|---|---|
| `cors(...)` | Allows the Angular app on `http://localhost:4200` to call the API |
| `csrf().disable()` | CSRF protection is off — safe because we're stateless and use JWT, not cookies |
| `STATELESS` | No `HttpSession` on the server side — the JWT carries everything |
| `permitAll` for `/auth/**`, `/swagger-ui/**`, `/v3/api-docs/**` | Public routes |
| `anyRequest().authenticated()` | Everything else needs a valid JWT |
| `addFilterBefore(jwtFilter, …)` | The custom `JwtFilter` runs **before** Spring's default username/password filter |
| `BCryptPasswordEncoder` | Passwords stored in DB are hashed with BCrypt (one-way) |
| `@EnableMethodSecurity` | Lets us use `@PreAuthorize("hasRole('ADMIN')")` on individual methods |

---

## 5. JwtUtil — Token Creation & Validation

```java
@Component
public class JwtUtil {

    private static final String SECRET = "myverysecurejwtsecretkeywithmorethan32chars!!!";
    private static final long EXPIRATION = 3600000;   // 1 hour

    private SecretKey getKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes());
    }

    public String generateToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION))
                .signWith(getKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(getKey()).build().parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            return false;     // bad signature, expired, malformed, etc.
        }
    }

    public String extractUsername(String token) {
        return Jwts.parserBuilder().setSigningKey(getKey()).build()
                   .parseClaimsJws(token).getBody().getSubject();
    }
}
```

### What goes inside the token
| Claim | Value | Notes |
|---|---|---|
| `sub` | username | Standard JWT subject claim |
| `role` | `OWNER` / `ADMIN` / `csaAdmin` | Custom claim |
| `iat` | issue time | Auto-added |
| `exp` | now + 1 hour | Expiry — after this the token is rejected |

### Algorithm
HS256 — symmetric. The **same secret** is used to sign and verify, which is fine for monoliths where only one app issues and validates tokens.

---

## 6. JwtFilter — Intercepting Every Request

`JwtFilter` extends `OncePerRequestFilter` — Spring guarantees it runs exactly once per request.

```java
@Component
public class JwtFilter extends OncePerRequestFilter {

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return request.getServletPath().startsWith("/auth");   // skip login/register
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ... {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).replace("\"", "").trim();

            if (jwtUtil.validateToken(token)) {
                String username = jwtUtil.extractUsername(token);

                userRepository.findByUsername(username).ifPresent(user -> {
                    SimpleGrantedAuthority authority =
                        new SimpleGrantedAuthority("ROLE_" + user.getRole());

                    UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(
                            user.getUsername(), null,
                            Collections.singletonList(authority));

                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                });
            }
        }
        chain.doFilter(request, response);
    }
}
```

### What the filter does (step by step)
1. **Skip auth endpoints** — login and register don't need a token to access.
2. **Read** the `Authorization` header.
3. **Strip** the `Bearer ` prefix (and any stray quotes from Postman).
4. **Validate** the token's signature + expiry via `JwtUtil`.
5. **Extract** the username from the `sub` claim.
6. **Load** the user from the DB to confirm they still exist and to get their current role.
7. **Build** a Spring `Authentication` object with `ROLE_<role>` authority.
8. **Set** it on `SecurityContextHolder` — Spring now sees this request as authenticated.
9. **Continue** the filter chain to the controller.

If the token is missing/invalid → `SecurityContext` stays empty → Spring's downstream `AuthorizationFilter` returns **401/403**.

---

## 7. Registration Flow

### Request
`POST /auth/register`
```json
{ "username": "darshan", "password": "Pass@123", "role": "ADMIN" }
```

### `AuthServiceImpl.register(...)`
```java
public AuthResponse register(RegisterRequest request) {
    if (userRepository.findByUsername(request.getUsername()).isPresent()) {
        throw new RuntimeException("Username already exists");
    }
    User user = new User();
    user.setUsername(request.getUsername());
    user.setPassword(passwordEncoder.encode(request.getPassword()));  // BCrypt hash
    user.setRole(request.getRole().replace("ROLE_", ""));
    userRepository.save(user);
    return new AuthResponse("User registered successfully", null);
}
```

### What happens
1. Validate the DTO (`@NotBlank`, `@Size(min=6)`).
2. Check duplicate username.
3. Hash the password using BCrypt → a 60-char hash like `$2a$10$...`.
4. Save to the `users` table.
5. Return a success message (no token — user still has to log in).

---

## 8. Login Flow (Token Issuance)

### Request
`POST /auth/login`
```json
{ "username": "darshan", "password": "Pass@123" }
```

### `AuthServiceImpl.login(...)`
```java
public AuthResponse login(AuthRequest request) {

    authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(
            request.getUsername(), request.getPassword()));

    User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));

    return new AuthResponse("Login successful",
            jwtUtil.generateToken(user.getUsername(), user.getRole()));
}
```

### What happens
1. `authenticationManager.authenticate(...)` triggers Spring's `DaoAuthenticationProvider`:
   - Calls our `UserDetailsService` → `userRepository.findByUsername(...)` → returns a Spring `UserDetails`.
   - Compares the raw password against the stored BCrypt hash using `BCryptPasswordEncoder.matches(...)`.
   - If wrong → throws `BadCredentialsException` → `GlobalExceptionHandler` returns **401 Unauthorized**.
2. On success, re-fetch the user to get the role.
3. Generate a JWT (`subject = username`, `claim role`, `exp = +1h`).
4. Return `{ message, token }`.

### Response
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkYXJzaGFuIiwi..."
}
```

---

## 9. Frontend — Storing the Token

`AuthService.login(...)` in `features/auth/auth.service.ts`:
```ts
login(username: string, password: string): Observable<AuthResponse> {
  return this.http.post<AuthResponse>(`${this.base}/login`, { username, password })
    .pipe(tap(res => {
      if (res.token) localStorage.setItem('omni_token', res.token);
    }));
}
```

- The token is saved to `localStorage` under the key **`omni_token`**.
- The login component then calls `router.navigate(['/dashboard'])`.

### Why localStorage?
- Survives full page reloads, unlike `sessionStorage`.
- Trade-off: vulnerable to XSS — any malicious script running on the page can read it. (For higher-security setups, **httpOnly cookies** are preferred.)

---

## 10. Frontend — Auth Guards on Routes

In `app.routes.ts`:
```ts
{
  path: '',
  loadComponent: () => import('./layout/main-layout.component').then(m => m.MainLayoutComponent),
  canActivate: [authGuard],   // every child route is protected
  children: [
    { path: 'dashboard', loadChildren: ... },
    { path: 'orders',    loadChildren: ... },
    ...
  ]
}
```

### `authGuard`
```ts
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('omni_token');
  if (token) return true;
  return router.createUrlTree(['/auth']);
};
```
Simply checks if a token exists. If not, redirects to `/auth`.

### `roleGuard`
```ts
export const roleGuard: CanActivateFn = (route) => {
  const required: string[] = route.data['roles'] ?? [];
  const user = inject(TokenService).decodePayload();
  if (!user) return inject(Router).createUrlTree(['/auth']);
  if (required.length === 0 || required.includes(user.role)) return true;
  return inject(Router).createUrlTree(['/dashboard']);
};
```
Reads the `role` claim from the JWT payload (decoded on the frontend) and checks against the route's `data.roles` array.

---

## 11. Frontend — Attaching the Token to Every Request

`core/interceptors/auth.interceptor.ts`:
```ts
const SKIP_URLS = ['/auth/login', '/auth/register'];

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  if (SKIP_URLS.some(url => req.url.includes(url))) return next(req);

  const token = localStorage.getItem('omni_token');
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};
```

Every HTTP call (except login/register) automatically gets:
```
Authorization: Bearer eyJhbGciOi...
```

The interceptor is registered in the app config so **no service needs to manually attach the header** — it's transparent.

---

## 12. The Token Service (Signals)

`core/services/token.service.ts` maintains a reactive copy of the token using Angular signals:

```ts
@Injectable({ providedIn: 'root' })
export class TokenService {
  private _token = signal<string | null>(localStorage.getItem('omni_token'));
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());

  setToken(t: string)  { localStorage.setItem('omni_token', t); this._token.set(t); }
  clearToken()         { localStorage.removeItem('omni_token'); this._token.set(null); }

  decodePayload(): AppUser | null {
    const t = this._token();
    if (!t) return null;
    const payload = JSON.parse(atob(t.split('.')[1]));   // base64-decode middle part
    return { username: payload.sub, role: payload.role ?? 'USER' };
  }
}
```

Useful for showing the logged-in user's name in the header, conditional menu items, etc.

---

## 13. Complete End-to-End Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                                ANGULAR                                   │
│                                                                          │
│   ① User opens /auth                                                     │
│      Type username + password → click Sign In                            │
│                                                                          │
│   ② AuthService.login() ──────────────────────────────►  POST /auth/login│
│                                                          { user, pass }  │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                                              │
                                                              ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         SPRING BOOT BACKEND                              │
│                                                                          │
│   ③ SecurityFilterChain: /auth/** is permitAll → no JWT needed           │
│   ④ JwtFilter.shouldNotFilter("/auth/login") → SKIP                      │
│   ⑤ AuthController.login() → AuthServiceImpl.login()                     │
│   ⑥ AuthenticationManager:                                               │
│        - UserDetailsService loads User from DB                           │
│        - BCryptPasswordEncoder.matches(raw, stored hash)                 │
│   ⑦ JwtUtil.generateToken(username, role):                               │
│        header.payload.signature  (HS256, exp = now + 1h)                 │
│   ⑧ Return { message, token }                                            │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                                              │
                                                              ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                                ANGULAR                                   │
│                                                                          │
│   ⑨ AuthService stores token  →  localStorage['omni_token']              │
│   ⑩ Router.navigate('/dashboard')                                        │
│   ⑪ authGuard checks localStorage → token present → allow                │
│   ⑫ Dashboard renders → triggers API calls                               │
│                                                                          │
│   ⑬ jwtInterceptor adds header:                                          │
│        Authorization: Bearer eyJhbGciOi...                               │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                                              │
                                                              ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         SPRING BOOT BACKEND                              │
│                                                                          │
│   ⑭ JwtFilter runs:                                                      │
│        - read Authorization header                                       │
│        - strip "Bearer "                                                 │
│        - JwtUtil.validateToken(token)  → check signature + expiry        │
│        - JwtUtil.extractUsername(token)                                  │
│        - userRepository.findByUsername(...) (still exists?)              │
│        - SecurityContextHolder.setAuthentication(...)                    │
│                                                                          │
│   ⑮ Controller runs (e.g. OrderController.getAllOrders)                  │
│        - @PreAuthorize("hasRole('ADMIN')") respected via the authority   │
│        - returns JSON                                                    │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                                              │
                                                              ▼
                                                       Response to Angular
```

---

## 14. Error & Logout Flows

### Wrong username/password
1. `authenticationManager.authenticate()` throws `BadCredentialsException`.
2. `GlobalExceptionHandler.handleBadCredentials(...)` returns:
   ```json
   { "timestamp": "...", "status": 401, "error": "Authentication Failed",
     "message": "Invalid username or password." }
   ```
3. Frontend shows red error banner.

### Expired or tampered token
1. `JwtUtil.validateToken()` returns `false` → `SecurityContext` stays empty.
2. Spring's downstream filter returns **401/403**.
3. Frontend `error.interceptor` catches it → calls `auth.logout()` → redirects to `/auth`.

### Logout
```ts
logout(): void {
  localStorage.removeItem('omni_token');
  this.router.navigate(['/auth']);
}
```
- Just clears the token locally.
- The backend does **nothing** — the JWT remains technically valid until its expiry (no server-side blacklist). For most apps with short expiries this is acceptable.

---

## 15. Security Characteristics

| Concern | How it's handled |
|---|---|
| **Password storage** | BCrypt hash (one-way, salted, slow) — passwords never stored in plain text |
| **Password transmission** | Sent in JSON body. HTTPS recommended in production |
| **Token tampering** | HMAC-SHA256 signature; any modification breaks validation |
| **Replay attacks** | Mitigated by short `exp` (1 hour) |
| **CORS** | Restricted to `http://localhost:4200` |
| **CSRF** | Disabled — safe because we use `Authorization` header, not cookies |
| **Session fixation** | N/A — stateless |
| **Method-level auth** | `@EnableMethodSecurity` lets us use `@PreAuthorize("hasRole('ADMIN')")` |
| **Roles** | `OWNER`, `ADMIN`, `csaAdmin` — stored in DB, embedded as `role` claim in JWT, mapped to `ROLE_<role>` authority |

---

## 16. Known Gaps & Production Hardening Ideas

| Gap | Recommendation |
|---|---|
| JWT secret hard-coded in `JwtUtil.java` | Move to `application.properties` / environment variable / secret manager |
| Hard-coded MySQL password in `application.properties` | Same — externalise via env vars |
| 1-hour expiry with no refresh token | Add a refresh-token endpoint so users don't get logged out mid-session |
| No token blacklist on logout | Add a blacklist / use short access tokens + refresh tokens |
| `localStorage` is XSS-readable | Consider httpOnly cookie if XSS surface is large |
| `authGuard` doesn't check expiry locally | Decode the token and verify `exp` before allowing the route |
| `JwtFilter` re-queries the DB on every request | Add a small Caffeine cache keyed by username if traffic grows |
| Hashing rounds for BCrypt | Default 10 is fine; bump to 12 for higher-value systems |

---

## 17. TL;DR — One-paragraph Summary

> OmniOrderX uses **stateless JWT authentication**. When a user registers, their password is BCrypt-hashed and stored in MySQL. On login, Spring Security's `AuthenticationManager` validates the credentials, and `JwtUtil` issues a signed JWT containing the username and role with a 1-hour expiry. The frontend stores it in `localStorage` and the `jwtInterceptor` attaches it as a `Bearer` token to every outgoing HTTP request. On the server, a custom `JwtFilter` extends `OncePerRequestFilter`, validates the token's signature and expiry on every call, loads the user from the DB, and populates `SecurityContextHolder` with a `ROLE_<role>` authority. Public routes (`/auth/**`, Swagger) are open; everything else is locked down by Spring Security and can be further restricted with `@PreAuthorize`. The Angular side enforces a matching `authGuard` and `roleGuard` on the routes, so unauthenticated or under-privileged users are redirected away before the UI even renders.
