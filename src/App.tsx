import { useState } from 'react'
import './App.css'
import { simulatePayoff, type Debt } from './payoff'

// Made-up sample debts only. Real balances never go in this public repo.
const sampleDebts: Debt[] = [
  { name: 'Sample credit card', balance: 2400, aprPercent: 22.99, minimumPayment: 65 },
  { name: 'Sample student loan', balance: 8500, aprPercent: 5.5, minimumPayment: 110 },
  { name: 'Sample personal loan', balance: 1200, aprPercent: 11.0, minimumPayment: 45 },
]

const money = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

function App() {
  const totalBalance = sampleDebts.reduce((sum, debt) => sum + debt.balance, 0)
  const totalMinimums = sampleDebts.reduce(
    (sum, debt) => sum + debt.minimumPayment,
    0,
  )
  const [monthlyPayment, setMonthlyPayment] = useState(400)
  const plan = simulatePayoff(sampleDebts, monthlyPayment)

  return (
    <main>
      <h1>Debt Payoff Tracker</h1>
      <p>Sample data only — a small tool for planning a debt-free date.</p>

      <section>
        <h2>Sample debts</h2>
        <ul>
          {sampleDebts.map((debt) => (
            <li key={debt.name}>
              <strong>{debt.name}</strong>
              <span>
                {money(debt.balance)} at {debt.aprPercent}% APR · minimum{' '}
                {money(debt.minimumPayment)}/month
              </span>
            </li>
          ))}
        </ul>
        <p>
          Total balance: <strong>{money(totalBalance)}</strong> · Total
          minimums: <strong>{money(totalMinimums)}/month</strong>
        </p>
      </section>

      <section>
        <h2>Payoff plan</h2>
        <label>
          Monthly payment ($)
          <input
            type="number"
            min={0}
            value={monthlyPayment}
            onChange={(event) => setMonthlyPayment(Number(event.target.value))}
          />
        </label>
        {plan ? (
          <p>
            Debt-free in <strong>{plan.months} months</strong> (
            {plan.debtFreeDate.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
            ), paying {money(plan.totalInterest)} in interest along the way.
            Extra money goes to the highest APR first.
          </p>
        ) : (
          <p>
            That payment does not cover the sample minimums (
            {money(totalMinimums)}/month). Try a higher amount.
          </p>
        )}
      </section>
    </main>
  )
}

export default App
