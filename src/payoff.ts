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
}

/**
 * Avalanche simulation: every month, interest accrues, minimums are paid on
 * every debt, and any extra goes to the highest-APR debt first. Returns null
 * when the monthly payment cannot cover the minimums (or debts never clear).
 */
export function simulatePayoff(
  debts: Debt[],
  monthlyPayment: number,
  startDate: Date = new Date(),
): PayoffPlan | null {
  const totalMinimums = debts.reduce((sum, d) => sum + d.minimumPayment, 0)
  if (monthlyPayment < totalMinimums) {
    return null
  }

  const balances = debts.map((d) => ({ ...d }))
  let months = 0
  let totalInterest = 0
  let totalPaid = 0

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

    // Extra to the highest APR (avalanche).
    const byApr = [...balances].sort((a, b) => b.aprPercent - a.aprPercent)
    for (const debt of byApr) {
      if (debt.balance > 0 && remaining > 0) {
        const pay = Math.min(debt.balance, remaining)
        debt.balance -= pay
        remaining -= pay
        totalPaid += pay
      }
    }
  }

  const debtFreeDate = new Date(startDate)
  debtFreeDate.setMonth(debtFreeDate.getMonth() + months)

  return { months, debtFreeDate, totalInterest, totalPaid }
}
