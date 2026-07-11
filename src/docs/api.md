# Campus Marketplace API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. Request Headers

For all protected routes, include the JWT Access Token in the Authorization header:
```http
Authorization: Bearer <JWT_ACCESS_TOKEN>
```

For multipart requests (e.g. creating/updating products or sending messages with attachments), set `Content-Type` to `multipart/form-data`. Otherwise, use `application/json`.

---

## 2. Standard Responses

### Success Response Format
```json
{
  "success": true,
  "message": "Resource fetched successfully",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 42,
    "totalPages": 5
  }
}
```

### Error Response Format (Development)
```json
{
  "success": false,
  "message": "Validation error",
  "error": {
    "statusCode": 400,
    "status": "fail",
    "isOperational": true,
    "errors": [
      {
        "field": "body.email",
        "message": "Please enter a valid email address"
      }
    ],
    "stack": "Error: ..."
  }
}
```

---

## 3. API Endpoints Reference

### 🔐 Authentication Module (`/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Register student user | No |
| **POST** | `/auth/login` | Log in and receive tokens | No |
| **POST** | `/auth/logout` | Revoke a session refresh token | No |
| **POST** | `/auth/refresh-token` | Renew access token with refresh token | No |
| **POST** | `/auth/forgot-password` | Generate reset token (sent back in body) | No |
| **POST** | `/auth/reset-password` | Reset password using generated token | No |
| **POST** | `/auth/change-password` | Change logged-in user password | Yes |

---

### 👤 User Module (`/users`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/users/me` | Fetch logged-in user profile | Yes | Any |
| **PUT** | `/users/me` | Update logged-in user profile | Yes | Any |
| **GET** | `/users/:id` | Fetch specific user profile | Yes | Any |
| **GET** | `/users` | List users (with search and paging) | Yes | Admin, Super Admin |
| **PUT** | `/users/:id` | Update specific user profile | Yes | Admin, Super Admin |
| **DELETE** | `/users/:id` | Permanent account deletion | Yes | Super Admin |
| **POST** | `/users/:id/verify` | Approve, reject or suspend student verification | Yes | Admin, Super Admin |
| **POST** | `/users/:id/ban` | Ban/deactivate user | Yes | Admin, Super Admin |

---

### 🏫 University & Department Module (`/universities`, `/departments`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/universities` | Create new university | Yes | Admin, Super Admin |
| **GET** | `/universities` | List active universities | Yes | Any |
| **GET** | `/universities/:id` | Fetch university details | Yes | Any |
| **PUT** | `/universities/:id` | Update university | Yes | Admin, Super Admin |
| **DELETE** | `/universities/:id` | Delete university | Yes | Super Admin |
| **POST** | `/departments` | Create new department | Yes | Admin, Super Admin |
| **GET** | `/departments` | List active departments | Yes | Any |
| **GET** | `/departments/:id` | Fetch department details | Yes | Any |
| **PUT** | `/departments/:id` | Update department | Yes | Admin, Super Admin |
| **DELETE** | `/departments/:id` | Delete department | Yes | Super Admin |

---

### 📁 Category Module (`/categories`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/categories` | Create category | Yes | Admin, Super Admin |
| **GET** | `/categories` | List active categories | Yes | Any |
| **GET** | `/categories/:id` | Fetch category details | Yes | Any |
| **PUT** | `/categories/:id` | Update category | Yes | Admin, Super Admin |
| **DELETE** | `/categories/:id` | Delete category | Yes | Super Admin |

---

### 📦 Product Module (`/products`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/products` | List product (multipart: `images`, form-data body) | Yes | Verified Student |
| **GET** | `/products` | List/search products (Paging, sort, filter) | Yes | Any |
| **GET** | `/products/:id` | Fetch product details & record history view | Yes | Any |
| **PUT** | `/products/:id` | Update listing details or moderate status | Yes | Seller / Admin |
| **DELETE** | `/products/:id` | Delete product listing | Yes | Seller / Admin |

#### Query Parameters for `GET /products`
- `search`: Keyword string (text index search)
- `category`: Category ObjectId
- `university`: University ObjectId
- `department`: Department ObjectId (filters listings by sellers belonging to this department)
- `campus`: Regex string matching campus name
- `productType`: `SALE` \| `RENT` \| `EXCHANGE`
- `condition`: `NEW` \| `LIKE_NEW` \| `GOOD` \| `FAIR`
- `priceMin` / `priceMax`: Numeric range
- `sortBy` / `sortOrder`: Sort key (e.g. `price`, `views`, `createdAt`) and direction (`asc` \| `desc`)
- `page` / `limit`: Pagination parameters

---

### 💖 Wishlist & Browse History (`/wishlist`, `/recently-viewed`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/wishlist` | Fetch wishlist items | Yes | Any |
| **POST** | `/wishlist` | Add product to wishlist (body: `productId`) | Yes | Verified Student |
| **DELETE** | `/wishlist/:productId` | Remove product from wishlist | Yes | Verified Student |
| **GET** | `/recently-viewed` | Fetch last 20 viewed products | Yes | Any |
| **DELETE** | `/recently-viewed` | Clear browsing history | Yes | Any |

---

### 🤝 Offer / Negotiation System (`/offers`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/offers` | Submit new offer (body: `productId`, `offerPrice`) | Yes | Verified Student |
| **GET** | `/offers` | List offers sent or received | Yes | Any |
| **GET** | `/offers/:id` | Fetch specific offer details | Yes | Any |
| **POST** | `/offers/:id/accept` | Accept offer (removes other pending offers) | Yes | Seller |
| **POST** | `/offers/:id/reject` | Reject offer | Yes | Buyer / Seller |
| **POST** | `/offers/:id/counter` | Submit counter proposal (body: `counterPrice`) | Yes | Buyer / Seller |
| **POST** | `/offers/:id/cancel` | Cancel offer | Yes | Buyer |

---

### 🛒 Transaction Modules (`/orders`, `/rentals`, `/exchange`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/orders` | Buy product (body: `productId`, optional `offerId`) | Yes | Verified Student |
| **GET** | `/orders` | View order history | Yes | Any |
| **GET** | `/orders/:id` | Fetch specific order invoice | Yes | Any |
| **POST** | `/orders/:id/cancel` | Cancel pending order | Yes | Buyer / Seller / Admin |
| **POST** | `/orders/:id/complete` | Finalize handoff (marks paid & updates user stats) | Yes | Buyer / Seller |
| **POST** | `/rentals` | Request rental (body: `productId`, `rentalDuration`, `startDate`) | Yes | Verified Student |
| **GET** | `/rentals` | View rentals history | Yes | Any |
| **GET** | `/rentals/:id` | Fetch specific rental details | Yes | Any |
| **POST** | `/rentals/:id/approve` | Owner accepts rental request | Yes | Owner |
| **POST** | `/rentals/:id/reject` | Owner declines rental request | Yes | Owner |
| **POST** | `/rentals/:id/return` | Finalize return (returns product to available status) | Yes | Owner / Renter |
| **POST** | `/exchange` | Request barter (body: `targetProductId`, `requestingProductId`, `proposedItems`[]) | Yes | Verified Student |
| **GET** | `/exchange` | View exchanges list | Yes | Any |
| **GET** | `/exchange/:id` | Fetch specific exchange details | Yes | Any |
| **POST** | `/exchange/:id/accept` | Owner accepts barter proposal | Yes | Owner |
| **POST** | `/exchange/:id/reject` | Owner declines barter proposal | Yes | Owner / Requester |
| **POST** | `/exchange/:id/counter` | Counter proposal (body: `proposedItems`[]) | Yes | Owner / Requester |
| **POST** | `/exchange/:id/complete` | Finalize physical trade (marks complete, updates user stats) | Yes | Owner / Requester |

---

### 💬 Chat Module (`/chats`, `/messages`)

*REST APIs only*

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/chats` | Open/get chat conversation with user (body: `recipientId`) | Yes | Verified Student |
| **GET** | `/chats` | Fetch conversation list (latest sorted first) | Yes | Any |
| **GET** | `/chats/:id` | Fetch specific chat metadata | Yes | Any |
| **POST** | `/messages` | Send message (body: `chatId`, `content`, multipart image `image`) | Yes | Verified Student |
| **GET** | `/messages/chat/:chatId` | Fetch message history in a thread & mark unreads | Yes | Any |
| **DELETE** | `/messages/:id` | Delete message | Yes | Sender |

---

### 🔔 Helper Modules (`/notifications`, `/pickups`, `/payments`, `/reports`, `/reviews`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/notifications` | List user notifications | Yes | Any |
| **POST** | `/notifications/mark-all-read` | Mark all notifications as read | Yes | Any |
| **PATCH** | `/notifications/:id/read` | Mark single notification as read | Yes | Any |
| **DELETE** | `/notifications/:id` | Delete notification | Yes | Any |
| **POST** | `/pickups` | Schedule handoff meetup (body: `referenceId`, `referenceType`, `location`, `campus`, `date`, `time`) | Yes | Buyer / Seller |
| **GET** | `/pickups` | Fetch scheduled meetups | Yes | Any |
| **PUT** | `/pickups/:id` | Reschedule or change status of meetup | Yes | Buyer / Seller |
| **POST** | `/payments` | Process demo payment (body: `referenceId`, `referenceType`, `amount`) | Yes | Buyer / Renter |
| **GET** | `/payments` | View payment invoice history | Yes | Any |
| **POST** | `/reports` | File report (body: `targetUser`, `targetProduct`, `reason`, `description`) | Yes | Verified Student |
| **POST** | `/reviews` | Submit review (body: `reviewedUser`, `product`, `role`, `rating`, `comment`) | Yes | Verified Student |
| **GET** | `/reviews` | Fetch reviews list (filter by `reviewedUser`) | Yes | Any |
| **DELETE** | `/reviews/:id` | Delete review (recalculates user average score) | Yes | Reviewer / Admin |

---

### 📊 Admin Panel (`/admin`)

| Method | Endpoint | Description | Auth Required | Allowed Roles |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/admin/stats` | Retrieve dashboard stats (total metrics, top lists) | Yes | Admin, Super Admin |
| **GET** | `/admin/audit-logs` | Fetch system audit logs | Yes | Admin, Super Admin |
| **GET** | `/admin/activity-logs` | Fetch user activity logs | Yes | Admin, Super Admin |
