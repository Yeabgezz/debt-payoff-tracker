export interface Debt {
  name: string
  balance: number
  aprPercent: number
  minimumPayment: number
}

export interface PayoffPlan {
  months: number
  debtFreeDate: Date
  totalInterest: number
  totalPaid: number
  /** Total balance at the start and after each month, ending at 0. */
  timeline: number[]
  /** Month each debt reaches zero, in the order they clear. */
  milestones: { name: string; month: number }[]
}

/**
 * Avalanche simulation: every month, interest accrues, minimums are paid on
 * every debt, and any extra goes to the highest-APR debt first. Returns null
 * when the monthly payment cannot cover the minimums (or debts never clear).
 */
export type Strategy = 'avalanche' | 'snowball'

export function simulatePayoff(
  debts: Debt[],
  monthlyPayment: number,
  startDate: Date = new Date(),
  strategy: Strategy = 'avalanche',
): PayoffPlan | null {
  const totalMinimums = debts.reduce((sum, d) => sum + d.minimumPayment, 0)
  if (monthlyPayment < totalMinimums) {
    return null
  }

  const balances = debts.map((d) => ({ ...d }))
  let months = 0
  let totalInterest = 0
  let totalPaid = 0
  const timeline = [balances.reduce((sum, d) => sum + d.balance, 0)]
  const milestones: { name: string; month: number }[] = []
  const cleared = new Set<string>()

  while (balances.some((d) => d.balance > 0.005)) {
    if (months >= 600) {
      return null
    }
    months++

    for (const debt of balances) {
      if (debt.balance > 0) {
        const interest = (debt.balance * debt.aprPercent) / 100 / 12
        debt.balance += interest
        totalInterest += interest
      }
    }

    let remaining = monthlyPayment

    // Minimums first.
    for (const debt of balances) {
      if (debt.balance > 0 && remaining > 0) {
        const pay = Math.min(debt.minimumPayment, debt.balance, remaining)
        debt.balance -= pay
        remaining -= pay
        totalPaid += pay
      }
    }

    // Extra to the highest APR (avalanche) or smallest balance (snowball).
    const ordered = [...balances]
      .filter((d) => d.balance > 0)
      .sort((a, b) =>
        strategy === 'avalanche'
          ? b.aprPercent - a.aprPercent
          : a.balance - b.balance,
      )
    for (const debt of ordered) {
      if (debt.balance > 0 && remaining > 0) {
        const pay = Math.min(debt.balance, remaining)
        debt.balance -= pay
        remaining -= pay
        totalPaid += pay
      }
    }

    for (const debt of balances) {
      if (debt.balance <= 0.005 && !cleared.has(debt.name)) {
        cleared.add(debt.name)
        milestones.push({ name: debt.name, month: months })
      }
    }
    timeline.push(
      Math.max(0, balances.reduce((sum, d) => sum + d.balance, 0)),
    )
  }

  const debtFreeDate = new Date(startDate)
  debtFreeDate.setMonth(debtFreeDate.getMonth() + months)

  return { months, debtFreeDate, totalInterest, totalPaid, timeline, milestones }
}

/** Months to reach a savings goal at a fixed monthly amount. */
export function monthsToGoal(goal: number, monthlySaving: number): number | null {
  if (goal <= 0) return 0
  if (monthlySaving <= 0) return null
  return Math.ceil(goal / monthlySaving)
}
