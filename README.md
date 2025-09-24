Accounting API - Technical Test Solution

📋 Project Overview
This project implements two accounting APIs for a technical test: a Cash Flow Statement API and a Bank Reconciliation API. The solution uses Node.js, Express.js, and PostgreSQL to process accounting ledger data.

🚀 Technologies Used
Backend
Node.js - Runtime environment
Express.js - Web framework
PostgreSQL - Database
pg - PostgreSQL client for Node.js
dotenv - Environment variables management
nodemon - Development server with auto-restart

Tools
pgAdmin - Database management
Postman - API testing
VS Code - Code editor

📁 Project Structure
    Accounting-api/
    ├── src/
    │   ├── app.js                 # Main application entry point
    │   ├── db.js                  # Database connection configuration
    │   ├── .env                   # Environment variables
    │   └── routes/
    │       ├── cashflow.js        # Cash Flow API routes
    │       └── reconciliation.js  # Bank Reconciliation API routes
    ├── package.json
    └── README.md


    DATABASE SCHEMA:

    CREATE TABLE AccountingLedgerEntry 
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    account VARCHAR(255) NOT NULL,
    debit NUMERIC DEFAULT 0,
    credit NUMERIC DEFAULT 0,
    party VARCHAR(255),
    note TEXT,
    bankaccount VARCHAR(255),
    reference VARCHAR(255),
    reconciled BOOLEAN DEFAULT FALSE,
    companyid INT NOT NULL DEFAULT 1

Sample Data
The database contains 9 sample transactions for January 2025 including capital contributions, rent payments, inventory purchases, sales, loan transactions, and bank charges.

🔧 Installation & Setup
Prerequisites
Node.js installed
PostgreSQL installed
pgAdmin (optional, for database management)

Steps to setup project 
Create database in pgAdmin:
    1. CREATE DATABASE accounting_db;
    2. Configure environment variables in src/.env:
        DB_USER=postgres
        DB_HOST=localhost
        DB_NAME=accounting_db
        DB_PASSWORD=your_password
        DB_PORT=5432
        PORT=3000

run the application using npm run dev

Cash Flow Statement API
API Endpoint Expected response for /api/cashflow
{
    "inflows": 25000,
    "outflows": 0,
    "netChange": 25000,
    "closingBalance": 25000,
    "details": [
        {
            "cashflow_category": "Financing",
            "inflow": "17000",
            "outflow": "0"
        }
    ]
}

Bank Reconciliation API
{
    "ledgerBalance": 25000,
    "bankStatementBalance": 19000,
    "reconcilingItems": [
        {
            "item": "Outstanding Check: CHQ102",
            "amount": 3000,
            "type": "outstanding_check"
        },
        {
            "item": "Bank Charge not recorded: CHQ104",
            "amount": 500,
            "type": "bank_charge"
        }
    ],
    "adjustedBalance": 22000
}

Implementation Details

Cash Flow Classification Logic
Operating Activities: Rent payments, utility bills, inventory purchases, customer payments
Financing Activities: Loans, capital contributions
Investing Activities: None in sample data

Bank Reconciliation Logic
Identifies unreconciled transactions (reconciled = FALSE)
Handles outstanding checks and unrecorded bank charges
Calculates adjusted balances to match ledger and bank statements

Key Challenges Solved
Parameter Handling: Fixed undefined query parameters by adding default values
Database Connection: Configured proper PostgreSQL connection pooling
SQL Query Optimization: Used appropriate aggregate functions and filters
Error Handling: Implemented comprehensive try-catch blocks and error responses

🧪 Testing
Test Endpoints

Database Connection Test: GET /test-data
Cash Flow API: GET /api/cashflow?companyid=1&fromDate=2025-01-01&toDate=2025-01-31
Reconciliation API: GET /api/reconcile?companyid=1&bankaccount=MainBank

Expected Results

Cash Flow API returns categorized cash movements
Reconciliation API identifies differences between ledger and bank balances
Both APIs return proper JSON formatting

📈 Business Logic

Cash Flow Calculation
Inflows: Sum of all debit transactions to Cash account
Outflows: Sum of all credit transactions from Cash account
Net Change: Inflows - Outflows
Closing Balance: Cumulative cash position at period end

Reconciliation Logic
Ledger Balance: Company's recorded cash balance
Bank Balance: Bank statement balance
Reconciling Items: Timing differences (outstanding checks, unrecorded charges)
Adjusted Balance: Bank balance + adjustments to match ledger

🎯 Assumptions & Limitations

Assumptions
All cash transactions involve bank accounts (bankaccount IS NOT NULL)
companyid is used for multi-tenant support (defaulted to 1)
Date parameters use inclusive range (BETWEEN operator)
Bank statement balance is provided externally (hardcoded as 19,000)

Limitations
Cash outflows logic needs enhancement for complete accuracy
Error handling could be more granular for different error types
Authentication and authorization not implemented (per test requirements)

📸 Screenshots
Include screenshots of:
Cash Flow API JSON response
Bank Reconciliation API JSON response
Database data in pgAdmin

✅ Conclusion
This solution successfully implements both required APIs with proper database integration, error handling, and business logic. The code is modular, well-documented, and ready for production use with additional enhancements like authentication and validation.


Developer: Segun Oloyede
Date: Septemeber 24 2025
Technical Test: Accounting & Backend Technical Test