# AtlasFreightShipping: master prompt for Codex

How to use: paste everything inside the fenced block below as your first message in Codex, from the project root. After that, you only type "next" (or a correction) at the end of each phase. The prompt tells Codex to stop after every phase. Do the git routine from CODEX_GUIDE.md between phases.

```
You are building AtlasFreightShipping from start to finish, one phase
at a time.

READ FIRST (in this order, fully): AGENTS.md, SPEC.md, then the UI
references design/admin-dashboard.html and design/atlas-screens.html.
AGENTS.md rules apply to everything below. SPEC.md is the source of
truth for behavior. If this prompt and SPEC.md disagree, stop and ask.
Never edit AGENTS.md, SPEC.md or anything in /design.

## HOW TO WORK (strict)
1. Work in the phases listed below, in order. Do ONE phase at a time.
2. At the start of a phase, list the files you will create or change
   and wait for my "go".
3. Build only what that phase lists. No extra features, no refactors
   of earlier phases, no new dependencies without telling me first.
4. At the end of a phase: run build, lint and tests, then STOP and
   report: what you built, what you checked, what you did not test,
   and the manual checks I should run. Do not start the next phase
   until I say "next".
5. Do not commit or merge. I handle git. Suggest a commit message.
6. Protected areas (login and role checks, balance and ledger, audit
   log, RLS policies, tracking number and QR, design tokens): never
   change them after their phase without my explicit approval.
7. If anything is unclear or missing (copy, photos, keys), ask. Do
   not guess and do not invent features.
8. Database changes: new migration files only. Never edit an old one.

## PRODUCT IN ONE PARAGRAPH
Users get accounts only from the admin (public signup is a lead form).
A user fills a receipt, pays a flat NGN 10,000 fee from a prepaid
balance, and gets a ticket with a QR code and a tracking number
(format AFS-XXXXXXXX). The public track page shows the shipment. The
user moves their own shipment forward through Pending, Picked up, In
transit, Out for delivery, Delivered (forward only), and can edit the
location only while In transit. The admin has full control with an
audit trail. Top-ups are Local or Crypto with manual admin approval
first. Behavior details: SPEC.md sections 4 to 10.

## GLOBAL DESIGN SYSTEM (apply to every screen)
- Brand: orange #F04A12 (primary actions, active states), yellow
  #F5C04A (badges, accents), white backgrounds, near-black #111 text
  and secondary buttons. NO navy anywhere. Light mode only.
- Page and card backgrounds white. Cards: 1px #E8E8E8 border, radius
  14 to 18px. Buttons and inputs: radius 8px. Pills: fully round.
  Soft or no shadows.
- Font: Manrope. Sentence case. Plain, specific button text ("Save
  update", not "Submit").
- Status colors: Pending gray, Picked up yellow, In transit blue
  #3B82F6, Out for delivery orange, Delivered green #1E9E5A.
- Mobile first. Everything works at 360px wide. Wide tables become
  stacked cards on mobile. Touch targets at least 40px.
- Every screen needs loading, empty and error states. An empty state
  says what to do next. Errors say what went wrong and how to fix it.
- Visible keyboard focus. Labels on all inputs. Forms keep what the
  user typed after an error.
- Admin shell: copy design/admin-dashboard.html exactly: white
  sidebar with the groups Monitor, Manage, Control, System, count
  badges, admin profile at the bottom, top bar with search pill and
  Create account button, slide-out drawer on mobile.
- Public and user pages: stacked white cards in one centered column
  (max about 880px), copied from design/atlas-screens.html.
- Shipment lists everywhere use the route-line row from
  design/atlas-screens.html: tracking number, status chip, ETA chip,
  origin to current to destination line, actions at the right.
- Reuse components. Build a small shared set first (Button, Input,
  Card, Badge, Modal, Tabs, Table-to-cards, Toast, ConfirmDialog,
  EmptyState, RouteRow, Timeline, AdminShell) and use them everywhere.

## PHASES

### Phase 1: Foundation
Next.js (App Router, TypeScript), Supabase connection, all tables
from SPEC.md section 11 as migrations, RLS on every table, shared
component set above, design tokens, AdminShell, .env.example.
Keys only in .env.local (gitignored). Service role key only in server
code. Tell me which Supabase auth setting I must switch off by hand.

### Phase 2: Access and accounts
Screens:
- Login: one centered card, logo on top, email and password, orange
  button, a calm message for disabled accounts and wrong passwords,
  a line "Don't have an account? Request access" linking to Sign up.
- Sign up (lead form): name, phone, email, optional message. Saves a
  signup_requests row only. Shows the popup "Contact support for
  further account creation process." Rate-limit it.
- Change password (forced on first login): centered card, new
  password with strength hint, confirm field, blocks the rest of the
  app until done.
- Admin login: separate hidden route, same card style, then a
  six-digit two-factor code screen (Supabase MFA). noindex.
- Admin Create account: inside AdminShell. Card form: name, email,
  temporary password (with show and generate buttons), starting
  balance, "Ask the user to change password on first login" checked.
  Balance is written as an admin_credit ledger entry in the same
  transaction as the account. Success popup shows the email and
  reminds the admin to share the password safely.
- Account page (user): name, email, change password.
Server-side role checks on every protected route and action.

### Phase 3: Audit log and safeguards
Append-only audit_log enforced in the database. A server helper
that records every admin action with old and new values. Audit log
screen inside AdminShell: table with filters (admin, action type,
date range), columns when, who, action, target, old to new, and a
row-expand for full detail. ConfirmDialog for risky actions (delete,
void, large balance change, deactivate) with optional password
re-entry. Required note on every credit, debit and refund. Security
screen: two-factor setup, active sessions with sign-out, failed
logins list. Settings screen: simple page with account details.

### Phase 4: Receipt, shipment, ticket
Screens:
- New receipt: single column of cards in this order: Sender,
  Receiver, Package (items, weight, declared value, origin,
  destination, photo upload with preview), Fee summary (fee, balance,
  balance after) and one orange button "Submit and pay NGN 10,000
  from balance". If balance is below the fee, replace the button with
  a blocked card: "Your balance is too low. Top up to continue." and
  a Top up button.
- Ticket: two-part card, receipt details on the left, tracking
  number and QR on the right with a dashed divider (stacked on
  mobile). Buttons: Print or save as PDF, Back to dashboard. Print
  styles hide everything except the ticket.
- My receipts: list of past receipts as cards (receipt number, date,
  receiver, status, fee) linking to each ticket, with search.
Server does the single-transaction flow from SPEC.md section 5. Block
double submits. Photo upload has a size and file-type limit.

### Phase 5: Track page, stages, dashboard
Screens:
- Home page: hero with a large headline, one line of support text,
  and a tracking card (tracking number input and a black button),
  then a "How it works" row of three steps (Get an account from our
  team, Create a receipt, Track with the QR code), then an image
  collage (one tall and two stacked rounded images, placeholders
  until I supply photos in /public/images), then a footer with a
  Contact support link. White background, orange accents, large
  light-weight headline.
- Track page: copy the stacked-card layout: search card, header card
  with status badge and Ticket and Print buttons, delivery progress
  bar (five stages), timeline with a "Current" tag, tracking
  information card, package card, route and masked receiver cards,
  help card. Never show private fields (SPEC.md section 7). "Not
  found" state with a friendly message and the search box.
- User dashboard: orange balance card with Top up and New receipt
  buttons, filter bar (search, status), shipments list using the
  route-line row, per-row Update and Track buttons, top-up history
  card below. Update modal: "Move to stage" menu and a location
  field that is editable only while In transit. Delivered shipments
  show a disabled "Locked" button.
Server enforces stage rules from SPEC.md section 6. Every change
adds a shipment_updates row.

### Phase 6: Money
Screens:
- Top-up modal: Local or Crypto segmented control, amount, minimum
  shown, Continue.
- Top-up payment screen: for Local show the bank details from
  settings with a copy button; for Crypto show the wallet address,
  network and a copy button; both have a reference or transaction
  hash field, proof upload, and a "I have paid" button. After that,
  a status card: Pending approval.
- Balance and top-up history: full-page list with status badges
  (Pending, Completed, Failed, Expired) and a ledger tab showing
  top-ups and shipment fees.
- Admin Top-ups: approval queue as a table (cards on mobile): user,
  amount, method, reference, proof thumbnail, submitted time, with
  Approve and Reject buttons. Clicking a row opens a side panel with
  the proof image. Approve is idempotent, writes a ledger entry and
  an audit row. Reject needs a reason.
- Admin Transactions: ledger table with filters (user, type, date),
  and a Credit, debit or refund modal with required note and a
  ConfirmDialog.

### Phase 7: Admin management screens
All inside AdminShell, same patterns, built one at a time:
- Overview: from design/admin-dashboard.html, real data.
- Users: table (name, email, balance, status, last login) with
  search and filters. User detail page: header card with balance and
  actions (Credit, Debit, Reset password, Force logout, Deactivate),
  tabs for Shipments, Receipts, Ledger and Activity.
- Shipments: route-line list with filters (status, user, date).
  Detail page: timeline, all fields editable by admin including
  locked ones, move stage forward or back, cancel, delete (soft).
  Every change shows a note field and is audited.
- Receipts: table with view, void and reissue, download ticket.
- Signup requests: list with status (New, Contacted) and a "Create
  account from request" button that opens Create account prefilled.
- Alerts and Live activity: from design/admin-dashboard.html, real
  data per SPEC.md section 9 (scheduled job for alerts, Supabase
  Realtime for the feed).
- Pricing and rules: form cards for shipping fee, minimum top-up,
  payment details (bank, wallet addresses), alert thresholds. Saving
  asks for confirmation and writes an audit row.
- Admin team: list of admin and Support accounts, Add admin, role
  selector (Support has limited access per SPEC.md section 3).

### Phase 8: Polish and hardening
Not-found and error pages, accessibility pass, mobile pass on every
screen, rate limits, security review against SPEC.md section 12 and
the safeguards in section 10, and a final end-to-end test of the core
flow. Then give me a launch checklist: what is still manual, what to
back up, and what to confirm legally before real money.

## START
Begin with Phase 1. List the files you plan to create and wait for
my "go".
```

## Notes for you

- Still do the git routine from CODEX_GUIDE.md between phases: branch, review `git diff`, run the checks, commit, merge.
- Phases are large. If one is too much for a single run, tell Codex: "Split this phase into smaller tasks and do the first one only."
- Put real photos in `/public/images` before Phase 5, or the home page keeps placeholders.
- Before Phase 6, decide your bank details and wallet addresses so they can go in the Pricing and rules settings.
- Before Phase 2, create your first super admin by hand in Supabase (see CODEX_GUIDE.md).
