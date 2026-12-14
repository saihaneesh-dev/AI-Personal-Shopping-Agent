🛍️ AI Personal Shopping Agent

Shop Smarter. Spend Better.

An AI-powered shopping platform that helps users discover products, compare options, manage their budget, and complete purchases through an intelligent shopping experience.

The AI Personal Shopping Agent combines AI-powered product recommendations with a complete shopping and payment workflow, making online shopping more personalized and budget-conscious.

⸻

✨ Key Features

* AI Product Recommendations – Understands user requirements and recommends suitable products.
* Product Discovery – Browse and compare laptop products.
* User Authentication – Account registration and login.
* Shopping Cart – Add, manage, and review selected products.
* Spending Guard – Helps users make purchase decisions within their budget.
* Payment Optimizer – Supports payment-related decision-making.
* Razorpay Integration – Test-mode payment processing.
* Payment Verification – Server-side payment verification.
* Order Confirmation – Displays confirmation after a successful order.

⸻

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

⸻

⚙️ Getting Started

Follow these steps to run the project locally.

Prerequisites

Make sure you have installed:

* Node.js
* npm
* Google Gemini API key
* Razorpay test account credentials
* Git

1. Clone the Repository

git clone https://github.com/saihaneesh-dev/AI-Personal-Shopping-Agent.git

2. Navigate to the Project

cd AI-Personal-Shopping-Agent

3. Install Backend Dependencies

cd backend
npm install

4. Configure Environment Variables

Create a .env file inside the backend directory and add the environment variables required by the application.

Use your own API credentials and payment configuration.

Important: Never commit API keys, payment credentials, or other sensitive values to GitHub.

5. Start the Backend

npm start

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
