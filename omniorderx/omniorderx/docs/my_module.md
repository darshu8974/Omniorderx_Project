# My Modules — Cancellation, Return / Refund, CSA Ticket

Interview-ready explanation of the modules I built in **OmniOrderX**. Use this as a script when someone asks *"Which modules did you work on? Walk me through them."*

---

## 1. Opening Line (say this first)

> In OmniOrderX, I primarily worked on the **post-purchase modules** — the parts of the system that handle what happens *after* an order is placed and customers want to change, return, or complain about it. Specifically, I built four sub-modules end-to-end:
>
> 1. **Cancellation** — cancelling an order or a single line item before fulfillment
> 2. **Return Request** — customer requesting to send an item back
> 3. **Refund** — issuing the money back once a return is approved
> 4. **CSA Ticket** — customer service agent tickets for any issue raised by a customer
>
> These four modules together cover the **entire post-order customer-service workflow**. I built both the **Spring Boot REST APIs** on the backend and the **Angular feature pages** on the frontend.

---

## 2. Why These Modules Matter (the business angle)

In any e-commerce system, the *forward* flow (order → ship → deliver) is only half the story. The *reverse* flow — cancellations, returns, refunds, complaints — is where customer satisfaction really lives. My modules form the **reverse logistics + customer service** backbone of OmniOrderX:

```
   ┌─────────────────────────────────────────────────┐
   │  Customer places an order  ─►  Order goes out   │
   └─────────────────────────────────────────────────┘
                       │
   ┌───────────────────┴────────────────────┐
   │                                        │
   ▼                                        ▼
  Cancel  ─►  Refund          Receive  ─►  Return  ─►  Refund
   (before fulfillment)              (after fulfillment)

                  Any issue along the way ─►  CSA Ticket
```

---

## 3. Cancellation Module

### What it does
Lets the customer (or admin) cancel an entire order or just one line item **before it ships**. Records the reason, date, and a status.

### Data fields
| Field | Type | Notes |
|---|---|---|
| `cancellationId` | Long | auto-generated PK |
| `orderId` | Long | which order is being cancelled |
| `lineId` | Long | optional — null = whole-order cancellation; set = single-line cancellation |
| `reason` | String | e.g., "Customer Request", "Out of Stock", "Payment Failed" |
| `cancelDate` | LocalDate | auto-set to `now()` if not provided |
| `status` | String | `Requested`, `Approved`, `Rejected` — defaults to `Approved` |

### Backend flow (Controller → Service → Repository)

**1. Controller** — `CancellationController.java`
- Base URL: `/api/v1/cancellations`
- Endpoints:
  - `POST /` — create a cancellation
  - `GET /` — list all
  - `GET /{id}` — one cancellation
  - `GET /order/{orderId}` — all cancellations for a given order
  - `PUT /{id}` — update status / reason
  - `DELETE /{id}` — remove

**2. Service** — `CancellationService.java`
- `create()` — if `cancelDate` is null, defaults to today; if `status` is null, defaults to `Approved`; saves.
- `update()` — finds by id (throws `RuntimeException` if not found), updates fields, saves.
- Standard CRUD methods for the rest.

**3. Repository** — `CancellationRepository.java`
- Extends `JpaRepository<Cancellation, Long>` — gets `save`, `findAll`, `findById`, `delete` for free.
- Adds one custom query: `findByOrderId(Long orderId)` — Spring Data JPA auto-implements this from the method name.

### Frontend
- `/cancellations` — list page
- `/cancellations/new` — create form (orderId, lineId, reason, status)
- `/cancellations/:id` — detail view
- Uses Reactive Forms, signal-based state, `CancellationService` (Angular) calls the REST endpoints via `HttpClient`.

---

## 4. Return Request Module

### What it does
After delivery, the customer raises a **return request** — "I want to send this item back." It's just a record of the *request*; the actual refund happens later.

### Data fields
| Field | Type | Notes |
|---|---|---|
| `returnId` | Long | auto PK |
| `orderId` | Long | the order in question |
| `lineId` | Long | the specific item being returned |
| `reason` | String | e.g., "Damaged", "Wrong Item", "Not as Described", "Changed Mind" |
| `requestedDate` | LocalDateTime | auto-set to `now()` |
| `status` | String | `Pending`, `Approved`, `Rejected`, `Completed` — defaults to `Pending` |

### Backend flow

**1. Controller** — `ReturnRequestController.java`
- Base URL: `/api/v1/returns`
- Endpoints:
  - `POST /initiate` — start a return *(note the meaningful path "/initiate" — better than plain `/`)*
  - `GET /`, `GET /{id}`, `GET /order/{orderId}`
  - `PUT /{id}` (update status — Approved / Rejected), `DELETE /{id}`

**2. Service** — `ReturnRequestService.java`
- `create()` — defaults `requestedDate = now`, `status = Pending`. The status is **Pending** by default because the admin needs to approve it before a refund is issued.
- Standard CRUD + `getByOrderId`.

**3. Repository**
- Extends `JpaRepository<ReturnRequest, Long>` + `findByOrderId(Long)`.

### Typical lifecycle
```
Customer creates return  →  status = "Pending"
       │
       ▼
Admin reviews          →  PUT /{id}  → status = "Approved" / "Rejected"
       │
       ▼
If Approved → Refund module kicks in
       │
       ▼
Once money is returned →  status = "Completed"
```

---

## 5. Refund Module

### What it does
Tied to a Return Request. Once a return is **Approved**, a refund record is created with the amount, mode, and status.

### Data fields
| Field | Type | Notes |
|---|---|---|
| `refundId` | Long | auto PK |
| `returnId` | Long | FK pointing to a `ReturnRequest` |
| `refundAmount` | Double | how much to give back |
| `refundDate` | LocalDateTime | auto-set to now |
| `status` | String | `Initiated`, `Processed`, `Failed` — defaults to `Initiated` |

### Backend flow

**1. Controller** — `RefundRefController.java`
- Base URL: `/api/v1/refunds`
- Endpoints:
  - `POST /` — create refund
  - `GET /`, `GET /{id}`, `GET /return/{returnId}` ← lookup by parent return
  - `PUT /{id}`, `DELETE /{id}`

**2. Service** — `RefundRefService.java`
- `create()` — defaults `refundDate = now`, `status = Initiated`.
- `update()` — typically called to flip status from `Initiated` → `Processed` once the payment gateway confirms.

**3. Repository**
- Extends `JpaRepository<RefundRef, Long>` + `findByReturnId(Long)`.

### Why the model is called `RefundRef` (not `Refund`)
It stores a **reference** to a refund — the actual money movement happens in an external payment gateway. Our table just keeps a record of *what was promised*, *when*, and *whether the gateway confirmed it*. This is the same pattern as `PaymentRef`.

---

## 6. CSA Ticket Module (Customer Service Agent)

### What it does
A help-desk ticket that customer service agents create when a customer calls in with an issue — delivery delay, wrong item, refund query, etc. Decouples support cases from the order data itself.

### Data fields
| Field | Type | Notes |
|---|---|---|
| `ticketId` | Long | auto PK |
| `orderId` | Long | which order the complaint is about |
| `issueType` | String | `Missing Item`, `Damaged`, `Wrong Item`, `Late Delivery`, `Refund Issue`, `Other` |
| `notes` | String | free-text from the agent |
| `createdDate` | LocalDateTime | auto-set to now |
| `status` | String | `Open`, `InProgress`, `Closed` — defaults to `Open` |

### Backend flow

**1. Controller** — `CSATicketController.java`
- Base URL: `/api/v1/csa/tickets`
- Endpoints:
  - `POST /`, `GET /`, `GET /{id}`, `GET /order/{orderId}`, `PUT /{id}`, `DELETE /{id}`

**2. Service** — `CSATicketService.java`
- `create()` — defaults `createdDate = now`, `status = Open`.
- Typical state machine: `Open → InProgress → Closed`.

**3. Repository**
- Extends `JpaRepository<CSATicket, Long>` + `findByOrderId(Long)`.

### Frontend touches I added
- **Ticket Info page** — restructured the **Notes** section into a clean white box (matching the rest of the app) instead of cramped inline text.
- Status-change buttons (`Set Open` / `Set In Progress` / `Set Closed`) call `PUT /{id}` with the updated status.

---

## 7. End-to-End Example Flow (something you can narrate)

> *"Let me walk you through a real scenario from my modules:"*

```
1. Customer places Order #9001 on the website.
2. Item gets delivered.
3. Customer realises it's damaged.

────────── CSA Ticket created ──────────
4. They call support. Agent opens the CSA page:
      POST /api/v1/csa/tickets
      { orderId: 9001, issueType: "Damaged",
        notes: "Box was crushed", status: "Open" }

────────── Return Request initiated ──────────
5. Agent (or customer) raises a return:
      POST /api/v1/returns/initiate
      { orderId: 9001, lineId: 7001, reason: "Damaged" }
   → backend auto-sets status="Pending", requestedDate=now()

6. Admin reviews and approves the return:
      PUT /api/v1/returns/{returnId}
      { status: "Approved" }

────────── Refund issued ──────────
7. Once approved, a refund record is created:
      POST /api/v1/refunds
      { returnId: 4001, refundAmount: 749.75 }
   → backend defaults status="Initiated"

8. Payment gateway confirms → agent updates:
      PUT /api/v1/refunds/{refundId}
      { status: "Processed" }

────────── Loop closed ──────────
9. Agent closes the CSA ticket:
      PUT /api/v1/csa/tickets/{ticketId}
      { status: "Closed" }
```

In the **cancellation** case it's simpler — if the customer cancels *before* shipment:

```
1. Customer cancels:
     POST /api/v1/cancellations
     { orderId: 9001, lineId: 7001, reason: "Changed mind" }
2. Refund directly:
     POST /api/v1/refunds
     { returnId: null,   // no return needed
       refundAmount: 749.75 }
```

---

## 8. Architecture / Flow (Controller → Service → Repository)

Every one of my four modules follows the **same clean layered pattern**:

```
HTTP request (Angular form)
        │
        ▼
┌────────────────────────────────────────────┐
│ Controller  (@RestController)              │
│   - validates request                      │
│   - delegates to Service                   │
└────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────┐
│ Service  (@Service)                        │
│   - sets defaults (date, status)           │
│   - business rules                         │
│   - throws RuntimeException on not-found   │
│   - calls Repository                       │
└────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────┐
│ Repository  (extends JpaRepository)        │
│   - free CRUD: save / findAll / findById   │
│   - custom: findByOrderId / findByReturnId │
└────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────┐
│ Entity  (@Entity)                          │
│   - JPA mapping                            │
│   - Hibernate writes/reads MySQL           │
└────────────────────────────────────────────┘
        │
        ▼
        MySQL
```

The exception bubbles up through **GlobalExceptionHandler** (`@RestControllerAdvice`) which converts it to clean JSON (404 / 409 / 500). The whole call is protected by the **JwtFilter** which validates the user's JWT before the controller even runs.

---

## 9. Common Patterns I Used in All Four Modules

| Pattern | Where |
|---|---|
| **Default values in service `create()`** | Auto-set `now()` for date fields; auto-set sensible default status (`Pending` / `Open` / `Approved` / `Initiated`) |
| **`findByXxx` custom repo methods** | `findByOrderId`, `findByReturnId` — Spring Data JPA generates the implementation just from the method name |
| **`Optional<Entity>` for `getById`** | Lets the controller return `404 Not Found` cleanly via `.map(...).orElse(notFound())` |
| **`@RestController` + `@RequestMapping` base path** | Each controller mapped to `/api/v1/<resource>` |
| **`ResponseEntity<T>`** | Always wrap the response so we can control status codes |
| **Reactive Forms + signals on the frontend** | Form validation client-side; service calls return `Observable` |
| **JWT-protected** | Every endpoint requires `Authorization: Bearer <token>` — handled globally by `JwtFilter` |

---

## 10. Questions an Interviewer Might Ask (and how to answer)

**Q: Why is `lineId` optional in Cancellation but required in Return?**
> A: A customer can cancel a whole order (all lines at once) — so the cancellation has no `lineId`, just `orderId`. But returns are physical — you always return a specific item, not the whole order in one record, so `lineId` is required.

**Q: Why does Refund link to `returnId` instead of `orderId`?**
> A: Because every refund originates from an approved return. By chaining `Refund → Return → Order`, we get full traceability: every dollar refunded has a documented reason. If we linked directly to `orderId`, we'd lose the *why*.

**Q: Why is your CSA Ticket model decoupled from Returns / Cancellations?**
> A: A ticket might not result in a return or cancellation — a customer might just ask "where is my order?" or report something for information. The ticket is the **agent's record of the conversation**, independent of any business action. They reference `orderId` so we can correlate, but they live as their own entity.

**Q: How do you prevent two refunds being issued for the same return?**
> A: Currently this isn't enforced at the DB level — the validation would live in the service layer (`refundRefRepository.findByReturnId(returnId)` and throw if already present). I'd add a `UNIQUE(return_id)` constraint at the DB level in a production hardening pass.

**Q: What did you do on the frontend?**
> A: Built the Reactive-Forms-based create/edit pages and detail views for each module. Used Angular 17 features — standalone components, signals for reactive state, the new `@if` / `@for` template syntax. Most recently I cleaned up the **CSA Ticket detail page** by giving the Notes field its own white card so multi-line notes display cleanly.

**Q: How do you handle exceptions?**
> A: Centrally — via `GlobalExceptionHandler` (`@RestControllerAdvice`). When my service throws `RuntimeException("ReturnRequest not found with id: " + id)`, the handler catches it and returns a JSON error with the right HTTP status. The frontend's `errorInterceptor` then shows a toast.

---

## 11. One-Paragraph Soundbite (memorise this)

> I built the **post-purchase / customer-service modules** of OmniOrderX — Cancellation, Return Request, Refund, and CSA Ticket. Each follows a clean **Controller → Service → Repository → Entity** layered architecture using Spring Boot + JPA, with REST endpoints mapped to `/api/v1/<resource>`. The service layer sets sensible defaults like the current timestamp and a starting status (`Pending`, `Open`, `Initiated`), the repositories extend `JpaRepository` so I get CRUD for free, and Spring Data JPA auto-implements custom `findByOrderId` / `findByReturnId` queries just from the method names. The flow is: customer creates a CSA ticket or cancellation → if it's after delivery, a Return Request goes through Pending → Approved → triggers a Refund → which moves Initiated → Processed → and the CSA ticket is finally Closed. On the frontend I built the Angular 17 pages using standalone components, signals, and Reactive Forms, and everything is JWT-secured through a shared `JwtFilter`.
