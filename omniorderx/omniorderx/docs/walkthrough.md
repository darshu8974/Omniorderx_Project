# OmniOrderX - Web Application Demo Script (Frontend Walkthrough)

If your trainer or interviewer asks you to *"Demo the application"* or *"Show me how this works from a user's perspective,"* follow this exact script. 

Ensure both the **Spring Boot API** and **Angular Frontend (`ng serve`)** are running before you start!

### Step 1: The Login 
* **Action:** Open your browser and navigate to `http://localhost:4200`.
* **Talk Track:** *"When a user first accesses the system, they are securely redirected to the Authentication page because the system detects they don't have an active JWT session token."*
* **Action:** Enter a username (e.g., `admin`) and any password. Click **Sign In**.
* **Talk Track:** *"Upon clicking Sign In, the frontend sends the credentials to our backend. The backend verifies them, generates a secure JWT token, and passes it back. Our Angular app saves this token in Local Storage and uses it for all future API calls."*

### Step 2: The Command Center (Dashboard)
* **Action:** You are now on the Dashboard (`/dashboard`).
* **Talk Track:** *"Welcome to the OmniOrderX Command Center. This is the main dashboard that gives warehouse managers a real-time snapshot of the business. You can see live KPIs tracking total orders, open support tickets, pending fulfillments, and shipments in transit. Below, we have a live-updating table showing the most recent orders placed in the system."*

### Step 3: Managing Customers
* **Action:** Click **Customers** on the left sidebar.
* **Talk Track:** *"Let's simulate a new user joining our platform."*
* **Action:** Click **+ New Customer**. Fill in a fake email (e.g., `john.doe@example.com`), phone number, and assign the `Customer` role. Click Save.
* **Talk Track:** *"This immediately sends a request to our database, and the new customer is instantly populated in our Customer Grid."*

### Step 4: Adding Inventory (Sourcing)
* **Action:** Click **Inventory** on the left sidebar.
* **Talk Track:** *"Before a customer can buy something, we need it in stock."*
* **Action:** Click **+ Add Stock**. Enter a SKU (e.g., `IPHONE-15-PRO`), a location ID, and a quantity of `100`. Click Save.
* **Talk Track:** *"The system updates our master inventory records, making this product available for sale."*

### Step 5: Placing an Order (The Core Feature)
* **Action:** Click **Orders** on the left sidebar. Click **+ Create Order**.
* **Talk Track:** *"Now, let's process an order for our new customer. This form simulates what happens when a user checks out on the mobile app or website."*
* **Action:** 
   1. Enter the Customer ID of the person you just created.
   2. Set the channel to `WebStore` and fulfillment to `Ship`.
   3. Add the `IPHONE-15-PRO` SKU to the order lines with a quantity of `1` and price of `999`.
   4. Click **Submit Order**.
* **Talk Track:** *"Behind the scenes, the frontend grouped the customer info, order lines, and shipping preferences into a complex JSON object and sent it to our `/orders/capture` endpoint. The backend automatically calculated the total prices and successfully saved it."*

### Step 6: Full Circle (Dashboard & Fulfillments)
* **Action:** Click **Dashboard** on the left sidebar.
* **Talk Track:** *"If we return to the Dashboard, you will immediately see the KPI counters have ticked up, and the new $999 iPhone order is sitting at the top of our Recent Orders table."*
* **Action:** Click **Fulfillment** or **Shipments** on the left sidebar.
* **Talk Track:** *"From here, warehouse workers would look at the Fulfillment queue to pick and pack the item, eventually generating a tracking number that shows up in the Shipments tab. This completes the end-to-end lifecycle of an order inside OmniOrderX!"*
