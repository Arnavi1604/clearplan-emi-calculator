import React, { useState, useMemo } from "react";
import { ArrowUpRight, Calculator, Check, ChevronDown, IndianRupee, RotateCcw, ShieldCheck } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

function calculateLocally(principal, annualRate, years) {
  const months = years * 12;
  const monthlyRate = annualRate / 12 / 100;
  const emi = monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1);
  return { emi, totalPayment: emi * months, totalInterest: emi * months - principal, months };
}

function App() {
  const [amount, setAmount] = useState('1500000');
  const [rate, setRate] = useState('8.5');
  const [tenure, setTenure] = useState('20');
  const [tenureUnit, setTenureUnit] = useState('years');
  const [result, setResult] = useState(() => calculateLocally(1500000, 8.5, 20));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiNote, setApiNote] = useState('');

  const principal = Number(amount);
  const annualRate = Number(rate);
  const years = Number(tenure) * (tenureUnit === 'months' ? 1 / 12 : 1);
  const valid = principal >= 1000 && principal <= 100000000 && annualRate >= 0 && annualRate <= 40 && Number(tenure) > 0 && years <= 30;
  const breakdown = useMemo(() => {
    if (!result || !principal) return { principalShare: 0, interestShare: 0 };
    return { principalShare: principal / result.totalPayment * 100, interestShare: result.totalInterest / result.totalPayment * 100 };
  }, [result, principal]);

  const validate = () => {
    const next = {};
    if (!amount || !Number.isFinite(principal) || principal < 1000 || principal > 100000000) next.amount = 'Enter an amount between ₹1,000 and ₹10 crore.';
    if (rate === '' || !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 40) next.rate = 'Enter a rate between 0% and 40%.';
    if (!tenure || !Number.isFinite(Number(tenure)) || Number(tenure) <= 0 || years > 30) next.tenure = 'Choose a tenure greater than 0 and up to 30 years.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  async function handleCalculate(event) {
    event?.preventDefault();
    setApiNote('');
    if (!validate()) return;
    const months = Math.round(years * 12);
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/emi/calculate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ principal, annualInterestRate: annualRate, tenureMonths: months })
      });
      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json();
      setResult({ emi: data.emi, totalPayment: data.totalPayment, totalInterest: data.totalInterest, months: data.tenureMonths });
      setApiNote('Calculated securely by the ClearPlan API.');
    } catch {
      setResult(calculateLocally(principal, annualRate, years));
      setApiNote('Using an on-device estimate. Start the API for server-side calculation.');
    } finally { setLoading(false); }
  }

  function reset() {
    setAmount('1500000'); setRate('8.5'); setTenure('20'); setTenureUnit('years');
    setErrors({}); setResult(calculateLocally(1500000, 8.5, 20)); setApiNote('');
  }

  return <main className="page-shell">
    <nav className="topbar">
      <a className="brand" href="#top" aria-label="ClearPlan home"><span className="brand-mark"><span /></span><span>clearplan<span className="brand-dot">.</span></span></a>
      <div className="nav-right"><span className="nav-caption">A little more clarity, every month.</span><span className="secure-pill"><ShieldCheck size={14}/> Private & secure</span></div>
    </nav>

    <section className="intro" id="top">
      <div className="eyebrow"><span className="eyebrow-line"/> YOUR MONEY, MADE CLEAR</div>
      <h1>A clearer view of<br/><em>what you'll pay.</em></h1>
      <p className="intro-copy">A simple way to understand your monthly loan commitment, before you make it.</p>
    </section>

    <section className="calculator-layout" aria-label="Loan EMI calculator">
      <form className="input-panel" onSubmit={handleCalculate} noValidate>
        <div className="panel-heading"><div><span className="section-kicker">01 / YOUR LOAN</span><h2>Let's work out the numbers.</h2></div><div className="round-icon"><Calculator size={19}/></div></div>

        <div className="field-group">
          <div className="field-label-row"><label htmlFor="amount">Loan amount</label><span className="field-hint">IN RUPEES</span></div>
          <div className={`amount-input input-wrap ${errors.amount ? 'has-error' : ''}`}><IndianRupee size={18}/><input id="amount" inputMode="numeric" type="number" min="1000" max="100000000" value={amount} onChange={e => setAmount(e.target.value)} onBlur={validate}/></div>
          {errors.amount && <p className="error-text">{errors.amount}</p>}
          <input className="range" aria-label="Loan amount slider" type="range" min="100000" max="5000000" step="50000" value={Math.min(5000000, Math.max(100000, Number(amount) || 100000))} onChange={e => {setAmount(e.target.value); setErrors(v => ({...v, amount: undefined}));}} style={{'--range-progress': `${((Math.min(5000000, Math.max(100000, Number(amount) || 100000)) - 100000) / 4900000) * 100}%`}}/>
          <div className="range-labels"><span>₹1 lakh</span><span>₹50 lakh</span></div>
        </div>

        <div className="field-grid">
          <div className="field-group"><div className="field-label-row"><label htmlFor="rate">Interest rate</label><span className="field-hint">PER YEAR</span></div><div className={`input-wrap suffix-wrap ${errors.rate ? 'has-error' : ''}`}><input id="rate" type="number" inputMode="decimal" min="0" max="40" step="0.1" value={rate} onChange={e => setRate(e.target.value)} onBlur={validate}/><span>%</span></div>{errors.rate && <p className="error-text">{errors.rate}</p>}</div>
          <div className="field-group"><div className="field-label-row"><label htmlFor="tenure">Loan tenure</label><span className="field-hint">DURATION</span></div><div className={`input-wrap tenure-wrap ${errors.tenure ? 'has-error' : ''}`}><input id="tenure" type="number" min="1" max={tenureUnit === 'years' ? 30 : 360} value={tenure} onChange={e => setTenure(e.target.value)} onBlur={validate}/><div className="select-shell"><select aria-label="Tenure unit" value={tenureUnit} onChange={e => setTenureUnit(e.target.value)}><option value="years">Years</option><option value="months">Months</option></select><ChevronDown size={13}/></div></div>{errors.tenure && <p className="error-text">{errors.tenure}</p>}</div>
        </div>

        <div className="form-actions"><button className="calculate-btn" type="submit" disabled={loading || !valid}>{loading ? 'Calculating…' : 'Calculate my EMI'}<ArrowUpRight size={17}/></button><button className="reset-btn" type="button" onClick={reset} aria-label="Reset calculator"><RotateCcw size={15}/> Reset</button></div>
      </form>

      <section className="result-panel" aria-live="polite">
        <div className="result-topline"><span className="section-kicker light-kicker">02 / YOUR ESTIMATE</span><span className="live-dot"/> <span className="estimate-label">INSTANT ESTIMATE</span></div>
        <div className="emi-block"><p className="result-label">Your monthly EMI</p><div className="emi-value">{money(result?.emi)}<span>/mo</span></div><p className="result-sub">For {result?.months || 0} monthly payments</p></div>
        <div className="result-divider"/>
        <div className="result-breakdown"><div className="breakdown-row"><span><i className="legend-dot principal-dot"/>Loan amount</span><strong>{money(principal)}</strong></div><div className="breakdown-row"><span><i className="legend-dot interest-dot"/>Total interest</span><strong>{money(result?.totalInterest)}</strong></div><div className="breakdown-row total-row"><span>Total repayment</span><strong>{money(result?.totalPayment)}</strong></div></div>
        <div className="progress-track"><span className="principal-progress" style={{width: `${breakdown.principalShare}%`}}/><span className="interest-progress" style={{width: `${breakdown.interestShare}%`}}/></div>
        <div className="share-labels"><span>{Math.round(breakdown.principalShare)}% principal</span><span>{Math.round(breakdown.interestShare)}% interest</span></div>
        <div className="result-footnote"><span className="footnote-icon"><Check size={13}/></span><span>This is an estimate. Your lender's final offer may vary.</span></div>
        {apiNote && <p className="api-note">{apiNote}</p>}
      </section>
    </section>

    <footer className="footer"><span>ClearPlan <span className="footer-separator">/</span> Loan EMI calculator</span><span>Good decisions start with clear numbers.</span></footer>
    <div className="disclaimer">For illustration only. This calculator uses the standard reducing-balance EMI formula and does not constitute a loan offer.</div>
  </main>;
}

export default App;
