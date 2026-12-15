🤖 AI Personal Shopping & Payment Intelligence Agent

Shop Smarter. Spend Better.

An AI-powered personal shopping assistant that helps users discover, compare, evaluate, and purchase laptops based on their natural-language requirements, budget, delivery preferences, and use case.

The system combines AI-powered product recommendations with budget protection, price insights, payment optimization, and a secure Razorpay Test Mode checkout flow.

⸻

🚀 Live Demo

Frontend

https://ai-shopping-agent-17n7.onrender.com

Backend API

https://ai-shopping-agent-api.onrender.com

GitHub

https://github.com/saihaneesh-dev/AI-Personal-Shopping-Agent

⸻

🎯 Problem Statement

Online shoppers often have to manually compare multiple products, check specifications, evaluate prices, stay within a budget, and decide which payment method is most suitable.

This project provides an AI-driven shopping experience where users can simply describe what they need in natural language.

For example:

“I need a laptop under ₹90,000 for coding with good battery life.”

The AI Shopping Agent converts this request into structured requirements and recommends suitable products.

⸻

💡 Solution

The AI Personal Shopping Agent provides an end-to-end shopping workflow:

1. User registration and login
2. Natural-language shopping request
3. AI intent extraction
4. Product discovery
5. Product filtering and ranking
6. Explainable BUY / WAIT / DON’T BUY decision
7. Budget Savings calculation
8. Price history and price insights
9. Product details
10. Add to Cart
11. Checkout details
12. Spending Guard
13. AI Payment Optimizer
14. Razorpay Test Mode payment
15. Server-side payment verification
16. Order confirmation

⸻

✨ Key Features

🧠 AI Shopping Assistant

Users can describe their requirements naturally instead of manually selecting multiple filters.

Example:

“Find me a laptop under ₹80,000 for gaming with good battery.”

The system extracts:

* Category
* Budget
* Features
* Use case
* Delivery preference
* Brand preference

🔎 Smart Product Recommendations

Products are filtered and ranked according to:

* Budget
* Use case
* Required features
* Rating
* Delivery time
* Product relevance

The system highlights suitable products as:

* 🟢 BUY
* 🟡 WAIT
* 🔴 DON’T BUY

💰 Budget Savings

The application calculates how much the user saves relative to their shopping budget.

Example:

Budget:          ₹90,000
Product Price:   ₹79,000
Savings:         ₹11,000
Below Budget:    12.2%

🛡️ Spending Guard

Helps users make informed purchase decisions while keeping their spending within their defined budget.

💳 AI Payment Optimizer

Provides payment-related decision support to help users evaluate suitable payment options.

🛒 Shopping Cart & Checkout

Allows users to add products to their cart, review selected products, and proceed through the checkout workflow.

🔐 Secure Payment Integration

* Razorpay Test Mode integration
* Server-side payment verification
* Order confirmation after successful payment

👤 User Authentication

Provides account registration and login functionality.

⸻

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| Product Catalogue | JSON |
| Payments | Razorpay |
| Version Control | Git, GitHub |
⸻

## 📁 Project Structure

```text
AI-Personal-Shopping-Agent/
│
├── backend/
│   ├── src/
│   │   ├── application/
│   │   ├── domain/
│   │   ├── infrastructure/
│   │   └── interfaces/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── data/
│   └── products.json
│
├── frontend/
│   ├── auth.js
│   ├── cart.js
│   ├── checkout.js
│   ├── spendingGuard.js
│   ├── paymentOptimizer.js
│   ├── orderConfirmation.js
│   ├── script.js
│   ├── style.css
│   └── index.html
│
├── .gitignore
└── README.md
```

⸻

## 📸 Application Screenshots

### 🔐 Login Page

![AI Shopping Agent Login](screenshots/login.png)

### 🛍️ Dashboard

![AI Shopping Agent Dashboard](screenshots/dashboard.png)

⸻

🚀 Getting Started

Prerequisites

* Node.js
* npm
* Google Gemini API key
* Razorpay Test Account credentials

### Install Backend Dependencies

```bash
cd backend
npm install
```

### Environment Variables

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=5001
```

### Start the Backend

```bash
npm start
```

Use the frontend files and the configured backend URL to access the application.

⸻

🎯 Project Objective

The objective of this project is to explore how artificial intelligence can improve online shopping by combining intelligent product discovery, budget-aware recommendations, and integrated payment workflows.

The platform aims to make purchasing decisions more informed, convenient, and personalized.

⸻

🚀 Future Improvements

* Expand the product catalogue.
* Improve recommendation accuracy.
* Add more product categories.
* Enhance personalization.
* Introduce additional payment options.

⸻

👨‍💻 Author

Sai Haneesh

Full-Stack Developer | AI Application Developer

⸻

Exploring the intersection of Artificial Intelligence, shopping experiences, and digital payments.