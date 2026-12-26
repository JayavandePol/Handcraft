# Design and business logic

## Ten minutes before building
What is worth stealing or breaking? Who would want to: a stranger, a customer, another tenant, a former employee, a bot? For each entry point: pretend, change, deny it happened, read what should not be read, overload, gain rights. Write down the few that matter and what stops them.

## Logic that gets abused
- Steps happen in order; skipping or replaying one fails.
- **Races**: stock, seats, coupons, credit, invites. One atomic statement or a lock with a transaction, not check-then-write. Test with parallel requests.
- Idempotency key for anything that pays, orders or sends.
- Negative, zero, huge and fractional numbers. Money in integers or decimals, never floats.
- Limits per user and in total.
- Cancel, refund, downgrade and delete take back every right that was given.
- Export, import, search and notifications follow the same rights as the screen.
- Irreversible actions: confirm, and sign in again when the damage is large.
