**School Payment and Dashboard API**
This is a RESTful API built with Node.js, Express, and MongoDB that handles the payment processing and transaction management for a school dashboard application.

The API integrates with a third-party payment gateway via JWT authentication and a webhook system to ensure real-time status updates.

**Features**
Payment Integration: Initiates payment requests and redirects users to a payment page.

Real-time Webhooks: Listens for and processes payment gateway notifications to update transaction statuses.

Transaction Management: Provides comprehensive endpoints to fetch and manage all payment-related data.

Centralized Database: Uses MongoDB to store all order, payment, and webhook log data.

**Prerequisites**
Before you begin, ensure you have the following installed:

**Node.js** (v14.x or higher)

**npm**(Node Package Manager)

**MongoDB Atlas Account:** For your cloud database.

**Installation & Setup**

1.  Clone the Repository
    git clone [https://github.com/your-username/your-repository-name.git](https://github.com/your-username/your-repository-name.git)cd my-express-app

2.  Install Dependencies
    npm install express mongoose jsonwebtoken axios dotenv

3.  Configure Environment Variables
    Create a file named .env in the root of your project and add the following variables. Replace the placeholder values with your actual credentials.

        PORT=8080
        MONGO_URI=your_mongodb_atlas_connection_string
        API_KEY=your_payment_gateway_api_key
        PG_KEY=your_payment_gateway_pg_key

4.  Run the Server

        node server.js
        The server will start and run on http://localhost:8080.

**API Endpoints**
All endpoints are prefixed with /api.

1.  **Create a New Order and Payment**
    This endpoint initiates the payment process by creating a new order and payment record, and then returns a redirect URL from the payment gateway.

        URL: /api/orders/create
        Method: POST
        Body (JSON):

        {
        "school_id": "60c72b2f9b1e8b001c8e4d3c",
        "trustee_id": "60c72b2f9b1e8b001c8e4d3d",
        "types": ["fee_payment"],
        "student_info": {
            "name": "John Doe",
            "id": "60c72b2f9b1e8b001c8e4d3e"
        },
        "gateway_name": "Stripe",
        "amount": 5500
        }

        Success Response:

        {
        "redirectUrl": "[https://example.com/mock-payment-page/68bdc9b8b1b4d82a3698ce3f](https://example.com/mock-payment-page/68bdc9b8b1b4d82a3698ce3f)"
        }

2.**Receive a Webhook Notification**
This endpoint receives real-time payment status updates from the payment gateway. It logs the event and updates the relevant order and payment records.

    URL: /api/webhook/webhook
    Method: POST
    Body (JSON): The payload format depends on your payment gateway's documentation. The current implementation expects a data object containing collect_id, status, and transaction_id.

3.  **Fetch All Transactions**
    Uses a MongoDB aggregation pipeline to join orders and payments collections and return a unified view of all transactions.

        URL: /api/transactions
        Method: GET
        Success Response (Array):
        [
        {
            "collect_id": "68bdc9b8b1b4d82a3698ce3f",
            "school_id": "60c72b2f9b1e8b001c8e4d3c",
            "gateway": "Stripe",
            "order_amount": 5500,
            "transaction_amount": 5500,
            "status": "pending",
            "custom_order_id": "68bdc9b8b1b4d82a3698ce3f"
        }
        ]

Fetch Transactions by School
Fetches all transactions for a specific school using a $match stage in the aggregation pipeline.

URL: /api/transactions/school/:schoolId

Method: GET

Example: GET http://localhost:8080/api/transactions/school/60c72b2f9b1e8b001c8e4d3c

5. **Check Transaction Status**
   Returns the current status of a single transaction by its unique ID.

URL: /api/transactions/transaction-status/:custom_order_id
Method: GET
Example: GET http://localhost:8080/api/transactions/transaction-status/68bdc9b8b1b4d82a3698ce3f
Success Response:
{
"custom_order_id": "68bdc9b8b1b4d82a3698ce3f",
"status": "pending"
}
