import { useEffect, useState } from 'react'
import './App.css'
import { monthsToGoal, simulatePayoff, type Debt } from './payoff'

// Made-up sample debts only. Real balances never go in this public repo.
const startingDebts: Debt[] = [
  { name: 'Sample credit card', balance: 2400, aprPercent: 22.99, minimumPayment: 65 },
  { name: 'Sample student loan', balance: 8500, aprPercent: 5.5, minimumPayment: 110 },
  { name: 'Sample personal loan', balance: 1200, aprPercent: 11.0, minimumPayment: 45 },
]

const money = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

const STORAGE_KEY = 'debt-payoff-tracker-v1'

interface SavedState {
  debts: Debt[]
  monthlyPayment: number
  emergencyGoal?: number
  emergencyMonthly?: number
}

// Numbers live only in this browser's local storage — never sent anywhere,
// never in the public repo. First visit starts from the sample debts.
function loadSaved(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState
      if (Array.isArray(parsed.debts)) {
        return parsed
      }
    }
  } catch {
    // Corrupt saved data falls back to samples.
  }
  return { debts: startingDebts, monthlyPayment: 400, emergencyGoal: 3000, emergencyMonthly: 100 }
}

function App() {
  const [saved] = useState<SavedState>(loadSaved)
  const [today] = useState(() => new Date())
  const [debts, setDebts] = useState<Debt[]>(saved.debts)
  const [monthlyPayment, setMonthlyPayment] = useState(saved.monthlyPayment)
  const [emergencyGoal, setEmergencyGoal] = useState(saved.emergencyGoal ?? 3000)
  const [emergencyMonthly, setEmergencyMonthly] = useState(
    saved.emergencyMonthly ?? 100,
  )

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ debts, monthlyPayment, emergencyGoal, emergencyMonthly } satisfies SavedState),
    )
  }, [debts, monthlyPayment, emergencyGoal, emergencyMonthly])

  const resetToSamples = () => {
    setDebts(startingDebts)
    setMonthlyPayment(400)
    setEmergencyGoal(3000)
    setEmergencyMonthly(100)
  }
  const [newDebt, setNewDebt] = useState<Debt>({
    name: '',
    balance: 0,
    aprPercent: 0,
    minimumPayment: 0,
  })

  const totalBalance = debts.reduce((sum, debt) => sum + debt.balance, 0)
  const totalMinimums = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0)
  const avalanche =
    debts.length > 0 ? simulatePayoff(debts, monthlyPayment) : null
  const snowball =
    debts.length > 0
      ? simulatePayoff(debts, monthlyPayment, today, 'snowball')
      : null
  const plan = avalanche
  const interestPerDay = debts.reduce(
    (sum, d) => sum + (d.balance * d.aprPercent) / 100 / 365,
    0,
  )
  const minimumsOnly =
    debts.length > 0 ? simulatePayoff(debts, totalMinimums, today) : null
  const planPlus50 =
    debts.length > 0 ? simulatePayoff(debts, monthlyPayment + 50) : null
  const emergencyMonths = monthsToGoal(emergencyGoal, emergencyMonthly)
  const emergencyDate =
    emergencyMonths !== null
      ? new Date(today.getFullYear(), today.getMonth() + emergencyMonths, 1)
      : null

  const updateDebt = (index: number, field: keyof Debt, value: string) => {
    setDebts((current) =>
      current.map((debt, i) =>
        i === index
          ? { ...debt, [field]: field === 'name' ? value : Number(value) }
          : debt,
      ),
    )
  }

  const addDebt = () => {
    if (!newDebt.name.trim() || newDebt.balance <= 0) {
      return
    }
    setDebts((current) => [...current, { ...newDebt, name: newDebt.name.trim() }])
    setNewDebt({ name: '', balance: 0, aprPercent: 0, minimumPayment: 0 })
  }

  const removeDebt = (index: number) => {
    setDebts((current) => current.filter((_, i) => i !== index))
  }

  return (
    <main>
      <h1>Debt Payoff Tracker</h1>
      <p>
        Starts with sample data. Anything you type is saved only in this
        browser — never sent anywhere.
      </p>
      {plan ? (
        <p style={{ fontSize: '1.3rem' }}>
          <strong>
            {Math.max(
              0,
              Math.ceil(
                (plan.debtFreeDate.getTime() - today.getTime()) / 86400000,
              ),
            )}{' '}
            days
          </strong>{' '}
          until debt-free —{' '}
          {plan.debtFreeDate.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
          . One month at a time.
        </p>
      ) : null}
      <button type="button" onClick={resetToSamples}>
        Reset to sample debts
      </button>

      <section>
        <h2>Your debts</h2>
        <ul>
          {debts.map((debt, index) => (
            <li key={index}>
              <label>
                Name
                <input
                  value={debt.name}
                  onChange={(event) => updateDebt(index, 'name', event.target.value)}
                />
              </label>
              <label>
                Balance ($)
                <input
                  type="number"
                  min={0}
                  value={debt.balance}
                  onChange={(event) =>
                    updateDebt(index, 'balance', event.target.value)
                  }
                />
              </label>
              <label>
                APR (%)
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={debt.aprPercent}
                  onChange={(event) =>
                    updateDebt(index, 'aprPercent', event.target.value)
                  }
                />
              </label>
              <label>
                Minimum ($/month)
                <input
                  type="number"
                  min={0}
                  value={debt.minimumPayment}
                  onChange={(event) =>
                    updateDebt(index, 'minimumPayment', event.target.value)
                  }
                />
              </label>
              <button type="button" onClick={() => removeDebt(index)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <p>
          Total balance: <strong>{money(totalBalance)}</strong> · Total
          minimums: <strong>{money(totalMinimums)}/month</strong>
        </p>

        <h3>Add a debt</h3>
        <label>
          Name
          <input
            value={newDebt.name}
            placeholder="Sample store card"
            onChange={(event) => setNewDebt({ ...newDebt, name: event.target.value })}
          />
        </label>
        <label>
          Balance ($)
          <input
            type="number"
            min={0}
            value={newDebt.balance}
            onChange={(event) =>
              setNewDebt({ ...newDebt, balance: Number(event.target.value) })
            }
          />
        </label>
        <label>
          APR (%)
          <input
            type="number"
            min={0}
            step="0.01"
            value={newDebt.aprPercent}
            onChange={(event) =>
              setNewDebt({ ...newDebt, aprPercent: Number(event.target.value) })
            }
          />
        </label>
        <label>
          Minimum ($/month)
          <input
            type="number"
            min={0}
            value={newDebt.minimumPayment}
            onChange={(event) =>
              setNewDebt({ ...newDebt, minimumPayment: Number(event.target.value) })
            }
          />
        </label>
        <button type="button" onClick={addDebt}>
          Add debt
        </button>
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
        {debts.length === 0 ? (
          <p>Add a sample debt to see a payoff plan.</p>
        ) : plan ? (
          <p>
            Debt-free in <strong>{plan.months} months</strong> (
            {plan.debtFreeDate.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
            ), paying {money(plan.totalInterest)} in interest along the way.
            Extra money goes to the highest APR first.
          </p>
        ) : null}
        {avalanche ? (
          <div>
            <h3>Balance over time (avalanche)</h3>
            <svg
              viewBox="0 0 320 120"
              width="100%"
              role="img"
              aria-label={`Balance falls from ${money(avalanche.timeline[0])} to zero over ${avalanche.months} months`}
            >
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points={avalanche.timeline
                  .map((balance, i) => {
                    const x =
                      avalanche.timeline.length > 1
                        ? (i / (avalanche.timeline.length - 1)) * 310 + 5
                        : 5
                    const max = avalanche.timeline[0] || 1
                    const y = 110 - (balance / max) * 100
                    return `${x},${y}`
                  })
                  .join(' ')}
              />
            </svg>
            <p>
              {money(avalanche.timeline[0])} today → $0 in {avalanche.months}{' '}
              months.
            </p>
          </div>
        ) : null}
        {interestPerDay > 0 ? (
          <p>
            Right now this debt costs about{' '}
            <strong>{money(interestPerDay)} a day</strong> in interest —{' '}
            {money(interestPerDay * 30)} a month before you pay a cent of
            balance. Every payment shrinks that number.
          </p>
        ) : null}
        {plan && minimumsOnly && minimumsOnly.months > plan.months ? (
          <p>
            <strong>Your plan vs minimums only:</strong> minimums alone would
            take {minimumsOnly.months} months and cost{' '}
            {money(minimumsOnly.totalInterest)} in interest. Your plan saves{' '}
            {money(minimumsOnly.totalInterest - plan.totalInterest)} and{' '}
            {minimumsOnly.months - plan.months} months of payments.
          </p>
        ) : null}
        {plan ? (
          <button
            type="button"
            onClick={() =>
              navigator.clipboard?.writeText(
                `Debt-free in ${plan.months} months (${plan.debtFreeDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}), ${money(plan.totalInterest)} interest. Milestones: ${plan.milestones.map((m) => `${m.name} month ${m.month}`).join(', ')}.`,
              )
            }
          >
            Copy plan summary
          </button>
        ) : null}
        {plan && planPlus50 && planPlus50.months < plan.months ? (
          <p>
            Paying $50 more a month ({money(monthlyPayment + 50)}) would clear
            it {plan.months - planPlus50.months} month
            {plan.months - planPlus50.months === 1 ? '' : 's'} sooner and save{' '}
            {money(plan.totalInterest - planPlus50.totalInterest)} in interest.
          </p>
        ) : null}
        {avalanche && avalanche.milestones.length > 0 ? (
          <div>
            <h3>Milestones</h3>
            <ul>
              {avalanche.milestones.map((m) => (
                <li key={m.name}>
                  {m.name} cleared in month {m.month}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {avalanche && snowball ? (
          <div>
            <h3>Avalanche vs snowball</h3>
            <p>
              <strong>Avalanche</strong> (highest APR first): debt-free in{' '}
              {avalanche.months} months, {money(avalanche.totalInterest)}{' '}
              interest.
            </p>
            <p>
              <strong>Snowball</strong> (smallest balance first): debt-free
              in {snowball.months} months, {money(snowball.totalInterest)}{' '}
              interest.
            </p>
            <p>
              {snowball.totalInterest > avalanche.totalInterest
                ? `Avalanche saves ${money(snowball.totalInterest - avalanche.totalInterest)} here. Snowball's win is clearing a debt sooner for motivation.`
                : 'Both cost about the same here — pick whichever keeps you going.'}
            </p>
          </div>
        ) : (
          <p>
            That payment does not cover the minimums ({money(totalMinimums)}
            /month). Try a higher amount.
          </p>
        )}
      </section>

      <section>
        <h2>Emergency fund (sample numbers)</h2>
        <label>
          Goal ($)
          <input
            type="number"
            min={0}
            value={emergencyGoal}
            onChange={(event) => setEmergencyGoal(Number(event.target.value))}
          />
        </label>
        <label>
          Saving each month ($)
          <input
            type="number"
            min={0}
            value={emergencyMonthly}
            onChange={(event) =>
              setEmergencyMonthly(Number(event.target.value))
            }
          />
        </label>
        {emergencyMonths !== null && emergencyDate ? (
          <p>
            You would reach {money(emergencyGoal)} in{' '}
            <strong>{emergencyMonths} months</strong> (
            {emergencyDate.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
            )
            {plan
              ? emergencyMonths <= plan.months
                ? ' — before you are debt-free.'
                : ' — after you are debt-free.'
              : '.'}
          </p>
        ) : (
          <p>Add a monthly saving amount to see when you would reach it.</p>
        )}
      </section>
    </main>
  )
}

export default App
