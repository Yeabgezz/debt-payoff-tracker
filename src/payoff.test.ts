import { describe, expect, it } from 'vitest'
import { monthsToGoal, simulatePayoff, type Debt } from './payoff'

const sample: Debt[] = [
  { name: 'Sample card', balance: 2400, aprPercent: 22.99, minimumPayment: 65 },
  { name: 'Sample loan', balance: 8500, aprPercent: 5.5, minimumPayment: 110 },
]

describe('simulatePayoff', () => {
  it('clears debts and reports a debt-free date', () => {
    const plan = simulatePayoff(sample, 400, new Date(2026, 11, 9))
    expect(plan).not.toBeNull()
    expect(plan!.months).toBeGreaterThan(0)
    expect(plan!.totalPaid).toBeGreaterThan(10900)
    expect(plan!.totalInterest).toBeGreaterThan(0)
    expect(plan!.debtFreeDate.getTime()).toBeGreaterThan(
      new Date(2026, 11, 9).getTime(),
    )
  })

  it('paying more each month finishes sooner with less interest', () => {
    const slow = simulatePayoff(sample, 250)!
    const fast = simulatePayoff(sample, 600)!
    expect(fast.months).toBeLessThan(slow.months)
    expect(fast.totalInterest).toBeLessThan(slow.totalInterest)
  })

  it('returns null when payment cannot cover minimums', () => {
    expect(simulatePayoff(sample, 100)).toBeNull()
  })

  it('avalanche never costs more interest than snowball', () => {
    const debts: Debt[] = [
      { name: 'Small low APR', balance: 500, aprPercent: 3, minimumPayment: 25 },
      { name: 'Big high APR', balance: 5000, aprPercent: 24, minimumPayment: 120 },
    ]
    const avalanche = simulatePayoff(debts, 400, new Date(), 'avalanche')!
    const snowball = simulatePayoff(debts, 400, new Date(), 'snowball')!
    expect(avalanche.totalInterest).toBeLessThanOrEqual(snowball.totalInterest)
  })

  it('zero-APR debt clears in balance / payment months', () => {
    const plan = simulatePayoff(
      [{ name: 'Free', balance: 1200, aprPercent: 0, minimumPayment: 50 }],
      200,
    )!
    expect(plan.months).toBe(6)
    expect(plan.timeline[0]).toBe(1200)
    expect(plan.timeline[plan.timeline.length - 1]).toBe(0)
    expect(plan.timeline.length).toBe(7)
    expect(plan.totalInterest).toBe(0)
  })
})

describe('monthsToGoal', () => {
  it('rounds up partial months', () => {
    expect(monthsToGoal(3000, 100)).toBe(30)
    expect(monthsToGoal(3050, 100)).toBe(31)
  })
  it('needs a monthly amount', () => {
    expect(monthsToGoal(3000, 0)).toBeNull()
    expect(monthsToGoal(0, 100)).toBe(0)
  })
})

describe('milestones', () => {
  it('records when each debt clears, in order', () => {
    const plan = simulatePayoff(sample, 400)
    expect(plan).not.toBeNull()
    expect(plan!.milestones).toHaveLength(sample.length)
    expect(plan!.milestones[plan!.milestones.length - 1].month).toBe(plan!.months)
    const months = plan!.milestones.map((m) => m.month)
    expect([...months].sort((a, b) => a - b)).toEqual(months)
  })
})
