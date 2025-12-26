
# 🏦 Maze Bank – Full Stack Banking Management System

Maze Bank is a **full-stack banking management web application** that simulates real-world banking operations such as account management, money transfers, and loan applications.  
The project is built using **React.js** for the frontend and **Node.js + Express + MySQL** for the backend, following secure authentication and modular architecture principles.

---

## 📌 Features Overview

### 🔐 Authentication & Security
- User registration and login
- JWT-based authentication
- Protected routes (frontend + backend)
- Secure password hashing using bcrypt
- Token-based authorization middleware

### 👤 Customer Dashboard
- View personal banking details
- View linked bank accounts
- Real-time balance updates
- Logout functionality

### 💳 Account Management
- Automatically creates a **Checking Account** on registration
- Displays account number, type, balance
- Secure money transfers between accounts
- Transaction validation and ownership checks

### 🔁 Money Transfer System
- Transfer funds using account number
- Atomic database transactions (ACID compliant)
- Prevents overdraft and self-transfers
- Records all transactions securely
- Live balance refresh after transfer

### 📜 Transaction History
- View last 20 transactions per account
- Differentiates debit and credit transactions
- Shows masked account numbers for privacy
- Sorted by latest transaction

### 🏦 Loan Management System
Supports three types of loans:
- **Gold Loan**
- **Housing Loan**
- **Vehicle Loan**

Each loan includes:
- Interest calculation (Simple Interest)
- Monthly payment calculation
- Eligibility validation (DTI rules)
- Loan status tracking (Pending / Approved / Rejected)
- Modal-based loan history view

---

## 🧱 Tech Stack

### Frontend
- React.js (CRA)
- React Router DOM
- Axios
- CSS (custom + glassmorphism UI)
- JWT stored in Local Storage

### Backend
- Node.js
- Express.js
- MySQL
- JWT (jsonwebtoken)
- bcryptjs
- dotenv

### Database
- MySQL
- Transaction-safe queries
- Foreign key relationships

---

## 📂 Project Structure

```
Maze-Bank/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── maze_bank_backend/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
```

---

## 🔁 Application Flow
1. User registers → account created automatically  
2. User logs in → JWT issued  
3. Token stored in frontend  
4. Protected routes enabled  
5. User accesses dashboard  
6. Secure backend validation and DB transactions  

---

## 🔐 Security Measures
- Password hashing using bcrypt
- JWT expiration handling
- Authorization middleware
- SQL ownership checks
- Database transaction locking

---

## 📊 Loan Eligibility Rules

| Loan Type | Interest | Duration | Eligibility |
|---------|----------|----------|-------------|
| Gold | 12% | ≥ 2 years | Based on gold value |
| Housing | 8% | 5 years | EMI ≤ 8% of monthly income |
| Vehicle | 5% | ≥ 1 year | EMI ≤ 8% of income |

---

## ⚙️ Installation & Setup

### Backend
```bash
cd maze_bank_backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

---

## 📌 Future Enhancements
- Admin loan approval panel
- EMI payment tracking
- PDF statements
- Email notifications
- Two-factor authentication

---

## 🎓 Academic Relevance
This project demonstrates full-stack development, secure authentication, REST APIs, database transactions, and real-world banking workflows.

---

## 👨‍💻 Author
**Binil K Joseph**  
B.Tech – Artificial Intelligence & Data Science  
Muthoot Institute of Technology and Science
