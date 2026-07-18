# Thangam Mobile Application: Master Engineering Reference & Architectural Guide

This document defines the complete technical, operational, and architectural design of the **Thangam** mobile application. It serves as both a master engineering reference for the development team and a detailed explanatory guide for external stakeholders.

---

## 1. Executive Product Strategy & Use Cases

### Core App Concept
**Thangam** (meaning *Gold* in Tamil) is a hyper-local quick-commerce mobile e-commerce platform designed to serve the cultural and residential hub of Chennai, beginning with Mylapore. The platform is optimized for **instant fulfillment** (targeting 10-to-15-minute delivery cycles) and **high-velocity daily operations**.

Rather than relying on massive centralized distribution centers, Thangam operates on a network of micro-fulfillment centers (dark stores) situated in high-density urban clusters. This minimizes transit times and allows the platform to maintain a hyper-localized, seasonal catalog representing daily fresh essentials, grocery items, dairy, staples, and regional favorites (like local filter coffee, idli/dosa batter, and ghee).

```mermaid
graph TD
    A[Customer Mobile App] -->|Order Placed| B(Dark Store Hub - Mylapore)
    B -->|Proximity Auto-Assign| C[Hyper-local Delivery Fleet]
    C -->|10-15 Min Transit| D[Customer Doorstep]
```

### Primary Use Cases & End-to-End Journeys
1. **User Authentication & Instant Profile Extraction:**
   * **Verification:** Customers authenticate using their mobile phone number via a passwordless, one-time passcode (OTP) flow.
   * **Session & Profile Extraction:** Upon verifying the OTP, the client receives a JSON Web Token (JWT). The app securely persists this token locally (using secure device storage) and extracts the user's localized profile data—such as their name, contact metadata, and historical orders—dynamically on startup to restore session state.

2. **Hyper-Local, Coordinate-Based Address Pinpointing:**
   * **GPS Pinpointing:** Instead of relying on manual, error-prone text input for delivery addresses, the app queries the mobile device's native GPS coordinates.
   * **Reverse Geocoding:** The coordinates (Latitude/Longitude) are transmitted to a reverse geocoding API. The backend translates these coordinates into a structured, human-readable address layout (including sub-locality, street name, city, state, and pincode).
   * **Serviceability Check:** The system instantly cross-references the coordinates against the delivery polygons of neighboring dark stores to verify delivery range serviceability before allowing checkout.

3. **Real-Time Cart Management, Checkout, and Automated Tracking Alerts:**
   * **Dynamic Pricing:** The cart displays products with dynamic pricing adjusted in real time based on Chennai market pricing trends (e.g., Koyambedu market daily wholesale pricing indexes for oils and staples).
   * **Checkout Flow:** Users place orders via a checkout API, which calculates local taxes and delivery fees.
   * **Asynchronous Alerts:** Upon order confirmation, the transactional pipeline triggers out-of-band message events. Twilio webhooks deliver structured WhatsApp notifications containing real-time order tracking statuses and custom in-app deep links.

---

## 2. High-Performance Backend Architecture

### Language & Framework Selection
The Thangam backend is architected using **Node.js with TypeScript and Express.js** (and compatible with Python/FastAPI microservices where high-performance compute tasks are required). 

#### Why Node.js & TypeScript?
* **Non-Blocking I/O Event Loop:** Node.js executes code on a single-threaded event loop, leveraging asynchronous non-blocking system calls. For quick-commerce apps, the backend handles thousands of concurrent requests—including real-time driver coordinate polling, shopping cart modifications, and active webhook status updates. A non-blocking thread model ensures high throughput and low resource utilization compared to traditional multi-threaded, blocking architectures.
* **Type Safety & Reliability:** TypeScript introduces strict compile-time type safety. This mitigates common runtime exceptions, documents API contracts at the code level, and supports robust refactoring in complex service modules (like the spatial calculations and transactional recommendation logic).

### Architectural Request-Response Flow
The backend enforces a clean separation of concerns, routing requests through the following layers:

```
[Mobile Client] 
      │ (HTTPS Request with Authorization: Bearer <JWT>)
      ▼
[API Gateway / Reverse Proxy (Nginx)] -> Handles SSL, Rate Limiting & Routing
      │
      ▼
[Authentication Middleware] -> Validates JWT, extracts User Session details
      │
      ▼
[Controllers Layer] -> Parses payload, handles HTTP validation
      │
      ▼
[Services Layer] -> Executes core business logic (e.g. Geospatial Math, RAG, Twilio calls)
      │
      ▼
[Storage Layer] -> PostgreSQL + PostGIS (Transactional/Spatial) & Redis (Cache)
```

1. **Client Request:** The mobile app transmits an HTTP request over TLS, injecting the JWT signature inside the header: `Authorization: Bearer <JWT>`.
2. **API Gateway:** Nginx acts as a reverse proxy, handling SSL termination, CORS policies, and rate-limiting to protect backend services.
3. **Authentication Middleware:** Intercepts the request, decrypts/verifies the JWT, extracts user details (such as `user_id` and role), and appends them to the active request context.
4. **Controllers:** Extract payload variables from the request body or query string, sanitize parameters, and invoke the target service function.
5. **Services Layer:** Executes isolated domain logic (e.g., calculating spatial distance, querying past purchases for the recommendation engine, or composing prompt templates for the AI model).
6. **Storage Layer:** Communicates with the transactional databases and local caches to fetch or update records.

---

## 3. Database Management & Advanced Geospatial Indexing

### Database Choice: PostgreSQL with PostGIS
Thangam uses **PostgreSQL** coupled with the **PostGIS** spatial database extension. 
Unlike standard databases that store coordinates as floating-point text or separate decimal columns, PostGIS treats geographic locations as first-class geometric objects. PostGIS uses the **WGS 84 coordinate reference system (SRID 4326)** to store points, linestrings, and polygons, enabling native, geodetically accurate spatial queries directly in SQL.

### Geospatial database Schema (DDL)
Below is the complete, copy-pasteable SQL schema used to store saved customer locations with native spatial data types and indexing:

```sql
-- 1. Enable PostGIS Extension (requires superuser privileges in PostgreSQL)
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Define Enum for Address Type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'address_type') THEN
        CREATE TYPE address_type AS ENUM ('Home', 'Work', 'Other');
    END IF;
END$$;

-- 3. User Addresses Table with Geospatial Geography Types
CREATE TABLE IF NOT EXISTS user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(50) NOT NULL,
    address_type address_type NOT NULL DEFAULT 'Home',
    
    -- PostGIS geospatial column storing WGS84 coordinates (longitude, latitude)
    -- Geography type uses meters as units and supports accurate distance searches
    coordinates GEOGRAPHY(Point, 4326) NOT NULL,
    
    -- Backup numeric columns for standard coordinate rendering
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    
    -- Structured Address Fields
    raw_address_text TEXT NOT NULL,
    landmark VARCHAR(150),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Geospatial Spatial Indexing
-- GIST index speeds up coordinate-first radial proximity lookups and bounding box calculations
CREATE INDEX IF NOT EXISTS idx_user_addresses_coords ON user_addresses USING GIST(coordinates);

-- 5. Standard Indexing on User Foreign Keys
CREATE INDEX IF NOT EXISTS idx_user_addresses_user ON user_addresses(user_id);
```

### The GiST/Spatial Indexing Secret
Standard database indexes, such as B-Trees, are one-dimensional. They sort data sequentially, making them excellent for operations like `created_at > '2026-01-01'` or `price < 500`. However, geographic coordinates represent two-dimensional space. An address is defined by a Latitude and a Longitude. Proximity queries (e.g., *"Is this coordinate within 3 kilometers of our Mylapore dark store?"*) cannot be resolved efficiently by sorting latitudes and longitudes independently on a linear scale.

#### How GiST (Generalized Search Tree) Works:
1. **Hierarchical Bounding Boxes:** A GiST spatial index structures two-dimensional coordinates into a hierarchy of **Minimum Bounding Boxes (MBRs)**.
2. **Recursive Search:** The top level of the index represents a large bounding box enclosing all coordinate points. This box is recursively partitioned into smaller, overlapping bounding boxes, each containing a subset of the points (forming an R-Tree structure inside the GiST framework).
3. **Overlaps & Bounding Box Checks:** When the app queries if a user is within range:
   ```sql
   SELECT id FROM user_addresses 
   WHERE ST_DWithin(coordinates, ST_MakePoint(80.2677, 13.0418)::geography, 3000);
   ```
   Instead of running the complex **Haversine formula** (which calculates the distance between two points on a sphere) on millions of rows in a slow, linear scan ($O(N)$ operations), the database performs a fast spatial index traversal. 
   It instantly discards any bounding boxes that do not overlap with the search circle.
4. **Millisecond Proximity Resolution:** Only for the small number of coordinate points located inside the overlapping bounding boxes does PostGIS compute the exact mathematical distance. This reduces query resolution times from hundreds of milliseconds to under **0.5 milliseconds**, ensuring real-time checkout validation is scale-resilient.

---

## 4. API Endpoints & Contract Specifications

### 1. User Login & Authentication (`POST /api/auth/login`)
Accepts user verification credentials and issues a secure JWT along with the profile state.

* **Request URL:** `https://api.thangam.com/api/auth/login`
* **Request Method:** `POST`
* **Request Headers:**
  `Content-Type: application/json`
* **Request Payload:**
  ```json
  {
    "name": "Navin Ramanathan",
    "phone": "9876543210"
  }
  ```
* **Response Payload (Success - 200 OK):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMyIsIm5hbWUiOiJOYXZpbiBSYW1hbmF0aGFuIiwicGhvbmUiOiIrOTE5ODc2NTQzMjEwIiwiaWF0IjoxNzg2Njc4OTAwfQ.SignatureHere",
    "user": {
      "id": "123",
      "name": "Navin Ramanathan",
      "phone": "+919876543210",
      "address": "14, Luz Church Road, Mylapore, Chennai"
    }
  }
  ```

---

### 2. Reverse Geocoding Coordinates (`POST /api/address/geocoder`)
Resolves latitude and longitude inputs into a structured address object.

* **Request URL:** `https://api.thangam.com/api/address/geocoder`
* **Request Method:** `POST`
* **Request Headers:**
  `Content-Type: application/json`
* **Request Payload:**
  ```json
  {
    "latitude": 13.0418,
    "longitude": 80.2677
  }
  ```
* **Response Payload (Success - 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "latitude": 13.0418,
      "longitude": 80.2677,
      "rawAddressText": "14, Luz Church Road, Mylapore, Chennai, Tamil Nadu",
      "landmark": "Near Luz Corner",
      "city": "Chennai",
      "state": "Tamil Nadu",
      "pincode": "600004"
    }
  }
  ```

---

### 3. Add Verified Address (`POST /api/address/add`)
Saves a verified geospatial delivery location to the authenticated user's profile.

* **Request URL:** `https://api.thangam.com/api/address/add`
* **Request Method:** `POST`
* **Request Headers:**
  `Content-Type: application/json`
  `Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
* **Request Payload:**
  ```json
  {
    "addressType": "Home",
    "latitude": 13.0418,
    "longitude": 80.2677,
    "rawAddressText": "14, Luz Church Road, Mylapore, Chennai, Tamil Nadu",
    "landmark": "Near Luz Corner",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "pincode": "600004"
  }
  ```
* **Response Payload (Success - 201 Created):**
  ```json
  {
    "success": true,
    "message": "Address saved successfully.",
    "address": {
      "id": "e4a27bc5-c89b-4395-88f2-892182cba112",
      "userId": "123",
      "addressType": "Home",
      "latitude": 13.0418,
      "longitude": 80.2677,
      "rawAddressText": "14, Luz Church Road, Mylapore, Chennai, Tamil Nadu",
      "landmark": "Near Luz Corner",
      "city": "Chennai",
      "state": "Tamil Nadu",
      "pincode": "600004"
    }
  }
  ```

---

### 4. List Saved Addresses (`GET /api/address/list`)
Retrieves all delivery locations previously saved by the authenticated user.

* **Request URL:** `https://api.thangam.com/api/address/list`
* **Request Method:** `GET`
* **Request Headers:**
  `Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
* **Response Payload (Success - 200 OK):**
  ```json
  {
    "success": true,
    "addresses": [
      {
        "id": "addr-1",
        "userId": "123",
        "addressType": "Home",
        "latitude": 13.0418,
        "longitude": 80.2677,
        "rawAddressText": "14, Luz Church Road, Mylapore, Chennai, Tamil Nadu",
        "landmark": "Near Luz Corner",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "pincode": "600004"
      },
      {
        "id": "addr-2",
        "userId": "123",
        "addressType": "Work",
        "latitude": 13.0064,
        "longitude": 80.2206,
        "rawAddressText": "IIT Madras Research Park, Kanagam Road, Taramani, Chennai, Tamil Nadu",
        "landmark": "Behind Tidel Park",
        "city": "Chennai",
        "state": "Tamil Nadu",
        "pincode": "600113"
      }
    ]
  }
  ```

---

## 5. Conversational Intelligence & RAG Engine

To provide customer support and conversational shopping assistance (implemented in the **Ask AI** chatbot interface), Thangam integrates a **Retrieval-Augmented Generation (RAG)** pipeline. This architecture ensures that the virtual assistant (*Uncle AI*) recommends active catalog products and reflects real-time policies with zero hallucinations.

```
                  ┌──────────────────────┐
                  │ Product Catalog &    │
                  │ Store Policies (FAQ) │
                  └──────────┬───────────┘
                             ▼
                  [Embedding Model (OpenAI)]
                             │
                             ▼
                  [Vector Database (pgvector)]
                             │
 [User Query]                │ (Cosine Similarity Search)
      │                      ▼
      ├────────────────> [Injected Context]
      ▼                      │
 [Embedding Model] ──────────┼───────────┐
                             ▼           ▼
                      [Prompt Template] ──> [LLM (gemini-3.5-flash)] ──> [Response]
```

### The Vector Processing Pipeline
1. **Document Chunking & Embedding Generation:**
   The product catalog, pricing matrices, return guidelines, and delivery limits are parsed and segmented into semantic text fragments. Each fragment is processed through an embedding API (e.g., `text-embedding-3-small` or `text-embedding-004`), which maps the text to a dense vector space (e.g., a 1536-dimensional array of floating-point values).
2. **Indexing in Vector Storage:**
   The generated vectors are stored alongside their metadata (product ID, category, text content) in a vector database or PGVector database table. A spatial-like index (such as **HNSW - Hierarchical Navigable Small World**) is built on the vector column to support fast searches.
3. **Incoming Query Vectorization:**
   When a customer asks, *"Do you have organic cow ghee in stock near Mylapore?"*, the backend converts this string into a query vector using the same embedding model.
4. **Cosine Similarity Lookup:**
   The backend queries the vector index to identify the top $K$ database entries that represent the highest cosine similarity (closest semantic meaning) to the query vector.
   $$\text{Cosine Similarity} = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \|\mathbf{B}\|}$$
5. **Prompt Augmentation:**
   The text content from the top-scoring matches (e.g., *"Product ID: ghee-amul, Name: Amul Pure Cow Ghee, Price: ₹295, Status: In Stock"*) is extracted and appended directly to the LLM system instruction payload.
6. **In-Context Generation:**
   The LLM (specifically the high-speed `gemini-3.5-flash` model, configured with low temperature parameter to limit creativity) processes the combined payload. It returns a response matching Uncle AI's South Indian tone, strictly referencing the provided products, while filtering out unsupported brands.

---

## 6. Twilio WhatsApp Automation Pipeline

Thangam automates communication by triggering out-of-band notifications directly to the customer's WhatsApp number. This maintains high customer engagement without requiring the mobile application to remain open.

### Asynchronous Message Queue
To prevent Twilio API network latency (which can range from 100ms to 2s) from blocking client request threads during checkout, notifications are processed **asynchronously**. When an event occurs (e.g., `order_placed`), the server publishes a message to an event bus or registers it in a tracking database, letting a background worker process the Twilio API requests out-of-band.

```
[Main Application Thread]
          │ (Order Completed)
          ▼
[Database (whatsapp_messages Table)] ──> Status: 'queued'
          │
          ▼
[Background Worker] ──(Pops queue)──> [Twilio REST API] ──> [User WhatsApp]
```

### Message Triggers & Mechanics

#### 1. Order Placed Notification
* **Trigger:** Triggers immediately upon payment verification or Cash on Delivery confirmation.
* **Mechanics:** Compiles order details and appends a custom Universal Link/Deep Link directing the customer to their active order status page in the app.
* **TwiML Body Template:**
  ```text
  🛍️ *Order Confirmed!*

  Hi {{customer_name}},

  Thank you for shopping at Thangam Stores! Your order has been successfully placed.

  📦 *Order Details:*
  • *Order ID:* #{{order_id}}
  • *Total Amount:* ₹{{order_total}}
  • *Estimated Delivery:* 15 Minutes

  🚀 Our delivery partner is already packing your items.

  To track your delivery or view your order details, tap the link below:
  thangam://app/view-cart?order_id={{order_id}}
  ```

#### 2. Proximity-Based Order Delivered Trigger
* **Trigger:** Executed automatically when the courier's GPS tracker intersects a 50-meter geo-fence surrounding the customer's coordinate point.
* **Mechanics:** Validates proximity drop-off and fires the confirmation template to ensure delivery transparency.
* **TwiML Body Template:**
  ```text
  🎉 *Order Delivered!*

  Your Thangam order *#{{order_id}}* has been successfully delivered to:
  📍 {{delivery_address}}

  We hope you love your fresh essentials!

  If you have any questions or feedback, reply directly to this chat or contact our customer support team in the app.
  ```

#### 3. Deals Engine & Campaign Manager
* **Trigger:** Scheduled cron jobs run during off-peak hours (e.g., 9:00 AM) to target specific cohorts (e.g., users who frequently buy breakfast items but haven't placed an order in the last 7 days).
* **Mechanics:** Fetches localized deals and compiles a promo code with deep links pointing to the in-app Deals page.
* **TwiML Body Template:**
  ```text
  🔥 *Exclusive Deals for You!*

  Looking for the best savings? We've got you covered!

  🎁 *{{deal_title}}*
  Get flat *{{discount_percentage}}% OFF* on your next purchase!

  Use Coupon Code: *{{coupon_code}}* at checkout.

  Tap to open the app and grab the deals now:
  thangam://app/deals
  ```

---

## 7. Complex Technical Achievements

### 1. Near-Zero Geospatial Latencies
By mapping spatial coordinates to PostGIS geography types and creating **GiST indexes**, spatial radial lookup speeds were reduced from $O(N)$ comparisons using the Haversine formula to sub-millisecond index traversals. This ensures that dark store range validation takes place in real time during checkout without introducing API overhead.

### 2. Secure Local Session Persistence
We designed a secure local state hydration system. Upon authentication, the client saves the JWT signature in secure device storage. When the app is opened, it attempts to extract the token, verify it with the server, and extract the user's localized profile data. This bypasses the login screen for returning users and loads their context (e.g., saved delivery addresses, preferred payment methods) in under **100 milliseconds**.

### 3. Fault-Tolerant Webhook Consumers
Twilio status callbacks and payment confirmations run on a resilient webhook worker framework. If a status update fails due to socket timeouts or remote server drops:
* The webhook worker logs the event in `whatsapp_messages` with status `'queued'`.
* An exponential backoff retry algorithm ($2^n \times \text{delay}$) retries the delivery up to 5 times.
* Idempotency keys prevent duplicate message deliveries to customers.

---

## 8. Development Methodologies Used

* **Agile/Scrum Framework:**
  The engineering team operates in 2-week sprint cycles. We maintain a backlog of features, and each sprint delivers verified increments (e.g., implementing PostGIS indexing, adding Twilio message triggers, or optimizing the RAG pipeline).
* **Test-Driven Development (TDD):**
  We enforce TDD for critical mathematical and integration blocks. Units like coordinate distance checkers, geocoding parser mappings, and JWT signature validation modules are written against predefined test suites (using Jest or Mocha) before their corresponding functional logic is implemented.
* **CI/CD Optimization:**
  Every push to the main repository triggers an automated pipeline:
  1. **Linting & Formatting:** Checks code style consistency using ESLint.
  2. **Type Checking:** Runs TypeScript compilation checks (`tsc -b`).
  3. **Automated Testing:** Runs all TDD test suites.
  4. **Staging Deployments:** Applies automated schema migrations (Drizzle/Flyway) to a PostgreSQL sandbox before releasing Vite build outputs.
