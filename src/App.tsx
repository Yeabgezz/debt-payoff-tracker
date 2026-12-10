import './App.css'

interface Debt {
  name: string
  balance: number
  aprPercent: number
  minimumPayment: number
}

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
    </main>
  )
}

export default App
