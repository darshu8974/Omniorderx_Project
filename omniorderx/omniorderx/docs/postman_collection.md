# OmniOrderX - Postman API Collection

Here are the endpoints and JSON payloads to test your OmniOrderX OMS in Postman.

All endpoints are hosted at: `http://localhost:8081`

---

## 1. Order Capture & Validation
**POST /api/v1/orders/capture**
Freezes cart, creates OrderHeader, OrderLines, and Addresses.

```json
{
  "customerId": 101,
  "channel": "Web",
  "totalAmount": 2500.00,
  "paymentStatus": "Pending",
  "fulfillmentType": "Ship",
  "orderLines": [
    {
      "sku": "SKU-1001",
      "quantity": 2,
      "unitPrice": 750.00
    },
    {
      "sku": "SKU-1002",
      "quantity": 1,
      "unitPrice": 1000.00
    }
  ],
  "addresses": [
    {
      "type": "Shipping",
      "addressJson": "{\"street\":\"123 Main St\",\"city\":\"Hyderabad\",\"zip\":\"500001\"}"
    }
  ]
}
```

**GET /api/v1/orders**
Fetch all orders in the system.

**GET /api/v1/orders/my-history?customerId=101**
Fetch order history for a specific customer.

---

## 2. Inventory Reservation
**POST /api/v1/reservations**
Creates a soft stock hold for an item.

```json
{
  "orderId": 1,
  "lineId": 1,
  "sku": "SKU-1001",
  "locationId": 10,
  "quantity": 2,
  "status": "Active"
}
```

---

## 3. Order Sourcing & Allocation
**POST /api/v1/sourcing/rules**
Creates a new sourcing algorithm rule.

```json
{
  "priority": 10,
  "criteriaJson": "{\"region\":\"South\",\"inventoryType\":\"Standard\"}",
  "strategy": "Nearest",
  "status": "Active"
}
```

**POST /api/v1/sourcing/decisions**
Records an allocation decision mapping an order line to a physical location.

```json
{
  "orderId": 1,
  "lineId": 1,
  "selectedLocationId": 501
}
```

---

## 4. Fulfillment Lifecycle
**POST /api/v1/fulfillment/tasks**
Creates a Pick/Pack task for a warehouse associate.

```json
{
  "orderId": 1,
  "lineId": 1,
  "locationId": 501,
  "taskType": "Pick",
  "assignedTo": "WarehouseAssociate1",
  "status": "Pending"
}
```

**PUT /api/v1/fulfillment/tasks/1**
Update the task status to InProgress or Completed.
*(Requires Full Object or Patch Logic)*
```json
{
  "orderId": 1,
  "lineId": 1,
  "locationId": 501,
  "taskType": "Pick",
  "assignedTo": "WarehouseAssociate1",
  "status": "Completed"
}
```

**POST /api/v1/fulfillment/events**
Log a picking or packing event timestamp.

```json
{
  "orderId": 1,
  "eventType": "Picked",
  "notes": "Items picked from aisle 4"
}
```

---

## 5. Shipment & Tracking
**POST /api/v1/shipments**
Generate a shipment record and carrier tracking number.

```json
{
  "orderId": 1,
  "carrier": "BlueDart",
  "trackingNumber": "BD123456789",
  "status": "Shipped"
}
```

**POST /api/v1/tracking-events/shipment/1**
Logs tracking progress from the carrier API.

```json
{
  "eventType": "InTransit",
  "location": "Mumbai Sort Facility",
  "remarks": "Package arrived at sorting center"
}
```

---

## 6. Cancellations & Returns (Reverse Logistics)
**POST /api/v1/cancellations**
Request pre-shipment cancellation.

```json
{
  "orderId": 1,
  "lineId": 1,
  "reason": "Found better price locally",
  "status": "Approved"
}
```

**POST /api/v1/returns/initiate**
Initiate a post-delivery return.

```json
{
  "orderId": 1,
  "lineId": 2,
  "reason": "Defective product",
  "status": "Pending"
}
```

---

## 7. Customer Service (CSA Workbench)
**POST /api/v1/csa/tickets**
Log a customer complaint/query ticket.

```json
{
  "orderId": 1,
  "issueType": "Where is my order?",
  "notes": "Customer called asking for delivery ETA",
  "status": "Open"
}
```

---

## 8. Payments & Refunds
**POST /api/v1/payments**
Log a payment auth reference.

```json
{
  "orderId": 1,
  "amount": 2500.00,
  "mode": "CreditCard",
  "authCode": "AUTH987654",
  "status": "Paid"
}
```

**POST /api/v1/refunds**
Log a refund reference against a return.

```json
{
  "returnId": 1,
  "refundAmount": 750.00,
  "status": "Initiated"
}
```

---

## 9. Analytics & Dashboard
**POST /api/v1/analytics**
Generate KPI metrics (usually run via batch job).

```json
{
  "scope": "Pan-India",
  "metrics": "{\"OrderCount\": 1500, \"FillRate\": \"98%\", \"CancelRate\": \"1.5%\"}"
}
```

**GET /api/v1/analytics/kpis**
Fetch all KPI reports for front-end dashboards.

---

## 10. Notifications
**POST /api/v1/notifications**
Send an in-app alert or push notification record.

```json
{
  "userId": 101,
  "orderId": 1,
  "message": "Your order has been shipped!",
  "category": "Shipped",
  "status": "Unread"
}
```
