# OmniOrderX — Input Data

## Register
- Username: `darshan`
- Password: `Pass@123`
- Role: `ADMIN`

## Login
- Username: `darshan`
- Password: `Pass@123`

## Orders
- customerId: `1001`
- channel: `WEB`
- totalAmount: `1499.50`
- paymentStatus: `Paid`
- fulfillmentType: `Ship`
- status: `Created`

### Order Line
- sku: `SKU-IPH15-128GB`
- quantity: `2`
- unitPrice: `749.75`
- lineAmount: `1499.50`
- status: `Pending`

### Address
- type: `Shipping`
- addressJson: `{"street":"123 MG Road","city":"Bangalore","state":"KA","zip":"560001","country":"IN"}`

## Customers
- email: `darshan@example.com`
- role: `CUSTOMER`
- phone: `+91-9876543210`

## Inventory
- sku: `SKU-IPH15-128GB`
- locationId: `5001`
- availableQty: `120`
- reservedQty: `15`

## Reservations
- orderId: `9001`
- lineId: `7001`
- sku: `SKU-IPH15-128GB`
- locationId: `5001`
- quantity: `2`
- status: `Reserved`

## Sourcing Rule
- priority: `1`
- strategy: `NEAREST_LOCATION`
- criteriaJson: `{"region":"South","maxDistanceKm":50}`
- status: `ACTIVE`

## Sourcing Decision
- orderId: `9001`
- lineId: `7001`
- selectedLocationId: `5001`

## Fulfillment Task
- orderId: `9001`
- lineId: `7001`
- locationId: `5001`
- taskType: `PICK`
- assignedTo: `agent.priya`
- status: `Pending`

## Fulfillment Event
- orderId: `9001`
- eventType: `PICK_DONE`
- notes: `Picked from aisle B-12`

## Shipments
- orderId: `9001`
- carrier: `BlueDart`
- trackingNumber: `BD123456789IN`
- shippedDate: `2026-05-14T10:30:00`
- deliveredDate: `2026-05-17T15:45:00`
- status: `Shipped`

## Tracking Event
- shipmentId: `1`
- eventType: `IN_TRANSIT`
- eventTime: `2026-05-15T08:00:00`
- location: `Chennai Hub`
- remarks: `Reached sorting facility`

## Payments
- orderId: `9001`
- amount: `1499.50`
- mode: `UPI`
- authCode: `AUTH-9X8Y7Z`
- status: `CAPTURED`

## Cancellations
- orderId: `9001`
- lineId: `7001`
- reason: `Customer Request`
- cancelDate: `2026-05-14`
- status: `Approved`

## Returns
- orderId: `9001`
- lineId: `7001`
- reason: `Damaged`
- status: `Requested`

## Refunds
- returnId: `4001`
- refundAmount: `749.75`
- status: `Processed`

## Notifications
- userId: `1001`
- orderId: `9001`
- message: `Your order #9001 has been shipped.`
- category: `Shipment`
- status: `Unread`

## CSA Tickets
- orderId: `9001`
- issueType: `DELIVERY_DELAY`
- notes: `Customer says package never arrived`
- status: `OPEN`

## Analytics
- scope: `MONTHLY`
- metrics: `{"totalOrders":1250,"revenue":89500.50,"avgOrderValue":71.6}`

## Business Rules
- name: `Free Shipping Above 1000`
- configJson: `{"minOrderValue":1000,"discountPercent":0,"freeShipping":true}`
- effectiveFrom: `2026-05-01T00:00:00`
- effectiveTo: `2026-12-31T23:59:59`
- status: `ACTIVE`
