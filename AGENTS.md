# AGENTS.md

Read SPEC.md before every task. It is the source of truth.

## Working rules: don't break what already works

1. Change only what the task asks for. No refactoring, renaming or cleanup of unrelated code.
2. Before editing, read the files involved and list the files you plan to change. If the fix needs other files, stop and ask.
3. Never delete or rewrite a working file or feature. If a bigger change is needed, explain why and wait for approval.
4. These areas need explicit approval before any edit: login and role checks, balance and fee deduction, the balance ledger, the audit log, database security policies, tracking number and QR generation, design tokens.
5. Database changes go in new migrations only. Never edit an old migration or delete data.
6. Don't add or upgrade dependencies without saying so first.
7. After every change, run build, lint and tests. If your change broke something, fix it before reporting done.
8. When fixing a bug, add a test that would have caught it.
9. Keep the core flow working at all times: admin creates an account, user logs in, user creates a receipt, the fee is deducted, the track page loads. Check it after every task.
10. One commit per task. Commit before starting a new fix so it can be undone.
11. End every task with a short report: what changed, what was checked, what was not tested.
