# Implementation Plan: Adding Customer and Inventory Modules

You are completely correct! While we built the `Order` module via the `order_header` and `order_line` tables, we missed the explicit `Customer` and `Inventory` tables from your original Master Prompt. We absolutely need them since this is an End-to-End OMS.

## Proposed Changes

### 1. Customer Module
Create the Customer table to track shoppers and system users.
- **[NEW]** `src/main/java/com/example/omniorderx/model/CustomerModel.java` (userId, email, role, phone)
- **[NEW]** `src/main/java/com/example/omniorderx/repository/CustomerRepository.java`
- **[NEW]** `src/main/java/com/example/omniorderx/service/CustomerService.java`
- **[NEW]** `src/main/java/com/example/omniorderx/controller/CustomerController.java`

### 2. Inventory Module
Create the Inventory table to track the real-time stock at various locations.
- **[NEW]** `src/main/java/com/example/omniorderx/model/InventoryModel.java` (inventoryId, sku, locationId, availableQty, reservedQty)
- **[NEW]** `src/main/java/com/example/omniorderx/repository/InventoryRepository.java`
- **[NEW]** `src/main/java/com/example/omniorderx/service/InventoryService.java`
- **[NEW]** `src/main/java/com/example/omniorderx/controller/InventoryController.java`

## OMS Process Flow (How it all works)

This is the life of an order travelling through the tables we just built:

1. **Order Capture (Basket Freeze):**
   - The customer clicks "Checkout".
   - An `OrderHeader` is created (Status: Created).
   - Individual items are saved to `OrderLine`.
   - The system looks at the `Inventory` table and moves stock from `availableQty` directly into `reservedQty`.
   - A `Reservation` record is created to hold this stock for a limited time (e.g., 30 mins) while payment clears.

2. **Payment & Confirmation:**
   - A `PaymentRef` record is inserted with the credit card authorization.
   - The `OrderHeader` status moves to `Confirmed`. The `Reservation` becomes permanent.

3. **Sourcing Engine (The Brains):**
   - The `SourcingRule` engine kicks in. It checks the `Inventory` table to see which Location ID (Warehouse or Retail Store) is closest to the customer's shipping address and has the SKUs.
   - It outputs a `SourcingDecision`, locking each `OrderLine` to a specific `LocationID`.

4. **Fulfillment (Pick/Pack/Ship):**
   - The system injects a `FulfillmentTask` (TaskType: Pick) into the specific Warehouse's queue.
   - A worker uses a scanner to pick the item -> logs a `FulfillmentEvent` -> changes task to `Pack` -> changes to `Ship`.
   - A `Shipment` record is created, generating a carrier tracking number (e.g., BlueDart). 

5. **Tracking & Delivery:**
   - As the courier moves the package, `TrackingEvent` records are logged.
   - Once marked "Delivered", the `OrderHeader` and `OrderLine` statuses are closed out.

6. **Post-Delivery / Reverse Logistics:**
   - If the customer hates it, they log a `ReturnRequest`.
   - Once the warehouse receives the item back via a reverse `Shipment`, the system unlocks the `RefundRef` to give the money back.
   - The `Inventory` table `availableQty` is incremented back up.
