# AtlasFreightShipping: design index

Two prototype files hold every screen. Open them in a browser. Each screen is a link in the top bar (atlas-screens.html) or a sidebar item (admin-dashboard.html). They use sample data and save nothing. They are visual references only: copy the layout, spacing, colors and behavior, not the code.

Tokens: orange #F04A12, yellow #F5C04A, white backgrounds, near-black #111, borders #E8E8E8, font Manrope, light mode only. Status colors: Pending gray, Picked up yellow, In transit blue #3B82F6, Out for delivery orange, Delivered green #1E9E5A.

## design/atlas-screens.html (public and user screens)
| Screen | Where to find it |
|---|---|
| Home | Home |
| Login (wrong password, disabled, too many attempts, session expired) | Login, use the preview menu |
| Change password (forced on first login) | Change password |
| Admin login and two-factor code | Admin login |
| Public track page | Track |
| Tracking number not found | Tracking not found |
| Page not found, Error page | Page not found, Error |
| Sign up lead form and the support popup | Sign up |
| Contact support | Contact support |
| User dashboard and shipments list | Dashboard |
| Update shipment popup (all five stage states) | Dashboard, Update, then the preview menu |
| Top-up popup | Dashboard, Top up |
| Top-up payment (local and crypto) | Top-up payment |
| Balance and top-up history | Balance history |
| New receipt, and the low-balance blocked state | New receipt, Preview low balance |
| Ticket with QR code | Ticket |
| My receipts | My receipts |
| Account | Account |
| Empty states and loading skeleton | Empty states |
| Admin create account (simple version) | Admin: create account |

## design/admin-dashboard.html (admin area)
| Screen | Where to find it |
|---|---|
| Overview | Overview |
| Live activity, Alerts | Monitor group |
| Users, User detail with tabs, user actions panel | Users, then a row, then Full profile |
| Shipments, override panel with history | Shipments, then a row |
| Receipts, receipt detail panel | Receipts, then a row |
| Top-ups queue, proof panel, approve and reject | Top-ups |
| Transactions, credit, debit and refund popup | Transactions |
| Signup requests, create account from request | Signup requests |
| Create account (full page) | Create account button |
| Pricing and rules | Control group |
| Admin team | Control group |
| Audit log (read-only, expandable rows) | Control group |
| Security (two-factor, sessions, failed logins) | System group |
| Settings (own account, change password) | System group |
| Confirmation dialog, toast messages | Used across the admin screens |
| Support role view | Sidebar, Preview as, Support |

## Behavior to copy
- Stages move forward only. Only the In transit location is editable. Pending, Picked up, Out for delivery and Delivered locations are locked.
- Every admin balance change needs a note. Changes of NGN 100,000 or more ask for the password again.
- Risky admin actions (deactivate, delete, void, cancel) open a confirmation dialog and ask for a reason.
- Support cannot see Pricing and rules, Admin team, Audit log or Security. It cannot credit, debit, override shipments, or void and reissue receipts. It can approve and reject top-ups and mark signup requests as contacted.
- The track page never shows sender phone or address, receiver phone or full address, declared value, fee or receipt number.

## Not designed yet (build with the existing patterns)
- Terms and privacy pages (need real wording)
- Map view for shipments
- Per-component loading states beyond the skeleton on the Empty states screen
