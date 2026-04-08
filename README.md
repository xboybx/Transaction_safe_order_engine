# Transaction-safe Order Engine

This project is a PoC ecommerce backend and frontend built with Next.js and MongoDB. It demonstrates a safe order checkout flow with atomic inventory updates, payment simulation, order states, idempotency, and concurrency handling.

## Architecture Overview

### Key components
- `app/api/orders/route.js` - order API route
  - `POST /api/orders` creates a new order
  - `GET /api/orders` returns all orders
- `services/orderService.js` - core order processing logic
  - `createOrder()` handles stock validation, order creation, payment simulation, and transaction handling
  - `getAllOrders()` lists all orders
  - `getOrderById()` retrieves one order
- `models/Product.js` - product catalog model with `stock`
- `models/Order.js` - order model with items, status, total, and idempotency key
- `models/Idempotency.js` - duplicate request guard
- `app/cart/page.tsx` - checkout UI that sends order payload and idempotency header
- `app/orders/page.tsx` - admin-style order list page
- `components/Navbar.tsx` - adds Orders link to navigation

## Order Mechanism

### What is sent from the frontend
- The cart page sends a `POST` request to `/api/orders`
- Request body example:
  ```json
  {
    "orderItems": [
      { "productId": "abc123", "quantity": 2 },
      { "productId": "xyz789", "quantity": 1 }
    ]
  }
  ```
- Request header:
  - `Idempotency-Key: <unique-key>`

### Backend flow
1. `app/api/orders/route.js` receives the request
2. It validates the payload and the `Idempotency-Key`
3. It passes `orderItems` and `idempotencyKey` to `createOrder()`
4. `createOrder()` uses MongoDB transactions to:
   - validate stock for each item
   - calculate total amount
   - create an order document with `PROCESSING` status
   - decrement each product stock
   - simulate payment
5. If payment passes, the order status becomes `SUCCESS`
6. If any error occurs, the transaction aborts and the inventory rollback is automatic

## Order service architecture

The order service is the central backend module for checkout behavior. It sits between the API routes and the database models, and it is responsible for:

- validating the incoming order payload
- enforcing idempotency and retry safety
- performing transactional inventory updates
- creating the order document
- simulating payment and finalizing the order state

### `createOrder()` workflow

1. Connect to MongoDB and ensure the database is available.
2. Read or create an `Idempotency` record for the request key.
3. If the key is already `completed`, return the stored response.
4. If the key is `processing`, return a retry-later response.
5. Inside `session.withTransaction(...)`:
   - load each `Product` by ID and validate stock availability
   - compute `totalAmount`
   - create a new `Order` with status `PROCESSING`
   - decrement product stock inside the transaction
   - call `simulatePayment()`
6. If payment succeeds, update the order status to `SUCCESS`.
7. If any error occurs, abort the transaction and let MongoDB rollback the stock and order insert.
8. Persist the final response in the `Idempotency` record and return it.

### Payment simulation

Payment is not a real gateway; the app uses a mock function in `services/orderService.js`.

- It waits briefly to mimic network delay.
- It always resolves the promise instead of rejecting.
- It resolves with `{ success: true }` most of the time.
- It can also resolve with `{ success: false }` to simulate payment failure.

When payment simulation returns failure:
- the code throws an error inside the transaction
- the transaction is aborted
- inventory and the pending order are rolled back
- the order is not confirmed

### Backend route reference

| Route | Method | Headers | Body | Purpose |
|---|---|---|---|---|
| `/api/products` | GET | none | none | List products with pagination (`page`, `limit`). |
| `/api/products/<productId>` | GET | none | none | Get one product by ID. |
| `/api/orders` | GET | none | none | List all orders. |
| `/api/orders` | POST | `Content-Type: application/json`, `Idempotency-Key` | `{ orderItems: [...] }` | Create a new order with atomic stock update. |
| `/api/orders/<orderId>` | GET | none | none | Get a single order by ID. |

### How the `POST /api/orders` headers work

Only `POST /api/orders` requires headers:
- `Content-Type: application/json`
- `Idempotency-Key: <unique-key>`

Other routes do not require `Idempotency-Key`.

### How payment is simulated

The backend does not call a real payment provider. Instead, `simulatePayment()`:
- returns a resolved promise after a short delay
- returns `success: true` in most cases
- returns `success: false` occasionally to demonstrate failure and rollback

This means the payment behavior is deterministic enough for testing, but still allows failure paths to be exercised.

## ACID Properties and Transaction Handling

### Transaction handling approach
- Implemented at the database level using MongoDB transactions
- `services/orderService.js` uses `mongoose.startSession()` and `session.withTransaction(...)`
- All order writes and inventory updates occur inside the same transaction

### Why DB-level transactions?
- They guarantee atomicity: either all updates succeed, or none do
- They keep inventory deduction and order creation consistent
- They reduce the risk of partial success when payment fails or stock validation fails

## Inventory locking strategy

### Optimistic-style with transaction isolation
- The system reads product stock
- It updates stock inside the same MongoDB transaction
- No explicit pessimistic lock is used
- MongoDB transaction isolation ensures concurrent updates are serialized safely

This is effectively an optimistic approach because the transaction checks and updates stock without acquiring explicit locks, but it still prevents conflicting commits.

## Failure and rollback mechanism

### Order states
- `INIT` - default state
- `PROCESSING` - while the transaction is running
- `SUCCESS` - payment succeeded and order committed
- `FAILED` / `ROLLED_BACK` - payment or validation failed

### What happens on failure
- If any item is out of stock, the service throws an error
- If payment simulation fails, the service throws an error
- The MongoDB transaction aborts
- Inventory changes and order creation are rolled back
- The idempotency record is still marked `completed` with the error response

## Idempotency implementation

### Why it exists
- Prevent duplicate order creation
- Prevent double stock deduction for retries
- Support safe retry behavior from clients

### How it works
- The frontend provides an `Idempotency-Key` header
- Backend stores the key in `models/Idempotency.js`
- On first request:
  - create record with `stage: processing`
  - process the order
- On success or failure:
  - update record to `stage: completed`
  - store response status and body
- If the same key is reused:
  - if completed, return the saved response
  - if still processing, return a retry-later response

## Advanced behavior

### Partial failures
- If one item in the order cannot be supplied, the entire order fails
- The transaction rollback ensures no partial inventory changes remain

### Duplicate execution prevention
- Same `Idempotency-Key` will not create multiple orders
- It returns the original result instead of creating another order

### Retry safety
- The system avoids duplicate deductions by checking the idempotency store first
- Replaying the same request key is safe

### Concurrency handling
- Multiple users can attempt to buy the same last item
- MongoDB transaction isolation avoids double-commit of the same stock
- If stock is exhausted during processing, one transaction succeeds and others fail

## Backend API testing

### Test each backend route

#### 1. List products
- Method: `GET`
- URL: `http://localhost:3000/api/products?page=1&limit=10`
- No body required
- Expected response: JSON containing `products`, `currentPage`, `totalPages`, and `totalProducts`

#### 2. Get a single product
- Method: `GET`
- URL: `http://localhost:3000/api/products/<productId>`
- Example product IDs:
  - `69d61fcd21c6613a8dc998c6`
  - `69d61fcd21c6613a8dc998c7`
  - `69d61fcd21c6613a8dc998c8`
- Expected response: product details JSON

#### 3. List all orders
- Method: `GET`
- URL: `http://localhost:3000/api/orders`
- No body required
- Expected response: `{ orders: [...] }`

#### 4. Get a single order by ID
- Method: `GET`
- URL: `http://localhost:3000/api/orders/<orderId>`
- Example order IDs:
  - `69d62763c548c8cb9f59b542`
  - `69d622d9c548c8cb9f59b536`
  - `69d6268dc548c8cb9f59b53a`
- Expected response: single order JSON with status, items, totals, and timestamps

#### 5. Create a new order
- Method: `POST`
- URL: `http://localhost:3000/api/orders`
- Required headers:
  - `Content-Type: application/json`
  - `Idempotency-Key: test-order-123`
- Body example:
  ```json
  {
    "orderItems": [
      { "productId": "69d61fcd21c6613a8dc998c6", "quantity": 1 },
      { "productId": "69d61fcd21c6613a8dc998c7", "quantity": 1 },
      { "productId": "69d61fcd21c6613a8dc998c8", "quantity": 1 }
    ]
  }
  ```
- Expected response: JSON with `orderId`, `status`, and `totalAmount`

### Testing notes for Postman
- Create a Postman collection with separate requests for each route.
- For `POST /api/orders`, always send `Content-Type: application/json` and `Idempotency-Key`.
- For other routes, no `Idempotency-Key` is needed.
- Use the example product and order IDs above to exercise URL routes.

### Idempotency testing
- Send the same `POST /api/orders` request again with the same `Idempotency-Key`
- Expected behavior: backend returns the same response without creating a second order
- This proves retry safety and duplicate prevention

### Out-of-stock failure testing
- Use a `productId` and a `quantity` greater than the available stock
- Expected behavior: the order fails, the response contains an error, and no inventory is deducted

### Payment failure testing
- Because payment is simulated, repeated requests can surface failure paths.
- The backend uses `simulatePayment()` to occasionally resolve with `success: false`.
- Expected behavior on simulated payment failure: the transaction aborts, inventory is rolled back, and the order is not confirmed

### Concurrency testing
- Open two Postman requests with different `Idempotency-Key` values but the same product ID and low stock
- Send both simultaneously or very close together
- Expected behavior: one order may succeed and the other may fail if stock runs out, demonstrating safe concurrent processing

## Important files to reference
- `app/api/orders/route.js`
- `services/orderService.js`
- `models/Order.js`
- `models/Product.js`
- `models/Idempotency.js`
- `app/cart/page.tsx`
- `app/orders/page.tsx`


