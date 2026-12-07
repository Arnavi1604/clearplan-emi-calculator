import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'ClearPlan EMI API' }));

app.post('/api/emi/calculate', (req, res) => {
  const { principal, annualInterestRate, tenureMonths } = req.body ?? {};
  const amount = Number(principal);
  const rate = Number(annualInterestRate);
  const months = Number(tenureMonths);

  if (![amount, rate, months].every(Number.isFinite)) {
    return res.status(400).json({ error: 'All fields must be valid numbers.' });
  }
  if (amount < 1000 || amount > 100000000) {
    return res.status(400).json({ error: 'Loan amount must be between ₹1,000 and ₹10 crore.' });
  }
  if (rate < 0 || rate > 40) {
    return res.status(400).json({ error: 'Annual interest rate must be between 0% and 40%.' });
  }
  if (!Number.isInteger(months) || months < 1 || months > 360) {
    return res.status(400).json({ error: 'Tenure must be between 1 and 360 whole months.' });
  }

  const monthlyRate = rate / 12 / 100;
  const emi = monthlyRate === 0
    ? amount / months
    : amount * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - amount;

  return res.json({
    principal: amount,
    annualInterestRate: rate,
    tenureMonths: months,
    emi: roundToPaise(emi),
    totalInterest: roundToPaise(totalInterest),
    totalPayment: roundToPaise(totalPayment)
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong while calculating the EMI.' });
});

function roundToPaise(value) { return Math.round((value + Number.EPSILON) * 100) / 100; }
app.listen(PORT, () => console.log(`ClearPlan API listening on http://localhost:${PORT}`));
