# OmniOrderX — Interview Preparation Guide

> A walkthrough of the OmniOrderX project paired with the Angular / Node.js fundamentals you need for the mock interview. Read this top-to-bottom once; come back to specific sections to drill.

---

## Table of Contents
1. [Project Overview (the elevator pitch)](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [High-Level Architecture](#3-high-level-architecture)
4. [Frontend Folder Structure](#4-frontend-folder-structure)
5. [How a Request Flows End-to-End](#5-how-a-request-flows-end-to-end)
6. [Key Frontend Concepts (with project examples)](#6-key-frontend-concepts)
7. [Angular Fundamentals Cheat Sheet](#7-angular-fundamentals-cheat-sheet)
8. [TypeScript Quick Reference](#8-typescript-quick-reference)
9. [RxJS & Signals](#9-rxjs--signals)
10. [Node.js Basics](#10-nodejs-basics)
11. [Likely Interview Questions](#11-likely-interview-questions)
12. [30-Second Answers to Common Questions](#12-30-second-answers)

---

## 1. Project Overview

**OmniOrderX** is an **enterprise Order Management System (OMS)** built for e-commerce / omni-channel retail. It covers the full order lifecycle:

> Order capture → Sourcing → Fulfillment → Shipping → Payments → Returns / Refunds → Customer Support

**Roles supported** (drives the navigation in the sidebar):
- `ADMIN` — full access to orders, customers, payments, sourcing, fulfillment, shipments, returns, analytics, business rules
- `OWNER` — focused on inventory & reservations
- `CSAADMIN` — customer service agent, sees only CSA Tickets
- Default user — broad access across most modules

### The pitch (use this in interview)
> "OmniOrderX is a full-stack omni-channel Order Management System. The backend is a Spring Boot 3 REST API with JWT authentication, JPA for persistence, and role-based access. The frontend is an Angular 17 single-page application using standalone components, signals for state, and lazy-loaded feature modules — covering 16 functional areas like orders, inventory, fulfillment, payments, returns, and analytics."

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17.3 (standalone components, signals), TypeScript 5.4, SCSS, RxJS 7.8 |
| Backend | Spring Boot 3.2.5, Java 17, Spring Security, Spring Data JPA |
| Auth | JWT (Bearer tokens, stored in `localStorage`) |
| API Docs | OpenAPI / Swagger UI |
| Build | Angular CLI (frontend), Maven (backend) |
| Dev proxy | Angular dev server on `:4200` proxies `/api` and `/auth` → Spring Boot on `:8081` |

---

## 3. High-Level Architecture

```
┌──────────────────────────────┐         ┌──────────────────────────────┐
│   Browser (Angular SPA)      │         │   Spring Boot REST API       │
│                              │  HTTP   │                              │
│  - Components & routing      │ ──────► │  - @RestController endpoints │
│  - Signals + RxJS state      │  JSON   │  - JWT filter + Security     │
│  - HTTP interceptors:        │ ◄────── │  - JPA repositories          │
│    jwt → loading → error     │         │  - MySQL / H2 database       │
└──────────────────────────────┘         └──────────────────────────────┘
       localhost:4200                            localhost:8081
```

**Why this design?**
- **SPA + REST API** = clean separation, frontend & backend deploy independently.
- **JWT** = stateless auth, no server-side sessions, easy to scale horizontally.
- **Standalone components** (Angular 14+ feature) = no NgModules needed, smaller bundles, simpler tree.
- **Lazy loading** = each feature module loads only when its route is visited → faster initial load.

---

## 4. Frontend Folder Structure

```
src/omniorderx-ui/src/app/
├── core/                         Cross-cutting singletons
│   ├── guards/                   authGuard, roleGuard
│   ├── interceptors/             jwt, loading, error
│   ├── models/                   shared TS interfaces (Order, Customer, ...)
│   └── services/                 TokenService, LoadingService, ToastService
│
├── shared/                       Reusable dumb UI components
│   └── components/               toast, loading-spinner, page-header,
│                                 status-badge, empty-state
│
├── layout/                       App shell (sidebar + topbar)
│   └── main-layout.component.*   role-based nav menu lives here
│
├── features/                     16 feature areas, each self-contained
│   ├── auth/                     login & register
│   ├── dashboard/
│   ├── orders/                   list, detail, create, edit
│   ├── customers/
│   ├── inventory/                inventory + reservations
│   ├── sourcing/
│   ├── fulfillment/
│   ├── shipments/
│   ├── payments/
│   ├── cancellations/
│   ├── returns/                  returns + refunds
│   ├── notifications/
│   ├── csa-tickets/              customer service
│   ├── analytics/
│   └── business-rules/
│
├── app.component.ts              root component
├── app.config.ts                 providers: router, http+interceptors, animations
├── app.routes.ts                 top-level route tree
└── root.component.html           <app-toast/> + <app-loading-spinner/> + <router-outlet/>
```

**Convention:** each feature folder has a `*.routes.ts` (lazy-loaded route table), a `*.service.ts` (HTTP service), and component subfolders (e.g. `order-list/`, `order-create/`).

---

## 5. How a Request Flows End-to-End

This is a great story to tell in the interview. Pick any feature — let's use **"create an order"**:

1. **User clicks "Create Order"** in `order-create.component.ts`.
2. The component calls `this.svc.create(formValue)`, which delegates to `OrderService` in [orders.service.ts](../src/omniorderx-ui/src/app/features/orders/orders.service.ts).
3. `OrderService` calls `this.http.post('/api/v1/orders/capture', order)`.
4. **HTTP request goes through three interceptors** (registered in [app.config.ts](../src/omniorderx-ui/src/app/app.config.ts)):
   - `jwtInterceptor` — reads `omni_token` from `localStorage`, adds `Authorization: Bearer <token>` header.
   - `loadingInterceptor` — increments a counter signal; `<app-loading-spinner>` shows because `loader.loading()` is now `true`.
   - `errorInterceptor` — sits ready to catch any error and toast it.
5. **Dev proxy** (`proxy.conf.json`) forwards `/api/*` to `http://localhost:8081`.
6. **Spring Boot** receives the request → JWT filter validates the token → `@RestController` handles `/api/v1/orders/capture` → JPA saves the order → returns JSON.
7. Response comes back, `loadingInterceptor.finalize()` decrements the counter → spinner hides.
8. Component's `subscribe` `next` callback runs → opens the success modal popup → on OK, navigates to the order detail page.

If the backend returns 401, `errorInterceptor` clears the token and redirects to `/auth`. If 403, it toasts "Access denied". If network error, "Cannot reach server".

---

## 6. Key Frontend Concepts

### 6.1 Standalone Components
No NgModules. Each component declares its own imports:
```ts
@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './order-list.component.html'
})
export class OrderListComponent { ... }
```

### 6.2 Signals (Angular 16+ reactivity)
We use signals instead of subjects for component state. Example from `order-list.component.ts`:
```ts
loading      = signal(true);
orders       = signal<OrderHeader[]>([]);
page         = signal(1);
filtered     = computed(() => { /* derives from orders + filters */ });
totalPages   = computed(() => Math.ceil(this.filtered().length / this.pageSize));
```
- `signal(value)` creates writable state.
- `computed(() => ...)` is auto-recomputed when any signal it reads changes.
- Read in template with `{{ orders() }}` — call the signal like a function.

### 6.3 Functional Guards (Angular 15+)
`authGuard` is just a function, not a class:
```ts
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token  = localStorage.getItem('omni_token');
  return token ? true : router.createUrlTree(['/auth']);
};
```
Wired in `app.routes.ts`:
```ts
{ path: '', canActivate: [authGuard], children: [ /* protected routes */ ] }
```

### 6.4 Functional HTTP Interceptors (Angular 15+)
Three interceptors registered via `withInterceptors([...])` in `app.config.ts`. Execution order: **jwt → loading → error**.

```ts
provideHttpClient(
  withInterceptors([jwtInterceptor, loadingInterceptor, errorInterceptor])
)
```

### 6.5 Lazy-Loaded Routes
Top-level routes use `loadChildren`/`loadComponent`:
```ts
{ path: 'orders', loadChildren: () => import('./features/orders/orders.routes')
                              .then(m => m.ORDER_ROUTES) }
```
Each feature only ships its bundle when the user navigates there.

### 6.6 Reactive Forms
We use Reactive Forms (not template-driven) for everything. Example:
```ts
form: FormGroup = this.fb.group({
  customerId:      [null, [Validators.required, Validators.min(1)]],
  channel:         ['',   Validators.required],
  fulfillmentType: ['',   Validators.required],
  orderLines:      this.fb.array([]),
  addresses:       this.fb.array([])
});
```

### 6.7 Role-Based Sidebar
`MainLayoutComponent` reads the JWT payload (`role` claim) and returns a different `navGroups` array based on the role — see [main-layout.component.ts](../src/omniorderx-ui/src/app/layout/main-layout.component.ts).

---

## 7. Angular Fundamentals Cheat Sheet

### 7.1 Data Binding (4 types)
| Type | Syntax | Direction |
|---|---|---|
| Interpolation | `{{ value }}` | TS → template |
| Property binding | `[disabled]="isLoading"` | TS → template |
| Event binding | `(click)="onSave()"` | Template → TS |
| Two-way binding | `[(ngModel)]="email"` | Both (requires `FormsModule`) |

### 7.2 Structural Directives
| Old syntax | New control flow (Angular 17) |
|---|---|
| `*ngIf="x"` | `@if (x) { ... }` |
| `*ngFor="let i of items"` | `@for (i of items; track i.id) { ... }` |
| `[ngSwitch]` | `@switch (x) { @case ('a') {...} }` |

Our project uses the **new `@if` / `@for` syntax** (e.g. `root.component.html`, `order-create.component.html`).

### 7.3 Component Lifecycle Hooks
| Hook | When | Use it for |
|---|---|---|
| `ngOnInit` | After constructor, once | Fetch initial data |
| `ngOnChanges` | When `@Input` changes | React to input updates |
| `ngAfterViewInit` | After view & children initialized | DOM measurements, viewChildren |
| `ngOnDestroy` | Before destruction | Unsubscribe observables |

### 7.4 Parent ↔ Child Communication
- **Parent → Child:** `@Input() title: string;`
- **Child → Parent:** `@Output() saved = new EventEmitter<Order>();` then `this.saved.emit(order);`
- **Sibling/Cross-tree:** shared service with a signal or `BehaviorSubject`.

### 7.5 Dependency Injection
```ts
@Injectable({ providedIn: 'root' }) // app-wide singleton
export class OrderService { ... }
```
Inject with the new `inject()` function (preferred over constructor injection in Angular 17):
```ts
private http = inject(HttpClient);
private router = inject(Router);
```

### 7.6 Pipes
- Built-in: `date`, `currency`, `number`, `percent`, `uppercase`, `lowercase`, `json`, `slice`, `async`.
- Used in our project: `{{ price | number:'1.2-2' }}`, `{{ orderDate | date:'mediumDate' }}`.
- `async` pipe auto-subscribes & unsubscribes from an Observable — `{{ orders$ | async }}`.

---

## 8. TypeScript Quick Reference

### Types you'll see in the project
```ts
// Interface — used for our models
export interface OrderHeader {
  orderId?: number;            // optional
  customerId: number;
  channel: string;
  fulfillmentType: string;
  orderLines?: OrderLine[];
  addresses?: Address[];
}

// Type alias with union
type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' | 'warning' };

// Generics — Observable<T>, signal<T>, computed<T>
loading = signal<boolean>(false);
orders  = signal<OrderHeader[]>([]);

// Optional chaining + nullish coalescing
const msg = err.error?.message ?? 'Unknown error';
```

### Public/private/readonly
```ts
class TokenService {
  private _token = signal<string | null>(null);  // private = inside class only
  readonly token = this._token.asReadonly();      // can't be reassigned
}
```

---

## 9. RxJS & Signals

### When to use which
- **Signals** → local component state (loading flags, form data, derived values).
- **RxJS Observables** → async streams: HTTP responses, `valueChanges` from form controls, `paramMap` from `ActivatedRoute`.

### Operators you'll see in the project
| Operator | What it does |
|---|---|
| `tap(fn)` | Side-effect (logging, storing token) without changing the stream |
| `map(fn)` | Transform each emitted value |
| `catchError(fn)` | Handle errors, return fallback observable |
| `switchMap(fn)` | Cancel previous, switch to new inner observable (great for search) |
| `finalize(fn)` | Run cleanup whether stream completes or errors (used in `loadingInterceptor`) |
| `takeUntilDestroyed(ref)` | Auto-unsubscribe when component is destroyed (Angular 16+) |

### Subscribe pattern in this project
```ts
this.svc.create(order).subscribe({
  next:  o   => this.createdOrderId.set(o.orderId),
  error: ()  => this.saving.set(false)
});
```

### Memory leak prevention
Always either:
1. Use `async` pipe in the template (auto-unsubscribes), OR
2. Use `takeUntilDestroyed(this.destroyRef)` in `.pipe(...)`, OR
3. Manually unsubscribe in `ngOnDestroy`.

Example from `order-list.component.ts`:
```ts
this.statusFilter.valueChanges
  .pipe(takeUntilDestroyed(this.destroyRef))
  .subscribe(() => { this.filterTrigger.update(n => n + 1); this.page.set(1); });
```

---

## 10. Node.js Basics

You probably won't get deep Node.js questions for an Angular role, but interviewers love to ask the basics.

| Concept | One-liner |
|---|---|
| **Event loop** | Single-threaded loop that processes callbacks; lets Node handle thousands of concurrent connections without threads. |
| **Non-blocking I/O** | I/O ops (file, network, DB) don't block the main thread; results come back via callbacks/Promises. |
| **`npm`** | Node's package manager. `package.json` lists dependencies; `npm install` reads it. |
| **CommonJS vs ES Modules** | `require()` / `module.exports` (Node default) vs `import` / `export` (modern, used in Angular). |
| **`package.json` scripts** | Our project: `npm start` → `ng serve --proxy-config proxy.conf.json`, `npm run build` → `ng build`. |
| **`node_modules`** | Where installed packages live. Never commit it. |

### Why Node matters for Angular
- Angular CLI runs on Node.
- `ng serve` is a Node.js dev server (under the hood: webpack / esbuild).
- `npm` installs Angular packages (`@angular/core`, `rxjs`, `zone.js`).

---

## 11. Likely Interview Questions

### Project-specific
1. **"Walk me through the project."** → Use the pitch in §1, then describe the architecture diagram in §3, then the request flow in §5.
2. **"How does authentication work?"** → User submits login form in `AuthPageComponent` → `AuthService.login()` POSTs to `/auth/login` → backend returns JWT → `tap()` stores it in `localStorage` as `omni_token` → `jwtInterceptor` adds `Authorization: Bearer <token>` to every subsequent request → `authGuard` checks the token exists before activating protected routes → on 401, `errorInterceptor` clears the token and redirects to `/auth`.
3. **"How is the sidebar role-based?"** → `MainLayoutComponent` decodes the JWT payload, reads the `role` claim, and returns a different `navGroups` array per role (OWNER, CSAADMIN, ADMIN, default).
4. **"Why standalone components?"** → No NgModule boilerplate, smaller bundles, simpler tree, Angular team's recommended direction since v17.
5. **"Why signals instead of just observables?"** → Signals are synchronous, fine-grained reactive primitives — perfect for local component state and computed values. Observables are still used for async streams (HTTP, form `valueChanges`). They complement each other.
6. **"Why lazy loading?"** → Initial bundle stays small; users only download the code for features they actually navigate to. Huge win for first-paint time on apps with many modules.
7. **"How do you handle errors?"** → Centralized in `errorInterceptor`: 401 → log out, 403 → access denied toast, 0 → network error toast, anything else → server message in a toast.

### Angular-general
8. **"Difference between template-driven and reactive forms?"** → Template-driven uses `ngModel` directives in the HTML (simple, declarative); reactive forms define the model in TS code (explicit, testable, scalable). We use reactive forms throughout the project.
9. **"What's an interceptor?"** → A function that sits between the app and the HTTP backend. It can inspect or modify outgoing requests (add headers) and incoming responses (catch errors). Registered globally via `withInterceptors([...])`.
10. **"What's the difference between `Subject` and `BehaviorSubject`?"** → `Subject` has no initial value, only emits future values to subscribers. `BehaviorSubject` holds a current value and immediately emits it to new subscribers.
11. **"What's change detection?"** → Angular's process for keeping the view in sync with component state. Default strategy runs on every async event. `OnPush` only runs when inputs change or events fire — faster.
12. **"What's `ngOnInit` vs constructor?"** → Constructor runs at instantiation, used for DI. `ngOnInit` runs once after Angular sets up `@Input`s — that's where you fetch initial data.
13. **"How do you prevent memory leaks?"** → Unsubscribe from Observables in `ngOnDestroy`, use `takeUntilDestroyed()`, or use the `async` pipe which auto-unsubscribes.
14. **"What's a guard?"** → A function (or class) that decides whether a route can be activated/deactivated/loaded. We use `authGuard` to protect routes from unauthenticated users.

### TypeScript
15. **"What's the difference between `interface` and `type`?"** → Both describe shapes. Interfaces can be extended and merged; type aliases support unions and intersections. Use interfaces for object shapes, type aliases for unions.
16. **"`any` vs `unknown`?"** → `any` opts out of type checking (dangerous). `unknown` is safer — you must narrow the type before using it.
17. **"What are generics?"** → Type variables, e.g. `Observable<T>`, `signal<T>`, `Array<T>` — let you write code that works with multiple types while preserving type safety.

---

## 12. 30-Second Answers

Memorize these — they're the rapid-fire ones.

> **What is Angular?** A TypeScript-based front-end framework by Google for building single-page applications. Component-based, opinionated, comes with routing, forms, HTTP, DI, and CLI tooling out of the box.

> **What is a component?** A self-contained UI building block — TypeScript class + HTML template + CSS — that controls a piece of the screen.

> **What is a service?** A class (usually `@Injectable({ providedIn: 'root' })`) that holds shared logic or state. Injected into components via DI.

> **What is dependency injection?** A pattern where classes receive dependencies from an external injector instead of creating them. Angular's DI system makes services available wherever you `inject()` or constructor-inject them.

> **What is RxJS?** A library for reactive programming using Observables — async data streams you can transform with operators (`map`, `filter`, `switchMap`, etc.) and subscribe to.

> **What is JWT?** JSON Web Token — a compact, self-contained, signed token for stateless authentication. Three parts (header.payload.signature) separated by dots. The payload carries claims like `sub` (username) and `role`.

> **What is CORS?** Cross-Origin Resource Sharing. Browsers block requests from one origin (e.g. `localhost:4200`) to another (`localhost:8081`) unless the server sends the right `Access-Control-Allow-Origin` headers. We avoid this in dev by using Angular's `proxy.conf.json`.

> **What is `localStorage`?** A browser key-value store that persists data across sessions (survives page reload). We store the JWT there as `omni_token`.

---

## Final Checklist Before the Interview

- [ ] Can I draw the architecture diagram from memory?
- [ ] Can I walk through the login → JWT → guarded route flow?
- [ ] Can I name the three interceptors and what each does?
- [ ] Can I explain the role-based sidebar?
- [ ] Do I know the difference between signals and observables?
- [ ] Can I explain lazy loading and why we use it?
- [ ] Can I describe the order create flow end-to-end?
- [ ] Do I have a one-line answer ready for "What is Angular?"

**You've built this. You know it.** Good luck tomorrow.
