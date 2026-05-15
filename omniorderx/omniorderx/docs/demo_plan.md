# OmniOrderX - Demonstration & Implementation Plan

This document outlines the step-by-step procedure to showcase the OmniOrderX Order Management System in action. Follow this sequence when presenting the project to stakeholders, reviewers, or team members to effectively demonstrate how the backend logic, API layer, and database schema integrate perfectly.

---

## Stage 1: Infrastructure & Startup Proof

### 1.1 Server Initialization
**Goal:** Prove the Spring Boot Java backend compiles and runs cleanly.
- Open your IDE or terminal.
- Execute the run command: \`mvn spring-boot:run\`
- **Key Talking Point:** Show the console logs. Highlight the lines saying \`Tomcat started on port(s): 8081\` and \`Started OmniorderxApplication\`. This proves the application is actively listening for incoming HTTP requests.

### 1.2 Entity relationship & Database Auto-DDL
**Goal:** Show the power of Hibernate JPA.
- Open **MySQL Workbench**.
- Connect using your root credentials (\`root\` / \`darshu@sql567t\`).
- Run the query: \`USE omni; SHOW TABLES;\`
- **Key Talking Point:** Point out the 20+ tables generated automatically (e.g., \`customer\`, \`inventory\`, \`order_header\`, \`order_line\`). Emphasize that the object-relational mapping (ORM) converted your Java classes directly into scalable SQL tables without writing manual \`CREATE TABLE\` scripts.

---

## Stage 2: Data Ingestion (Using Postman)

### 2.1 Customer Registration
**Goal:** Show module creation.
- **Method:** POST
- **URL:** \`http://localhost:8081/api/v1/customers\`
- **Payload:**
  ```json
  {
    "email": "john.doe@example.com",
    "phone": "+91-9876543210",
    "role": "Customer"
  }
  ```
- **Action:** Click Send. Show the returned JSON with the auto-generated database `userId`.

### 2.2 Inventory Stocking
**Goal:** Prepare for fulfilling orders.
- **Method:** POST
- **URL:** \`http://localhost:8081/api/v1/inventory\`
- **Payload:**
  ```json
  {
    "sku": "SKU-1001",
    "locationId": 501,
    "availableQty": 100
  }
  ```

### 2.3 Order Capture (The Master Payload)
**Goal:** Demonstrate complex, nested JSON parsing and relational saving.
- **Method:** POST
- **URL:** \`http://localhost:8081/api/v1/orders/capture\`
- **Payload:**
  ```json
  {
    "customerId": 1,
    "channel": "Web",
    "totalAmount": 1500.00,
    "paymentStatus": "Paid",
    "fulfillmentType": "Ship",
    "orderLines": [
      {
        "sku": "SKU-1001",
        "quantity": 2,
        "unitPrice": 750.00
      }
    ],
    "addresses": [
      {
        "type": "Shipping",
        "addressJson": "{\"street\":\"123 Tech Park\",\"city\":\"Bangalore\",\"zip\":\"560001\"}"
      }
    ]
  }
  ```
- **Key Talking Point:** Show that passing one large JSON object automatically populates 3 different tables (\`order_header\`, \`order_line\`, and \`address\`). Point out that your business logic automatically calculated the line amount ($750 x 2 = $1500).

---

## Stage 3: Data Fetching & Verification

### 3.1 Fetch via API
**Goal:** Prove the data is retrievable by front-end clients (React/Angular).
- **Method:** GET
- **URL:** \`http://localhost:8081/api/v1/orders\`
- **Key Talking Point:** Review the GET response. The API queries MySQL and seamlessly stitches the Order Header, its Order Lines, and its Addresses back into a single structured JSON body for the frontend to consume.

### 3.2 Fetch via Database (The Absolute Proof)
**Goal:** Prove the data is durably stored in persistence.
- Return to **MySQL Workbench**.
- Run: \`SELECT * FROM order_header;\`
- Run: \`SELECT * FROM order_line;\`
- **Key Talking Point:** Prove that the IDs requested in Postman now safely exist as rows in your relational tables.

---

## Architecture Talking Points (For the Reviewer)
When finishing the presentation, mention these structural advantages:
- **MVC Architecture:** Separation of Models, Views (JSON), Controllers, Services, and Repositories.
- **Microservice Ready:** By breaking down Inventory, Fulfillment, Customers, and Orders, the domains are decoupled and can handle high concurrency (like the 50,000 user benchmark).
- **Extensible:** The design natively supports reverse logistics (cancellations/returns) and robust analytics.
