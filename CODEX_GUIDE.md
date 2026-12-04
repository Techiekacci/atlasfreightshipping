# AtlasFreightShipping: build guide for Codex

Codex's commands and settings change between versions. Where this guide names one, check the current Codex docs.

## Part 1: One-time setup

1. Install Node.js (LTS), Git and the Codex CLI.
2. Create a free project at supabase.com. From Project Settings, API, copy three things and keep them private: the project URL, the anon key and the service role key. The service role key is a master key. It goes only in `.env.local` and is used only in server code, never in browser code.
3. In Supabase, go to Authentication and turn **off** new user signups. Do this yourself in the dashboard. Accounts are created by the admin only.
4. Create the project folder and put the files in it:
```
atlasfreightshipping/
  AGENTS.md
  SPEC.md
  CODEX_GUIDE.md
  design/
    admin-dashboard.html
    atlas-screens.html
```
5. In that folder run:
```
git init
git add .
git commit -m "Add spec, rules and design references"
```
6. Start Codex inside the folder and choose its cautious approval mode, so it asks before editing files or running commands.

## Part 2: The routine for every step

1. `git checkout -b step-N-name`
2. Paste the step's prompt from Part 3.
3. Codex lists the files it plans to change. If the list includes anything outside the allowed list, say: "Remove those from the plan." Reply "go" only when the list is right.
4. When it finishes, run `git status` and `git diff`. If it touched files you didn't allow, run `git restore <file>` on them.
5. Run the checks listed for that step yourself.
6. If everything works: `git add .`, `git commit -m "Step N done"`, then `git checkout main` and `git merge step-N-name`.
7. If it's broken: don't ask Codex to patch the patch. Run `git checkout main` and `git branch -D step-N-name`, then retry with a narrower prompt.
8. Core flow check after every step from step 4 onward: admin creates an account, user logs in, user creates a receipt, the fee is deducted, the track page loads.

Prompt template (each step below follows it):
```
Read AGENTS.md and SPEC.md first.
Task: [one thing]
Allowed to change: [files or folders]
Do not touch: everything else, especially /design, AGENTS.md,
SPEC.md and existing migrations.
First list what you plan to change and wait for my "go".
If you need to change something outside the allowed list, stop and ask.
When done, report what changed and what you did not test.
```

## Part 3: The steps

### Step 1: Setup, database, security rules
```
Read AGENTS.md and SPEC.md first.
Task: Set up a Next.js (App Router, TypeScript) project in this
folder, connect Supabase, and create all tables from SPEC.md
section 11 as migration files, with Row Level Security enabled on
every table. Existing files (AGENTS.md, SPEC.md, /design) must stay
untouched. Put keys in .env.local and add .env.local to .gitignore.
Add an .env.example with empty values.
Allowed to change: package.json, config files, /src, /supabase,
.gitignore, .env.example.
Do not build any screens or features.
First list what you plan to change and wait for my "go".
```
Check: `npm run dev` runs. Every table exists in Supabase. RLS is on for all of them. A logged-out request cannot read the users table.

### Step 2: Login, signup lead form, admin creates accounts
```
Task: Build (a) login with email and password, (b) the signup
lead form that only saves a row in signup_requests and shows the
popup "Contact support for further account creation process.",
(c) forced password change on first login, (d) a server-only admin
route to create an account with name, email, temporary password and
starting balance. The starting balance must be written as an
admin_credit entry in balance_transactions, in the same transaction
as the account creation. Check the user's role on the server for
every admin request. Match the look of /design/atlas-screens.html
(signup, admin create account) and the tokens in SPEC.md section 13.
Allowed to change: /src/app/(auth), /src/app/admin/create-account,
/src/lib, /supabase/migrations (new files only).
```
Before this step, create your own first super admin: sign up a user in the Supabase dashboard, then set that user's `role` to `super_admin` in the users table. Check: the signup form creates no account. Your admin can create a user. That user logs in and is forced to change the password. The balance shows and the ledger has one entry.

### Step 3: Audit log and admin safeguards
```
Task: Build the audit log and safeguards from SPEC.md section 10.
The audit_log table must be append-only at the database level
(no update or delete for anyone, including super admin, enforced by
a trigger or permissions). Add a server helper that records every
admin action with old and new values. Add confirmation dialogs for
risky actions and require a note on every credit, debit or refund.
Add two-factor login for admin accounts using Supabase MFA.
Allowed to change: /src/lib/audit, /src/app/admin, /supabase/migrations
(new files only).
```
Check: try to edit or delete an audit row in the Supabase SQL editor. It must fail. Creating an account now adds an audit row.

### Step 4: Receipt, shipment, fee, QR, ticket
```
Task: Build the New receipt page and the ticket. On submit the
server runs one database transaction: check balance, save receipt,
deduct the fee (a setting, default 10000), add a shipment_fee
ledger entry, create the shipment, generate a tracking number
(format AFS-XXXXXXXX), add the first shipment_updates row. If any
step fails nothing is saved. Block double submits. Upload the
package photo to Supabase Storage with a size and file type limit.
Generate the QR code for /track/<tracking number>. Ticket page is
printable. Copy the layout from /design/atlas-screens.html.
Allowed to change: /src/app/receipts, /src/app/ticket, /src/lib,
/supabase/migrations (new files only).
```
Check: a user with ₦15,000 can create one shipment, balance becomes ₦5,000, and a second attempt is refused. Clicking submit twice fast creates only one shipment.

### Step 5: Track page, stages, dashboards
```
Task: Build the public track page, the stage rules from SPEC.md
section 6 and the user dashboard. Stages move forward only, no
skipping. Only the In transit location is editable, and only while
In transit. Enforce this on the server. Every change adds a
shipment_updates row. The track page must never show the fields
listed as private in SPEC.md section 7. Copy the layouts from
/design/atlas-screens.html (track, dashboard, update modal).
Allowed to change: /src/app/track, /src/app/dashboard, /src/lib.
```
Check: try to skip a stage, go backwards, or edit the destination. Each must be refused. Open the track page logged out and confirm no phone numbers, fee or declared value appear.

### Step 6: Top-ups with manual approval
```
Task: Build the user top-up flow and the admin Top-ups page with
manual approval, from SPEC.md section 8. Crediting must happen once
per top-up even if approve is clicked twice. Every approval writes
a topup ledger entry and an audit row. Copy the layouts from /design.
Allowed to change: /src/app/dashboard/topup, /src/app/admin/topups,
/src/lib, /supabase/migrations (new files only).
```
Check: approve the same top-up twice and confirm the balance rises only once.

### Step 7: Admin monitoring and the rest
Do this as several small tasks, one prompt each, in this order: Overview from `/design/admin-dashboard.html`, Users, Shipments, Receipts, Transactions, Signup requests, Alerts, Live activity, Pricing and rules, then the Support role. Use the same template for each, with the allowed folder set to that page only.

## Part 4: When Codex goes off-script

- It touched extra files: `git restore` them, then say "You went outside the task. Redo only what I asked, in the allowed files."
- It "cleaned up" or "refactored" something: restore and repeat the instruction above.
- It added a library you didn't mention: ask why, and remove it if the task doesn't need it.
- It edited an old migration: restore the file. Fixes go in a new migration.
- It changed `AGENTS.md`, `SPEC.md` or `/design`: restore them. Only you change those.

## Part 5: Before real money

- Use test data only until the full flow passes every check above.
- Confirm the Nigerian rules on holding prepaid balances and accepting crypto.
- Rotate the Supabase keys if one was ever pasted into chat or committed.
- Back up the database before the first real user.
