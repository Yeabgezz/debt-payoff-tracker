# Debt Payoff Tracker

A small personal project in React + TypeScript: see when debts would be
paid off, compare strategies, and track an emergency-fund goal alongside.

**Sample data only in this repo.** The app starts with made-up debts.
Anything you type is saved only in your own browser's local storage —
never sent anywhere, never committed here.

## What it does

- Add, edit, and remove debts (name, balance, APR, minimum payment)
- Monthly payment → debt-free date, months, and total interest
- Avalanche (highest APR first) vs snowball (smallest balance first)
- Balance-over-time chart
- Milestones: the month each debt clears
- Emergency-fund goal: when you would reach it, before or after debt-free
- Reset back to the sample debts any time
- Copy a plain-text plan summary
- Freedom-date countdown: days until debt-free, up top
- Your plan vs minimums only: interest and months saved
- What the debt costs per day in interest, in plain words

## Run it

```bash
npm install
npm run dev
```

## Test it

```bash
npm test -- --run
```

## Status

Finished v1: payoff plan, strategy comparison, chart, milestones,
emergency-fund goal, and what-if — all with sample data in the repo and
real numbers only ever in your own browser.
