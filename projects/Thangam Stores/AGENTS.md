# Smart Cart Recommendation Microservice Architecture

This document tracks the design, database schema, service layer logic, and RESTful API endpoints for the Smart Cart Recommendation Microservice.

## 1. System Overview
The microservice analyzes customer transactions across distinct billing cycles (consecutive months) to proactively suggest recurring essential items at the cart initialization stage starting from Month 3.

```mermaid
graph TD
    A[Cart Page Loaded / GET /api/v1/cart/suggestions] --> B[cartRoutes Router]
    B --> C[Validate user_id]
    C --> D[RecommendationService Layer]
    D --> E[Query DB: Month 1 Purchases]
    D --> F[Query DB: Month 2 Purchases]
    E & F --> G[Compute Intersection & Sum Frequencies]
    G --> H[Sort Suggestions by Score]
    H --> I[Return Recommendations JSON]
    C -- No History / Invalid ID --> J[Return Default Items / Empty List]
```

---

## 2. Database Schema Design (Agent_Database_Schema)
We use a normalized relational SQL schema to store users, product details, transaction records, and line-item purchases. This structure supports standard index-based lookups on dates and user foreign keys.

### Entity-Relationship Model (Relational SQL)
- **`users`**: Customer profiles.
- **`products`**: Product catalog.
- **`transactions`**: Order headers with user reference and timestamp.
- **`transaction_items`**: Order details containing product references, quantities, and prices.

See the complete SQL code in [schema.sql](file:///e:/Thangam%20Stores/src/services/schema.sql) for execution statements.

---

## 3. Recommendation Algorithm (Agent_Recommendation_Logic)
The core business logic parses a user's 2-month purchasing history:
- **Month 1 Range**: `[currentBillingMonth - 2 months, currentBillingMonth - 1 month)`
- **Month 2 Range**: `[currentBillingMonth - 1 month, currentBillingMonth)`
- **Logic**:
  1. Retrieves all products purchased by the user in **Month 1** and aggregates their transaction counts.
  2. Retrieves all products purchased by the user in **Month 2** and aggregates their transaction counts.
  3. Filters for products that appear in **both** months (the set intersection).
  4. Scores the products by sum of total quantity/frequency bought across both months.
  5. Sorts high-probability suggestions in descending order.
  6. Implements fallback returns for users with low history.

See implementation in [recommendationService.ts](file:///e:/Thangam%20Stores/src/services/recommendationService.ts).

---

## 4. API Definition (Agent_API_Endpoint)
The REST API endpoint runs inside an Express/Node router.

### Endpoint Description
- **Route**: `GET /api/v1/cart/suggestions`
- **Query Parameters**:
  - `user_id` (string, required): Unique identifier of the logged-in customer.
- **Response Format (Success)**:
  ```json
  {
    "success": true,
    "user_id": "123",
    "suggestions": [
      {
        "id": "sweet-dairymilk-10",
        "name": "Cadbury Dairy Milk Chocolate (₹10)",
        "score": 5
      },
      {
        "id": "masala-fortune",
        "name": "Fortune Kachi Ghani Mustard Oil 1L",
        "score": 3
      }
    ]
  }
  ```

See implementation in [cartRoutes.ts](file:///e:/Thangam%20Stores/src/routes/cartRoutes.ts).
