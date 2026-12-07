# ClearPlan — Loan EMI Calculator

A small, responsive loan EMI calculator built with React + Vite and a Node.js + Express API. It estimates the monthly instalment, total interest and total repayment using the standard reducing-balance EMI formula.

## Features

- Loan amount, annual interest rate and tenure inputs
- Tenure can be entered in years or months
- Live range slider for the loan amount
- Frontend and backend validation
- Monthly EMI, total interest and total repayment breakdown
- Principal-versus-interest visual breakdown
- Responsive layout and accessible form labels
- Local calculation fallback if the API is not running
- No database or account required

## Tech stack

- React 18, Vite
- Node.js, Express
- Lucide icons
- Plain CSS (no UI framework)

## Run locally

**Requirements:** Node.js 18+ and npm.

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/YOUR-USERNAME/clearplan-emi-calculator.git
   cd clearplan-emi-calculator
   ```

2. Install all workspace dependencies from the root:

   ```bash
   npm install
   ```

3. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

4. Open the Vite URL printed in your terminal (normally `http://localhost:5173`). The API runs at `http://localhost:5000`.

You can check the API with `http://localhost:5000/api/health`.

## API

### `POST /api/emi/calculate`

Request body:

```json
{
  "principal": 1500000,
  "annualInterestRate": 8.5,
  "tenureMonths": 240
}
```

Successful response:

```json
{
  "principal": 1500000,
  "annualInterestRate": 8.5,
  "tenureMonths": 240,
  "emi": 13017.35,
  "totalInterest": 1624163.64,
  "totalPayment": 3124163.64
}
```

The API validates the amount (₹1,000–₹10 crore), rate (0–40%) and tenure (1–360 whole months).

### `GET /api/health`

Returns the service health status.

## EMI formula

For a reducing-balance loan:

`EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`

- `P` = principal (loan amount)
- `r` = monthly interest rate (annual rate ÷ 12 ÷ 100)
- `n` = number of monthly instalments

For a 0% interest rate, EMI is simply `P / n`.

## Production build

```bash
npm run build
```

The static frontend build is generated in `client/dist`. Deploy the Express API separately and set `VITE_API_URL` at frontend build time to your deployed API base URL. Set `CLIENT_ORIGIN` on the API to your deployed frontend origin.

## Project structure

```text
loan-emi-calculator/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── server/
│   ├── index.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Notes

This is an estimate for educational purposes, not a loan offer or financial advice. Actual lender calculations may differ due to fees, compounding conventions, payment dates or other loan terms.
