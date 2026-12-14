AI Personal Shopping Agent

An AI-powered shopping platform that helps users discover products, compare options, manage their budget, and complete purchases through an intelligent shopping experience.

Overview

The AI Personal Shopping Agent combines AI-powered product recommendations with a complete shopping and payment workflow. Users can explore laptop products, receive recommendations based on their requirements, manage their spending, and proceed through checkout.

Key Features

* AI Product Recommendations – Understands user requirements and recommends suitable products.
* Product Discovery – Browse and compare laptop products.
* User Authentication – Account registration and login.
* Shopping Cart – Add, manage, and review selected products.
* Spending Guard – Helps users make purchase decisions within their budget.
* Payment Optimizer – Supports payment-related decision-making.
* Razorpay Integration – Test-mode payment processing.
* Payment Verification – Server-side payment verification.
* Order Confirmation – Displays confirmation after a successful order.

Technology Stack

Frontend

* HTML
* CSS
* JavaScript

Backend

* Node.js
* Express.js

AI Integration

* Google Gemini API

Database and Data

* JSON-based product catalogue
* MongoDB integration in the project dependencies

Payments

* Razorpay

Project Structure

AI-Personal-Shopping-Agent/
│
├── backend/
│   ├── src/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── data/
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
└── README.md

Getting Started

Prerequisites

* Node.js
* npm
* Google Gemini API key
* Razorpay test account credentials

Installation

Clone the repository:

git clone https://github.com/saihaneesh-dev/AI-Personal-Shopping-Agent.git

Navigate into the project:

cd AI-Personal-Shopping-Agent

Install backend dependencies:

cd backend
npm install

Environment Variables

Create a .env file inside the backend directory and configure the environment variables required by the application.

Do not upload API keys, payment credentials, or other sensitive values to GitHub.

Run the Backend

npm start

Use the frontend files and the configured backend URL to access the application.

Project Objective

The objective of this project is to explore how AI can improve online shopping by combining intelligent product discovery, budget-aware recommendations, and integrated payment workflows.

Future Improvements

* Expand the product catalogue.
* Improve recommendation accuracy.
* Add more product categories.
* Enhance personalization.
* Introduce additional payment options.

Author

Sai Haneesh

Full-Stack Developer | AI Application Developer
