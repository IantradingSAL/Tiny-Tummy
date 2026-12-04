---
title: "Tiny Tummy — Specification (Cahier des charges)"
version: "V1.3"
date: "01/12/2026"
lang: en
---

# Tiny Tummy — Specification / System protocol

**Version V1.3 — 01/12/2026** · replaces V1.2 of 18/11/2026

This document describes, in plain words, **how the Tiny Tummy platform works
from end to end**: the public website, the Family Portal and the operations
dashboard — who does what, where the data goes, and which rules the system
enforces. It complements the built-in help (the **Ask me** button on every page),
which explains each page as you use it.

## Version tracking

| Version | Period | Go-live date |
|---|---|---|
| V1.0 | reference version (platform launch) | 28/08/2026 |
| V1.1 | 01/11/2026 – 18/11/2026 | 18/11/2026 |
| V1.2 | 18/11/2026 – 30/11/2026 — dashboard working tools, full activity trace, invoice scanning, supplier file, roles & page access, GDPR for children's names | 18/11/2026 |
| V1.3 | 01/12/2026 — online store connected: Shopify orders, customers and products in the dashboard; online orders sent automatically to Orders; Buy online on the website | 01/12/2026 |

No change was recorded in September and October 2026. **Numbering.** One
version per month that contains changes (V1.2, V1.3…); a new set of modules
opens a major version (V2.0). The latest version is always the one offered in
the dashboard (System → *Cahier des charges*); every earlier version stays
available there and can be made the current one again (see Part C).

The dated detail of each version is in the appendix (**Version history**).
Only lasting changes to the system are listed there: one-off corrections (a
particular order, customer or invoice) are not.

---

# Part A — What changed since V1.0 (28/08/2026)

**New in V1.3 — online store (Shopify)**

- **The online store is connected to the dashboard**: the orders, customers
  and products of the Shopify store (tinytummylb.com) are synced every 30
  minutes into a new page, *Sales → Shopify Store*, with List views,
  filters, totals and CSV (01/12/2026, #16).
- **Protected access**: the page needs the permission *Shopify store* and a
  staff access code; the data is read-only and stays on the server
  (01/12/2026, #16).
- **Ask me** answers Shopify questions: orders today, to fulfil, customers,
  products out of stock, one order by its number (01/12/2026, #16).
- **Online orders go straight to the kitchen pipeline**: Shopify tells the
  server the moment an order is placed, and the order appears in *Sales →
  Orders* awaiting confirmation, its items mapped to the recipes, with a
  sound, a pop-up and a desktop alert (01/12/2026, #17).
- **Each Shopify product is linked to its recipe** (Recipes · BOM), or a
  recipe is created from it in one click (01/12/2026, #17); since
  01/12/2026 every active product is linked automatically (#18).
- **Family accounts and a doctor directory**: parents add their children,
  find an approved doctor by name, area or distance, contact them by
  WhatsApp or phone and share a child's record; doctors have their own space
  with their patients and add notes, growth, vaccines and allergies
  (01/12/2026, #24).
- **A professional child record**: WHO growth charts with percentiles,
  structured allergies and conditions from pick-lists, visits with notes and
  calendar files, vaccines, milestones and a doctor dashboard (02/12/2026, #30).
- **Analytics**: sales dashboard, customer lifetime value (LTV) and
  acquisition cost (CAC), product costing and monthly P&L, VAT, numbered tax
  invoices with a customer form for invoice details, and a full printable
  report (01/12/2026, #25).
- **Invoices paid by card**: each tax invoice has a pay link to send by
  WhatsApp; the customer pays by card on the secure page of MontyPay (the
  licensed payment provider) and the invoice turns *paid* by itself; money
  received another way is marked paid by hand (04/12/2026, #33).
- **Finance (the books)**: a new Money → Finance page: fiscal year and
  document numbering set in the dashboard, invoices, credit notes (full or
  partial, VAT reversed), corrections (credit note + new invoice with the
  same data), proformas, part payments, collections with email reminders,
  double-entry journal with ledger, trial balance, P&L, balance sheet and VAT
  return, month close and lock, payroll with NSSF, and performance ratios
  (04/12/2026, #33).
- **Customer page and statement of account**: Finance → Customers shows
  what each customer was invoiced, paid and still owes, with unused
  credits (money paid in advance) that can be applied to invoices, and a
  statement of account with running balance for any period, to print or
  email; NSSF shares can be a % of the salary or a flat amount
  (04/12/2026, #33).
- **Online-store orders count as invoices**: every order not cancelled
  appears in Finance as an invoice with the order number, on the customer
  page and statement; paid orders are settled, pending ones are still to
  collect; a tax invoice with a TT number can be issued from an order
  (04/12/2026, #34).
- **Customer number**: each customer has a permanent number (CU-000001…),
  shown in Customers, on statements and printed invoices, and searchable
  (04/12/2026, #35).
- **Professional documents**: invoices, credit notes, proformas and
  statements carry the logo in one branded layout, with an Amount due box
  and a payment stamp (04/12/2026, #35).
- **Buy online on the website**: the menu shows the store's live products
  with prices and a *Buy online* button to the Shopify checkout; WhatsApp
  stays available (01/12/2026, #17).

**New in V1.2 — working in the dashboard**

- **Every click is recorded**: each click, each field changed and each page
  opened is written to the Activity Log with the person, date and time
  (18/11/2026).
- **A list view and filters on every page**, with sortable columns, a row
  count and CSV export; more filters on Inventory (18/11/2026).
- **Saved views**: any combination of filters can be named, re-applied in one
  click and made the default of its page (18/11/2026).
- **Start page**: each person chooses the page the dashboard opens on
  (18/11/2026).
- **Menu** reorganised: groups that fold, favourites per person, *Find a
  page* (Ctrl K), only the pages the person may open (18/11/2026).

**Website**

- New design on every public page: brand logo in the header and footer,
  line icons, mobile-friendly layout (13/11/2026, #5).
- Home page: *Family portal* section and button (13/11/2026, #7).
- **Ask me** assistant on every page (first named *Help*): explains the page
  and answers questions, with WhatsApp as a fallback (13/11/2026, #8;
  renamed 18/11/2026).
- One contact number everywhere: +961 70 341 002 (13/11/2026, #10).

**Family Portal (new)**

- A *carnet de santé* for every child, linked to the kitchen: food diary with
  ingredients and batch lot, foods tried, feeding stages, growth, photo album,
  vaccines and doctor notes (13/11/2026, #5).
- Private doctor link per child, expiring and revocable (13/11/2026, #5–#6).
- Pink theme for a girl, blue for a boy (13/11/2026, #9).

**Operations dashboard**

- Orders: stage board (Placed → Delivered), kanban and list views; kitchen
  steps assigned automatically when an order is confirmed (13/11/2026, #1).
- Dispatch & delivery: least-busy agent suggested, one-tap dispatch, agent
  roster (13/11/2026, #2).
- Inventory: needs-attention list and automatic reorder below minimum
  (13/11/2026, #3).
- Inventory: **stock ledger** of every movement (received, used by an
  order, count ±, written off) with date, lot, order, person and cost;
  **List** view with stock counts typed in, and a consumption **Report**
  by item, order, person, day or month (18/11/2026).
- Allergy **STOP** alert when an order contains one of the child's allergies
  (13/11/2026, #5).
- Team & Access redesign; same design on every dashboard page (13/11/2026,
  #1, #4).
- **Cahier des charges** in the dashboard (System group), French and
  English, version in force and every earlier version, in cards or list
  view, for the people given access (18/11/2026).
- **Ask me** for staff: answers questions on the live operation (my orders,
  delivered today, what to prepare, a client, an item, an order number) and
  opens the right page, order, client or item (18/11/2026).

**New in V1.2 — receiving, suppliers, access (18/11/2026, #11)**

- **Scan the supplier's invoice** when the goods arrive (photo or PDF): the
  invoice form fills itself in — supplier, number, dates, every line with
  quantity, cost, lot and expiry — and posting puts everything into stock.
- **Many lines at once**: one invoice number for all its items, typed in a
  table or pasted from Excel or a list; items picked from a drop-down of the
  existing items, so the same item is never created twice (*Carot* is
  received as *Carrots*); a truly new item is created after confirmation.
- **Put-away location filled automatically** for every lot received.
- **A file per supplier**: statement of account with running balance,
  payments (also partial), invoices, items supplied with price changes,
  details, ageing; printable statement.
- **Team & Access**: roles can be created; access to each page by role and
  by person (new pages appear automatically); per-person permissions.

**Security / data**

- Family data separated per family in the database; staff-only data can no
  longer be read by a signed-in parent (13/11/2026, #6).
- **Children's names (GDPR)**: shown only to people given access *and* who
  signed the confidentiality agreement; everyone else sees a code; allergies
  stay visible for food safety (18/11/2026, #11).

---

# Part B — The system today (V1.3)

## 1. What the system is

One platform with three faces, all served as static web pages, with data,
sign-in and file storage at Supabase (Postgres + Auth + Storage):

- **Public website** — Home, Menu, Why Us, How It Works, Contact. Ordering
  goes through WhatsApp.
- **Online store** — the Shopify shop (tinytummylb.com), where customers
  order and pay online; its orders, customers and products are read by the
  dashboard (section 12).
- **Family Portal** — the parents' space: each child's food and growth
  record, shared with their doctor.
- **Operations dashboard** — the staff's tool for the whole business: orders,
  kitchen, recipes, stock, purchasing, delivery, quality (ISO 22000),
  complaints, team and access.

The dashboard's own records (orders, kitchen, recipes, stock…) are kept in the
browser until its database tables are connected; the online store's data is
kept on the server (section 12). The dashboard starts without sample activity:
only the set-up (recipes, ingredients, lots, suppliers, team, roles, ISO
checklist, programs, delivery agents) is present.

## 2. Public website

- **Menu**: purees (6 months +), finger food (7 months +) and cakes, with
  category filters. The products, prices, photos and availability are those of
  the online store (Shopify), read live; if it cannot be reached, the built-in
  catalogue is shown. A product without a price simply shows no price.
- **Ordering**: **Buy online** on each product — straight to the Shopify
  checkout for a product with one option, to its product page to choose the
  option otherwise; *Sold out* when unavailable — or through WhatsApp. Order
  before 3:00 PM for next-day delivery, everywhere in Lebanon except Sundays.
  An order paid online reaches the dashboard by itself (section 12).
- **Look**: the online store's colours (navy and green) and font (Poppins).
  *As seen on Shark Tank* opens the Shark Tank Lebanon episode on YouTube
  (home page badge and band, Why Us).
- **Ask me** button on every page: explains the page and answers common
  questions; anything else is sent to WhatsApp.
- A discreet *Staff dashboard* link in the footer; the dashboard is useless
  without a staff login.
- **Pay an invoice** (`pay.html`, reached only from a pay link, not
  indexed): shows the invoice and a *Pay by card* button (section 13).

## 3. Family Portal

- A parent signs in (phone code in production) and sees **only their own
  family**. One profile per child: age, birth date, allergies, diet notes,
  doctor, photo; pink theme for a girl, blue for a boy.
- **Food diary**: every order for the child by month; each product shows its
  ingredients, quantity per portion and **batch lot**, with allergy flags.
- **Foods tried**: built automatically from delivered meals, with the date of
  first taste.
- **Feeding stages**: a *Bravo!* message at 6, 7, 9, 12, 18, 24 and 36 months
  with what to start next and suitable products (allergen-free for the child).
- **Growth**: weight and height with charts by age; monthly photo album
  (photos compressed in the browser, stored privately per family).
- **Vaccines & visits** with reminders; **doctor notes**.
- **Doctor access**: a private link per child (copy, WhatsApp, email,
  revoke). The doctor reads the record and adds notes and vaccines, which
  become reminders for the family. The link is random, stored only as a hash,
  expires and can be revoked at any time; the doctor needs no account.

### 3 bis. Family accounts and the doctor directory

- **Accounts** (`family.html` for parents, `doctor.html` for doctors): email
  and password, with a reset link by email, or *Continue with Google* (sign
  in and create the account in one step; a new doctor fills the profile form).
  A parent's empty details are filled automatically: the name from Google, the
  mobile and area from their own customer record in the online store (matched
  by their confirmed email); what the parent typed is never overwritten. Each person works from any
  device; the data is kept on the server (Supabase), not in the browser.
- **Parents** add each child (name, birth date, sex, allergies, health
  conditions, notes) and see only their own children.
- **Doctors** sign up with their specialty, clinic, area, optional clinic
  location, phone, WhatsApp and licence number. They stay *pending* until
  Tiny Tummy approves them in the dashboard (*Doctors*); only approved
  doctors appear in the directory.
- **Finding a doctor**: by name, clinic or specialty, by area, or *Near me*
  (the phone's location), sorted by distance from the clinic pin or, without
  a pin, from the centre of the doctor's area.
- **Contacting a doctor**: on every doctor card, *WhatsApp* (message),
  *WhatsApp call* (opens the chat, where the parent taps the call icon) and
  *Call* (phone). Doctors reach the parent the same way from the child's
  record.
- **Sharing**: the parent shares a child with an approved doctor and can stop
  sharing at any time. The doctor then sees the child in *My patients*, reads
  the record and adds notes, growth and vaccines and updates allergies; the
  parent sees all of it on the child's profile. Every allergy change is
  kept with who made it and when.
- **Protection**: these rules are enforced in the database (row-level
  security): a parent never sees another family, a doctor sees only the
  children shared with them and only while approved, and cannot change a
  child's name or birth date. Database: `supabase/schema7_care.sql` and
  `supabase/schema9_care_clinical.sql`.

### 3 ter. The child's record (Family portal and doctor space)

Both pages share the look of the Family Portal demo: navy top bar, a hero card
per child (pink for a girl, blue for a boy), pill tabs and figure cards.

- **Family portal**: child switcher at the top; hero with age (in months and
  days, plus the corrected age for a premature baby), birth details, active
  allergies, *Share with doctor* and *Order on WhatsApp* (with the child's
  allergies). Banners for the next visit (*Add to calendar*) and vaccines due
  or overdue. Tabs: *Overview* (latest weight and height with percentile,
  next visit, vaccines due, feeding stage, weight chart, latest from the
  doctor), *Growth*, *Health* (allergies, intolerances, conditions,
  medications, vaccines), *Visits & notes*, *Milestones*, *Doctors* (contact,
  stop sharing), *Profile*.
- **Doctor space — dashboard**: today's visits and the next 7 days (with
  *Start*, *Chart* and a WhatsApp reminder to the parent), patients with
  overdue vaccines, and the patient list (search by child, parent, phone or
  allergy; filters by age band, allergies, overdue vaccines, no visit
  scheduled; sort by name, age, last and next visit).
- **Doctor space — chart**: hero with a severe-allergy alert, parent contact
  buttons, *Schedule visit*, *Record visit*, *Print summary*; tabs *Summary*,
  *Growth*, *Allergies & conditions*, *Visits*, *Vaccines*, *Milestones*,
  *Notes*, *Profile* (birth details: weeks of pregnancy, weight, length, blood
  type).
- **Growth**: WHO Child Growth Standards 0–5 years (weight, length/height,
  head circumference and BMI for age, by sex), percentile curves P3, P15, P50,
  P85, P97, the child's points with percentile and z-score on hover, a table
  of every measurement with percentiles, velocity (g/day, cm/month, change of
  z) and flags beyond ±2 and ±3 z. Below 37 weeks at birth the age is
  corrected until 24 months. Reference data: `js/who-lms.js`.
- **Pick-lists**: allergens, intolerances, conditions, medications,
  reactions, visit types and diagnoses come from drop-down lists; *Other*
  types a new item, which a doctor can keep in their own list (*My
  pick-lists*), shown first next time. Each entry has a severity, reaction,
  details or dose, a start date and can be marked resolved.
- **Consultation workspace** (*Record visit*): full screen, numbered
  sections, the child's allergies, medications, last growth and last visit
  alongside; visit types, complaints and diagnoses by multiple choice (chips,
  plus *Other*, kept in the doctor's list); one-tap phrases for the
  examination and the plan; *Dictate* on every text box (speech to text in
  English, French or Arabic, in Chrome, Edge or Safari); voice notes recorded,
  kept privately (only the child's doctors can play them) and transcribed into
  the chosen section; live WHO percentiles and a fever flag as the vitals are
  typed; next visit in one tap (1 week to 3 months or a date). Allergies,
  conditions and medications can be added several at a time.
- **Visits**: the doctor schedules a visit (date, time, length, type,
  reason) and records it (vitals: weight, length, head, temperature, heart and
  breathing rate, oxygen saturation; complaint, examination, diagnosis, plan);
  the measurements go into the growth chart. The family sees the visit and the
  plan, and downloads a calendar file with a reminder.
- **Vaccines**: due and given dates with status (given, due soon, overdue,
  planned); a suggested schedule the doctor ticks and dates from the birth
  date (adjusted to their protocol; nothing is added without their choice).
- **Milestones**: about 35 development milestones from 2 months to 5 years
  (CDC 2022 checklists), ticked by the parent or the doctor with the date;
  those not ticked two months after the usual age are pointed out.
- **Allergies and the kitchen**: the active allergies and intolerances form
  the child's allergy list used for every meal (server rule); each change is
  kept with who made it and when.
- **Photos**: a private album per child (*Photos* tab) and a profile
  picture (tap the child's photo in the hero, or *Use as profile picture*).
  Photos are resized in the browser before upload, dated and captioned; the
  parent and the child's doctors see them (useful to show a rash or a
  reaction), stored in the private bucket `care-photos`.
- **Print summary**: a one-page record (details, allergies, conditions,
  medications, growth with percentiles, vaccines, visits, notes) to print or
  save as PDF.

## 4. Operations dashboard — modules

The menu is grouped by trade:

| Group | Module | Purpose |
|---|---|---|
| — | Overview | Today across the operation, advisor tips, records waiting for me |
| Sales | Orders | Order pipeline: stage tiles, Board, and List (search, period, driver, sort; customer, child and allergy STOP, items, stage, kitchen progress, batch lot, driver and ETA, value, cost, margin; totals; CSV; link to the stock the order used) |
| Sales | Shopify Store | The online store, synced from Shopify every 30 minutes: Orders (number and date, customer and phone, items, delivery address, payment, fulfilment, total; filters: period, *to fulfil*, payment, city, cancelled), Customers (phone, email, city, customer since, orders, spent; filters: number of orders, city, contact, joined) and Products (type, variants, status, price, stock; filters: status, type, stock level); tiles: orders of the last 7 days, revenue of the last 30 days, orders to fulfil, customers, active products out of stock; *Sync now*; each number opens the record in Shopify |
| Sales | Age Programs | Programmes by age of the child |
| Production | Kitchen | Board (like the Orders board, a ticket rail: one column per station in process order — Prep, Cooking, Assembly, Portioning, Chilling, Packaging, QC — with the minutes queued; each order is one ticket in the column of its current step, numbered by arrival so they are handed on one by one; the ticket shows the current task with its person, timer, Start / Done / Snooze, then the coming steps with their person and minutes, progress and the next-step button), Tickets (the restaurant rail: the same tickets side by side from left to right in arrival order, one per order, each headed by its current station; drag a ticket onto another, or use the arrows, to change the queue order — kept for everyone, numbered again on Board and Tickets, recorded on the order and in the Activity Log), Detail (one full panel per order: timeline, clocks, CCP readings) and List (one row per step of every order in production: order and items, allergy STOP, step and CCP, station, person, planned minutes, status and timer; filters to do / running / overdue / done, person or *my steps*, station; Start, Done and Undo on the row; totals: steps, running, overdue, minutes still to do) |
| Production | Recipes · BOM | Ingredients, process steps, full cost |
| Production | Inventory · Lots | Stock as lots, FEFO, expiry, reorder |
| Production | Requisitions | Purchase requests |
| Delivery | Dispatch · Agents | Board (ready / on the road cards, live map, agents) and List (every delivery: status, driver, address and distance, ready / out / ETA / delivered times, minutes on the road, on time or late; filters by status, period, driver; dispatch, ping, delay and delivered from the row; totals: km, average time, % on time; CSV) |
| Finance | Analytics | Sales, LTV & CAC, costing & monthly P&L, VAT, tax invoices and customers' invoice requests, full report (section 13) |
| Finance | Suppliers · Payables | Supplier invoices = stock entry (scanned or typed), payables; one file per supplier (statement, payments, invoices, items, details) |
| Quality | ISO 22000 | Clause-by-clause checklist with owner and evidence |
| Quality | Complaints | Feedback & complaints register |
| Team | Team Chat, Notifications, Activity Log, Team · Access | |
| Team | Doctors | Doctors who signed up for the Family portal directory: licence, clinic, area, contact, patients; Approve, Reject, Suspend with a note to the doctor (staff access code) |
| System | Cahier des charges | This document: version in force, FR/EN, every earlier version |
| System | Settings | Database connection, where the data is kept |

**Ask me (staff).** On every dashboard page, the **Ask me** button answers
questions about the live operation and takes the employee straight to the
answer, within the modules their role allows:

- *My orders / my tasks*: the kitchen steps, deliveries and cases assigned to
  the person signed in;
- *Delivered today*, *what is to prepare* (with the total per item), *ready
  to dispatch*, *on the road*, *late*, *new orders*, *orders today*;
- a **client's name**: their orders, cases and phone; a **product**: open
  orders containing it and its recipe; an **ingredient**: stock and lots
  (next out first);
- an **order or case number** (TT-2026-041, 041, CF-2026-002) opens it;
- **Shopify** (*shopify*, *online orders*, a Shopify order number such as
  #1042): orders today, to fulfil, customers by spend, products out of
  stock, or that one order with its items, address and payment.

Each order, client, recipe or ingredient in the answer is a link to it.

## 4 bis. Working in the dashboard

- **On a phone or small tablet** (up to 900 px wide) the dashboard becomes an
  app: a top bar with the page name, the menu button and a small *demo · who*
  pill (tap it for the demo notice); the full menu (search, favourites,
  groups) opens as a drawer and closes when a page is picked; a bottom bar
  holds the person's favourite pages (up to 4) and *Menu*. Page
  descriptions are hidden (Ask me explains each page), stage tiles scroll
  sideways, the top boxes sit two per row, windows open full screen with
  *Close* always at the top, and Ask me sits above the bottom bar.
- **Menu.** Grouped by trade — Sales; Kitchen & stock; Delivery; Money;
  Quality; Team; System — with Overview on top. Groups fold; the group of the
  page in use stays open, and the others keep the state each person left
  them in. Each person stars their **favourites**, shown at the top (by
  default those of their role). **Find a page** (Ctrl K, Enter opens the
  first match) searches page names and their usual words (e.g. *delivery*,
  *stock*). Only the pages the person may open are listed.
- **Lists everywhere.** Every page that shows records offers a **List** view
  next to its cards or board (Orders, Kitchen, Delivery, Inventory, Recipes,
  Age programs, ISO 22000, Team), and the pages that are lists by nature
  (Requisitions, Suppliers, Notifications, Activity Log, Complaints) use the
  same tools: search, filters, columns sorted by a click on their title, a
  count of the rows shown, totals where they make sense and **CSV** export of
  exactly what is on screen.
- **Inventory filters**: category, storage location, stock level (OK, below
  minimum, over maximum, lot expiring within 7 days, out of stock) and
  auto reorder on/off, on the Cards, List and Lots views.
- **Saved views.** On every page with filters, *Save view* keeps the current
  filters, search and layout under a name; the list of saved views re-applies
  one in a click; the star makes it the page's **default view**, applied when
  the page opens; a view can be deleted. Views belong to each person.
- **Start page.** *Set as start page*, at the top of every page, makes it
  the page the dashboard opens on for that person (a link that names a page
  still opens that page). Clicking it again goes back to Overview.

## 5. From order to door

1. **Order** (website / WhatsApp) → confirmed by the team. The order records
   which child it is for. If it contains one of that child's allergies, a red
   **STOP** alert is shown on the order and on the kitchen card.
2. **Kitchen**: as soon as an order is confirmed, its steps are **assigned
   automatically** to people holding the right station (kitchen role first,
   least loaded and most specialised first). A manager can override or
   re-balance.
   Confirmed orders wait in **Kitchen → Waiting to be sent to the kitchen**
   until someone presses **Send to kitchen** there or on the order.
   **Stock check.** When an order is placed and when it is confirmed, the
   recipe quantities are checked against the stock (lots not expired, minus
   what orders confirmed earlier need). If anything is short, a purchase
   requisition opens automatically for the missing quantity (marked *for*
   the order), the order shows *Waiting for stock* with what is missing, and
   **Send to kitchen is blocked**; only a super admin can send it anyway
   (recorded). Pressing Send to kitchen while stock is short opens the
   **Requisitions** page on that order: a banner with what is missing, its
   requisitions first and highlighted, ready to approve and receive (a
   person without access to Requisitions gets the message only). When the stock is received the order is released by itself
   and the kitchen is told.
3. Entering the kitchen **consumes stock FEFO** (first-expired, first-out)
   from the recipe's ingredient lines, logged lot by lot.
4. **Quality gates** (see §7), portioning, final QC; a **batch lot label**
   (e.g. B-2026-040-0828) is printed on the order.
5. **Dispatch**: the least-busy agent on duty is suggested; one tap sends the
   order. The customer is notified with an ETA computed from road distance.
6. **On the road**: live map, *arriving soon* notice; a delay reported by the
   agent or detected automatically sends a new arrival time to the customer.
7. **Delivered**: timestamped confirmation. Every stage is timestamped.
   **Delivery check at the door**: *Delivered* opens a check with OK / Not OK
   buttons — right customer and address, packs intact and sealed, lot labels
   on every pack, cold box still cold, storage advice given — plus the
   temperature at the door (limit ≤ 8 °C) and the name of the person who
   received it. Sign stays locked until complete; the order is then
   delivered. A Not OK or a temperature over the limit is recorded as
   *Delivery check failed* with the reasons and the manager is alerted.
   **Proof of delivery**: a photo of the order at the door (camera on a
   phone, compressed on the device) and the **customer's signature** on the
   screen, under the declaration *"By signing, I declare that I have
   received order TT-… — items — complete, sealed and in good condition, at
   the right temperature"*, are both required. If the customer is not
   available, *Customer not available* replaces the signature (photo still
   required). Photo, signature and declaration are kept with the order
   (*Proof of delivery* in the order window and the Delivery list).
   **Export**: *Export proofs of delivery* (Dispatch · Agents) downloads one
   HTML file with every delivered order's checks, temperature, receiver,
   QC result, photo, declaration and signature — it opens in any browser,
   prints or saves as PDF, and can be filed anywhere; *Download this proof*
   does the same for one order. Until the database is connected, proofs are
   kept on the device that took them, so they should be exported regularly.

## 6. Recipes, stock and purchasing

- **Recipe (BOM)**: ingredient lines (quantity per portion in the kitchen's
  unit, converted to the stocked unit), process steps (planned minutes, station,
  labour rate) and the **full cost** (materials + labour) per portion and per
  batch, with margin and food-cost % flagged above target.
- **Stock is a set of lots**: each lot has its quantity, expiry, location and
  purchase cost. Picking always takes the first-expired lot.
- **Supplier invoice = receiving**: each invoice line (item, quantity, cost,
  lot, expiry, put-away location) becomes a lot. Payables age visibly until
  paid.
- **Scan the invoice** (Inventory, Suppliers, Receive stock — *Scan supplier
  invoice*): a photo or the supplier's PDF is read on the device (PDF text,
  otherwise text recognition, English and French). The invoice form opens
  filled in: supplier (by name or phone), invoice number, invoice date, due
  date (or date + supplier terms), and one line per item with quantity, unit
  cost, lot and expiry; units are converted to the item's unit (g → kg,
  dozen → pieces) and a lost decimal point is corrected from the line total.
  The person checks it — the text read is shown under each line, the lines
  are added up against the invoice total, an invoice number already posted
  is flagged — then posts. The scan stays on the invoice; the item chosen
  for a printed name is remembered for that supplier.
- **Typing many lines**: the invoice form is a table — one invoice number,
  as many lines as needed (*+ 10 lines*), or *Paste many lines* from Excel
  (item, qty, unit, unit cost, lot, expiry, location) or a typed list.
- **No duplicate items**: the item of a line is chosen from a drop-down of
  the items in stock, or *New item*. A new name close to an existing item
  (spelling, plural, French name: *Carot*, *Courgettes*) is received on the
  existing item; a truly new item is created only after confirmation, once
  even if spelled two ways in the same invoice. *New item* in Inventory warns
  the same way.
- **Put-away location**: filled automatically for every lot — where the item
  was last stored, else by category (vegetables and fruit Fridge A, dairy
  Fridge B, dry goods Dry store) — and can be changed on the line. Empty
  expiry: the item's usual shelf life.
- **Supplier file** (click a supplier): balance due, overdue, invoiced over
  12 months, paid, average days to pay, last delivery, ageing (not due,
  1–30, 31–60, 61–90, 90+ days). Tabs: *Statement* (opening balance,
  invoices, payments, running balance, period with balance brought forward,
  CSV, printable statement / PDF), *Invoices* (paid, left to pay, partly
  paid, overdue, scan), *Payments* (date, amount, method — transfer, cash,
  cheque, OMT / Whish… — reference, invoices settled; cancellable),
  *Items supplied* (quantity, spend, last price and change), *Details*
  (contact, address, VAT / MOF no., bank, terms, opening balance, ISO
  approval and certificate date, notes). A payment settles the oldest
  invoices first or the one chosen; *Mark paid* and *Unpay* on the invoice
  list keep the statement balanced.
- **Stock ledger**: every movement is a line — *Received* (receipt or
  supplier invoice), *Used* (consumed by an order, FEFO, with the order
  number and the person who sent it to the kitchen), *Count +/−* (physical
  count) and *Written off* (with its reason) — with date and time, lot,
  quantity, unit cost, value, order or reference, who and note. Stock can be
  re-derived from it. Filters: item, movement, order, person, dates (today,
  7 / 30 days); totals per type; CSV export.
- Inventory views: **Cards**, **List** (one row per item: stock against
  min/max, used in the last 7 days, next lot out, value, status, auto
  reorder, and a **Count** box: the quantity typed is compared with the
  system and the difference booked in the ledger, taken from the lot that
  expires first or added to the newest), **Lots (FEFO)**, **Ledger** and
  **Report** (the ledger added up by item, order, person, day or month:
  received, used, count ±, written off, cost of use; each line opens its
  movements).
- **Needs attention**: expiring or expired lots (write-off, reason required)
  and items below minimum. Items set to *auto reorder* get a requisition
  automatically, sized to refill to the maximum.

## 7. Food safety — ISO 22000 / HACCP

| Gate | Check | Limit | If it fails |
|---|---|---|---|
| Cooking (CCP) | Core temperature | ≥ 85 °C | Step cannot close; failure logged, manager alerted |
| Blast chill (CCP) | Temperature within 90 min | ≤ 5 °C | Step stays open; excursion recorded |
| Portioning | Portions and average weight vs target | ± 5 % | Recorded; outside tolerance alerts the manager |
| Final QC | QC form: label vs order, lot label on every pack, seals, look/smell/texture, child's allergies, packaging and cold box; weight sample; product temperature | Every point OK · weight ± 5 % of the recipe portion · ≤ 5 °C | Order stays at QC, reasons in the history, manager alerted; nothing reaches dispatch without a signed PASS |

- **Timers run by themselves.** When an order is sent to the kitchen its
  first step starts; when a step is done the next one starts, each with its
  planned minutes and live countdown. When every step is done the order moves
  to QC by itself; the QC pass stays a signature.
- **Buzzer.** A step past its planned time turns red, the buzzer sounds and
  an *Over time* banner names the order, the step and the person, with
  **Snooze 5 min**, **Done** and **Open**. The buzzer repeats every 30 seconds
  until the step is done or snoozed; a snooze silences it for 5 minutes, then
  it rings again if the step is still open. Alarms and snoozes go to the order
  history and the Activity Log.
- **QC form and labels.** *Done* on the QC step, or *QC check* on the order,
  opens the QC form (only once every other kitchen step is done). It shows the
  batch lot, whether the labels were printed, and the child's allergies (a
  STOP if the order contains one). Each point is validated by pressing its
  **OK** button (or **Not OK**). The order checks come first; then **each
  product** of the order has its own block: weight sample against that
  recipe's portion grams and tolerance, temperature against that recipe's
  limit (both shown green or red as they are typed) and the recipe's own
  extra checks. **Sign QC** stays locked until every point is pressed and
  every measure entered; the inspector then signs:
  PASS closes the QC step and makes the order ready to dispatch; FAIL keeps
  it at QC with the reasons. Every check is kept with its answers, values,
  person and time.
- **QC set per recipe.** Each recipe card (Recipes · BOM) has *QC for this
  recipe*: portion weight (g), weight tolerance ± % (default 5), maximum
  temperature before dispatch (default 5 °C), shelf life in days (use-by on
  the label) and extra checks, one per line (defaults by category, e.g.
  *Decoration intact* for cakes).
- **Batch lot and labels.** The batch lot (B-YYYY-NNN-MMDD) is created at the
  Pack step, or at QC if missing; *Print labels* (Pack step, order window, QC
  form) prints one label per portion (62 × 40 mm): product, age, net weight,
  ingredients, allergens found in the recipe, made and use-by dates, lot,
  order and child, storage line. Printing is recorded.
- **Whose work.** At the top of Kitchen (Board and List) each cook picks
  **My steps** (or any person, or unassigned steps): only the orders where
  that person has open steps are shown, their own steps outlined.
- **Order past its due time.** When an order in the kitchen passes its due
  time (start + planned minutes), its card turns red with *OVERDUE +x min*,
  and the buzzer rings every 30 seconds with the order in the *Over time*
  banner until it leaves the kitchen or is snoozed 5 minutes.
- The **ISO 22000** module holds the clause-by-clause checklist (context to
  improvement, PRPs, HACCP chain) with status, owner and evidence, and a
  readiness bar reviewed monthly. A traceability drill (delivered order →
  every ingredient lot) is run twice a year.
- **Traceability in both directions**: any complaint finds its ingredients;
  any supplier lot finds its customers.

## 8. Complaints and customer feedback

- Every message becomes a numbered case (CF-YYYY-NNN) with category,
  priority up to *critical*, responsible person, follow-up date and status:
  new → in progress → escalated → resolved.
- Open cases greet their owner when they open the dashboard. A case can be
  passed to a person or a role with a note; the handover is logged.
- A food-quality case links the order and its batch lot.

## 9. People, roles and access

- Access follows one key per capability, resolved person → role → super
  admin, and is enforced in the database (row-level security), not only on
  screen.
- **Kitchen stations**: prep, cooking, assembly, portioning, chilling,
  packaging, QC. A person can only start steps of the stations they hold.
  Stations are set **per role** (Team & Access → *Roles*: each role card
  has its station toggles, a new role picks them when created — e.g. a Chef
  role with every station, a Prep cook with Prep only, another with Prep
  and Packaging); a person gets the stations of their role plus any extra
  ones tapped on their own card. Super admin always has every station;
  manager has every station unless changed. Steps are offered and assigned
  only to people who hold the station. In the database: table
  `tt_role_stations`, `tt_staff.stations` and `tt_has_station()`
  (`supabase/schema5_kitchen_stations.sql`).
- **Station pages**: under *Kitchen* in the menu, each person sees one entry
  per station they hold (Prep, Cooking…). It opens Kitchen on that station:
  the orders whose current step is there, then those coming to it, in
  queue order — on Board (two columns: now / coming), Tickets, List and
  Detail. *Kitchen* itself shows every station.
- A super admin can work *as* another user; both identities are logged.
- **Shopify Store**: permission *Shopify store (online orders, customers,
  products)* — manager by default — plus the **staff access code**, entered
  once per browser and given by a super admin (it can be changed on the
  server at any time, which locks every browser out until the new code is
  entered).
- **Roles**: the built-in roles plus roles created in Team & Access
  (*Roles* tab: name, description, colour, permissions copied from an
  existing role); a role with people cannot be deleted.
- **Page access**: the *Page access* tab lists every page of the dashboard,
  automatically (a new page appears the day it is added); per role each page
  is *Default* (follows the page's permission), *Allowed* or *Blocked*.
  **Access** on a person sets their role and, for that person only, each
  permission and each page (Default / Allowed / Blocked). Rule: person,
  then role, then default; super admin always. The menu shows each person
  only the pages they may open.
- **Children's names and health data (GDPR)**: shown only to a person who
  holds the permission *Children's names & health data* (by role, or granted
  per person) **and** has signed the confidentiality agreement (version
  GDPR-CONF-1.0: need to know, no copying or sharing, security, report any
  breach within 24 h, duty after leaving, monitoring, consequences; GDPR
  Art. 5, 9, 28(3)(b), 29, 32(4) and Lebanese Law 81/2018). Signing: read,
  tick two statements, type the full name, draw the signature. Signed
  agreements are kept, can be printed and revoked (with reason). Everyone
  else sees a code (*Child #K7Q2*) on orders, kitchen, QC, labels, advisor,
  notifications history and activity log; **allergies stay visible to
  everyone** as a food-safety control. Register of who may see names at the
  bottom of Team & Access. In the database, staff read children through a
  view that returns the code unless the person is allowed.

## 10. Traceability of every action

- Every object (order, case, invoice, requisition, lot) carries its own history:
  who did what, and when.
- The **Activity Log** records, per person and with date and time: every
  action of the platform (order moves, kitchen signatures, stock movements,
  payments, permission changes…), **every click** (button, link, tab, row,
  switch — with what was clicked and on which record), **every field
  changed** (filter, selection, entry — with the value) and **every page
  opened**. It keeps the latest 5,000 entries in this browser until the
  database is connected. Filters: person, page, type (actions, clicks and
  changes, pages opened), period; search; CSV export; nothing can be edited
  or deleted.

## 11. Notifications and family alerts

- Customers are notified at each delivery stage (left the kitchen, arriving
  soon, delay, delivered), with sent / delivered / opened tracked in the
  push log.
- Birthday: the manager is alerted to send an allergy-free cupcake; birthday,
  milestone and vaccine messages go to the family once each.

## 12. Online store — Shopify connection

- **What is connected**: the Shopify store (tinytummylb.com) through a
  private app, *Tiny Tummy Dashboard*, installed on the store with
  read-only access to products, orders, customers and inventory. Nothing is
  written back to Shopify: orders are changed in Shopify, and the change
  appears at the next sync.
- **Sync**: every 30 minutes the server (Supabase Edge Function
  `tt-shopify`, scheduled in the database) reads every product, customer
  and order and stores them in `tt_shopify_products`,
  `tt_shopify_customers` and `tt_shopify_orders`; each run is recorded in
  `tt_shopify_sync_log`. *Sync now* on the page runs it at once. Shopify
  gives this connection the orders of the last 60 days; orders already
  synced are kept after that.
- **Security**: the Shopify key is stored only on the server
  (`shopify_connection`), expires every hour and is renewed automatically;
  Shopify accepts calls only from the server's network (IP allowlist of the
  app). Every Shopify table is closed to the public and to signed-in users;
  the dashboard receives the data only with the staff access code, keeps it
  in memory (never saved in the browser), and only for people with the
  *Shopify store* permission.
- **Online orders into the pipeline**: Shopify notifies the server the
  moment an order is created, updated or cancelled (webhooks, signed and
  checked). Every 30 seconds each open dashboard picks up the changes: a
  new, open online order of the last 3 days becomes an order *awaiting
  confirmation* in Sales → Orders (customer, phone, delivery address, items
  mapped to the linked recipes, Shopify number, payment and total in its
  history), goes through the usual stock check (requisition if short) and
  rings: sound, pop-up, desktop notification (*Alerts* on the Shopify Store
  page), push log and Activity Log. An item not linked to a recipe is listed
  in the order's history; an item of a product that has no recipe yet gets
  its recipe created on arrival, so no order is left out. A cancellation in Shopify cancels the order while
  it is awaiting confirmation or confirmed, otherwise it is written in its
  history. Each Shopify order is transferred only once.
- **Recipe links**: every active Shopify product is linked to a recipe of
  Recipes · BOM automatically — the recipe with the same handle or name, else
  a recipe created from the product (name, category, age, price) whose
  ingredients and steps are then added — each time the store's data is
  loaded; *Link all products to recipes* on *Shopify Store → Products* does
  it at once. A link can be changed in the *Recipe (BOM)* column; a product
  set to *not linked* by hand stays so.
- **Website catalogue**: a public, read-only list of the store's active
  products (name, type, price, photo, availability — no customer or order
  data) feeds the website menu and its *Buy online* buttons.
- **Reconnecting**: if Shopify ever asks for it (key withdrawn, new
  access), a person with access to the store's admin opens the app's
  approval link once; the server stores the new key by itself.
  Database: `supabase/schema6_shopify.sql`; server code:
  `supabase/functions/tt-shopify` and `supabase/functions/shopify-oauth`.

## 13. Analytics — LTV, CAC, costing, VAT and invoices

Dashboard → Money → **Analytics** (permission *Margins & reports*; needs the
staff access code). Figures come from the Shopify store (orders, customers,
products), the recipes of Recipes · BOM and the figures typed on the page;
they are saved on the server, so every computer sees the same ones.

- **Overview** for a chosen period (7, 30, 90 days, this month, last month,
  all synced orders): sales with and without VAT, orders, average order,
  share of orders from new customers, gross margin, contribution; sales per
  day, best sellers, sales by area, by weekday and by hour (charts with the
  figure on hover). Cancelled, voided and refunded orders are left out.
- **LTV & CAC**: from every Shopify customer since the store opened —
  first-year value (customers who joined 12 to 24 months ago), lifetime value
  so far, median, orders per customer, reorder rate, all also as gross
  profit; customer groups by quarter of first order, segments by number of
  orders, new paying customers per month. Marketing spend is typed per month
  and channel; CAC = spend ÷ new paying customers that month, with LTV : CAC,
  payback in months and the most a new customer may cost to stay at 3 : 1.
- **Costing & P&L**: per product, price with and without VAT, unit cost from
  the linked recipe (ingredients and kitchen time) or, without a recipe cost,
  a default food-cost %; margin, units sold, gross profit (list with filters
  and CSV). Monthly P&L: sales, VAT, net sales, food cost, packaging,
  delivery, payment fees, contribution, marketing, operating costs (typed
  per month), net profit.
- **VAT**: per month, sales with and without VAT, VAT collected (rate and
  "prices include VAT" in Settings, 11% by default), VAT paid on purchases
  (typed per month), net VAT and tax invoices issued. A working summary for
  the accountant, not a filed return.
- **Tax invoices**: issued from an order (lines, delivery or discount and
  customer details filled in, all editable) with the company details from
  Settings; numbered PREFIX-YEAR-00001 by the server, never reused; a mistake
  is voided (kept, marked VOID, with the reason), not deleted. Printed or
  saved as PDF from the browser.
- **Invoice details from customers**: the public page `invoice.html`
  (linked in every page's footer) collects the order number, company, VAT /
  MOF number, address and contact; requests appear in the Invoices tab with
  *Issue* and *Reject*. The form is validated and capped on the server.
- **Payments**: each issued invoice shows *unpaid*, *paid* (how and when)
  or *refunded*, with a Payment filter and an *Unpaid* tile (amount to
  collect). **Pay link** gives the invoice a permanent, unguessable link
  (`pay.html?i=…`) to copy or send on WhatsApp; the customer sees the
  invoice and presses *Pay by card*. The server then opens a MontyPay
  Checkout session (hosted payment page: cards from Lebanon or abroad, 3-D
  Secure) — card numbers never reach Tiny Tummy, and the money goes to the
  merchant account linked to the company's bank. MontyPay sends a signed
  notification to the server, which checks the signature and the amount
  and marks the invoice paid; each attempt and each notification is kept.
  As a safety net the server also asks MontyPay for the state of open
  attempts (when the pay page is reopened, or *Check with MontyPay* in the
  dashboard). A paid invoice can no longer be paid again; a refund or void
  made at MontyPay is reflected. **Paid** marks money received another way
  (cash, bank transfer, Whish, OMT, card machine, cheque) with amount, date
  and reference; **Not paid** undoes it.
- **Full report**: one printable page (Print → Save as PDF) with summary,
  customers / LTV / CAC, monthly P&L, product margins, VAT and invoices; CSV
  downloads of monthly figures, orders with VAT and cost, and new customers
  with CAC.
- **Settings**: company details printed on invoices, VAT rate, prices
  include VAT, invoice prefix, default food cost %, packaging and delivery
  cost per order, payment fee %; card payments: the *Pay by card* button on
  or off, the signature type (MD5 by default, SHA256 if MontyPay switched
  it), other ways to pay shown on the pay page, whether the MontyPay keys
  are set, and the notification URL to give MontyPay. The MontyPay merchant
  key, password and Checkout address are server secrets, never in the
  database or the browser.
- Ask me answers "LTV", "CAC", "margin", "VAT", "invoice", "unpaid", "pay
  link". Database: `supabase/schema8_finance.sql` and
  `supabase/schema10_payments.sql` (closed to the public); server code:
  `supabase/functions/tt-finance`.

## 13 bis. Finance — the books

Money → **Finance** (permission `finance_manage`, given to managers by
default; staff access code as for Analytics). One set of double-entry books
in the database; every document and payment posts its journal entry by
itself. Tabs:

- **Overview**: account cards (bank, cash, Whish / OMT, card and online,
  what customers owe, VAT to pay) that open their ledger; revenue,
  expenses, profit, receivables, overdue and DSO; interactive charts
  (revenue / expenses / profit by month, receivables aging, money in by
  method, VAT) with tooltips, series that can be hidden and a click that
  opens the detail; a light / dark switch with a circular reveal.
- **Invoices**: invoices, credit notes and proformas in one list (type,
  payment, month, source filters). A new invoice has several lines, each
  with its own VAT rate, the customer's VAT number and a due date; it can
  be filled from an online-store order or a customer's invoice request.
  An issued invoice is never edited or deleted:
  - **Credit note**: cancels all or part of an invoice, with a reason; the
    sale and the VAT are reversed in the books. A fully credited invoice
    shows *Cancelled (credit note)*.
  - **Correct**: issues a credit note for the whole invoice and opens a new
    invoice prefilled with all its data; payments already received move to
    the new invoice.
  - **Proforma**: a quote with its own numbering and a validity date; it
    posts nothing until *Convert to invoice*.
  - Invoices with amount 0 are refused (rule in Settings); voiding is off by
    default (a credit note keeps the VAT traceable).
- **Payments**: receipts and refunds by method (cash, bank transfer, Whish,
  OMT, card machine, MontyPay link, cheque), with the provider's fee; one
  payment can pay several invoices or part of one (*Partially paid* and the
  balance). Card payments on the pay link record themselves. A payment can
  be cancelled with a reason; its invoices reopen.
- **Online-store orders as invoices**: each store order that is not
  cancelled or voided counts as an invoice numbered with the order
  (#5793), dated on the order, with the customer, lines, VAT and total of
  the order and a due date after the payment terms. Paid orders are
  settled (a payment on the same day in the statement); pending ones stay
  to collect until the store marks them paid; refunded ones show as
  refunded. They appear in Invoices (chip *Order*, Source filter
  *Online-store orders*), in Customers, the customer page and statement,
  and in the receivables of Overview and Performance. They are not posted
  one by one: the month close books store sales in the journal. *Tax
  invoice* on an order opens a TT-numbered tax invoice filled from the
  order; once issued, the order shows only as that invoice.
- **Customer number**: every customer gets a number the first time they
  appear (order, invoice or payment), oldest first: CU-000001,
  CU-000002… It is kept on the server, never changes and is never reused.
  It shows as the first column of the Customers list (searchable), on the
  customer page, the printed statement and the bill-to of printed
  invoices; Ask me opens a customer from their number. Prefix, pattern and
  digits are set in Settings → Document numbering (row *Customer*, never
  restarts).
- **Document layout**: invoices, credit notes, proformas and statements
  share one light layout, on screen and printed (A4, Save as PDF): the Tiny
  Tummy logo on white with the document title, number and a status badge
  (Paid, Part paid, Unpaid, Overdue, Cancelled, Void); a green rule; three
  columns From / Bill to (with the customer number) / Details (number,
  dates, order, reference); a lines table with aligned columns; the
  thank-you line and payment instruction next to the totals (Total in a
  navy bar, Balance due highlighted); a footer with the company line. A
  proforma says it is a quote, not a tax invoice.
- **Customers**: one line per customer (grouped by name, orders included) with
  invoiced, credit notes, received, unused credits, overdue, receivables
  and last activity (filters: has a balance, overdue, unused credit, no
  email). A customer's page shows their contact details and totals, with
  three views:
  - **Transactions**: their invoices, credit notes and proformas with
    amount, balance due and status.
  - **Customer payments**: date, payment number, reference, mode, invoices
    paid, amount and **unused amount**. *Apply* puts the unused part of a
    payment (paid in advance or more than due) on their open invoices; no
    new journal entry, the money is already booked.
  - **Statement of account** for any period (this fiscal year, all time or
    chosen dates): opening balance, each invoice, credit note, payment and
    refund with the running balance, and the closing balance (negative =
    credit in the customer's favour); printed with the company header or
    emailed.
  New invoice, proforma and payment can be started from the customer page,
  prefilled with their details.
- **Collections & email**: receivables aging (not due, 1–30, 31–60, 61–90,
  over 90 days), the next step for each invoice (reminder 1, 2, final notice
  after the days set in Settings), bulk sending, WhatsApp, statement of
  account per customer, editable email templates with a live preview, and
  the log of every email sent. Emails go from the server (Brevo) with the
  pay link and the invoice lines.
- **Accounting**: journal (manual entries must balance; an entry is never
  deleted, only reversed), general ledger, trial balance, profit and loss,
  balance sheet, VAT return by rate, chart of accounts (Lebanese plan:
  1 equity … 7 income) and **Month close**: online-store sales, store
  payment fees, cost of food, supplier invoices, marketing and operating
  costs are proposed from the store, Suppliers and Analytics, posted once
  each, then the month is locked (nothing can be posted before the lock
  date). Online-store orders are counted once, in the monthly posting.
- **Payroll**: staff from Team & Access, gross, allowances, hours, other
  deductions, NSSF employee and employer shares worked out (each share a %
  of the salary, with an optional monthly salary ceiling, or a flat amount
  per person; one person's amount can be typed for the month), net to pay;
  posting writes salaries, employer NSSF, NSSF payable and the paying
  account. A line can be reversed.
- **Performance**: labour cost %, food cost %, prime cost, collection rate,
  DSO, credit-note rate (gauges), revenue per employee and per labour hour,
  orders per kitchen person, orders delivered, cost ratios by month.
- **Settings**: fiscal year start (calendar year by default; another start
  gives years like 2026-27) and lock date; numbering per document (prefix,
  pattern with {PREFIX} {FY} {YYYY} {YY} {SEQ}, digits, restart each fiscal
  year or never, preview, *Set next* forward only — numbers are never
  reused); rules (amount 0, void, payment terms, proforma validity); VAT
  rates and whether prices include VAT; payment methods and the account
  each one pays into; email sender and reminder days; NSSF shares (% or flat, salary ceiling); card
  payments; company details printed on documents.
- The pay page shows what was already paid or credited and the balance due.
- Ask me answers "receivables", "overdue", "cash", "credit note",
  "proforma", "next invoice number", "journal", "payroll". Database:
  `supabase/schema11_books.sql` (closed to the public); server code:
  `supabase/functions/tt-finance/books.ts`; page: `js/finance.js`.

---

# Part C — This document: versions, download and rollback

- The source of each language is a text file in `cahier/` in the website
  repository. A **build** turns it into PDF and Word, archives that version
  under `cahier/versions/<version>/`, and records it in
  `cahier/versions.json`.
- The dashboard page **System → Cahier des charges** always offers the
  *current* version (French and English, PDF and Word) at a fixed address,
  so a download is always up to date, and lists every version with its
  status (*In force* / *Archived*) and the period it was in force, as cards
  or as a list. It is not on the public website.
- Access is a permission like any module (*Cahier des charges* in
  Team · Access), per role or per person; managers have it by default.
- **Rollback**: any earlier version can be made the current one again
  (GitHub → Actions → *Cahier des charges — rollback*, or
  `node tools/cahier.mjs rollback V1.0`). Nothing is deleted: the newer
  version stays in the list and can be restored the same way.
- Every change to how the system works updates this document (both
  languages) in the same change: Part B, a line in Part A when notable, and a
  dated line in the appendix.

---

# Appendix — Version history

### V1.3 — 01/12/2026 (live on 01/12/2026)

- Finance page (the books): fiscal year and numbering settings, invoices with VAT per line, credit notes full or partial with VAT reversed, invoice correction (credit note + new invoice with all the data), proformas, part payments and refunds, collections with aging, email reminders, statements and templates, double-entry journal, ledger, trial balance, P&L, balance sheet, VAT return, chart of accounts, month close and lock, payroll with NSSF, performance ratios, interactive charts and light / dark mode; pay page shows the balance due; Ask me answers receivables, cash, credit notes, payroll (04/12/2026, #33).
- Finance → Customers: list of customers with receivables, overdue and unused credits; customer page with transactions, customer payments with the unused amount and *Apply* to open invoices, statement of account with running balance for any period, printed or emailed; NSSF shares as a % of salary (with a salary ceiling) or a flat amount, and a per-person amount in Payroll; Ask me opens a customer's statement (04/12/2026, #33).
- Invoices paid by card: Pay link per tax invoice (permanent link, copy or WhatsApp), public pay page pay.html, payment through MontyPay's hosted Checkout with signed notifications that mark the invoice paid, status check as a safety net, refunds and voids followed; payment status, Payment filter and Unpaid tile in Analytics → Invoices; Paid / Not paid for money received another way; card-payment settings; Ask me answers "unpaid" (04/12/2026, #33).
- Online-store orders count as invoices in Finance (Invoices, Customers, statement of account, receivables), paid or still to collect from the store's payment status; Tax invoice from an order; the order picker reads the stored order fields (04/12/2026, #34).
- Customer numbers CU-000001… (new table tt_fin_customers, given once, oldest first, never reused), shown in Customers, the customer page, statements and printed invoices; Customer row in Document numbering; Ask me opens a customer by number (04/12/2026, #35).
- Invoices, credit notes, proformas and statements in one light branded layout with the logo on white (status badge, From / Bill to / Details columns, aligned lines table, totals with Balance due, footer), on screen and printed; the credit-note note explains the accounts in plain words (04/12/2026, #35).
- Document layout redesigned: lighter page with the logo on white, status badge, three info columns, totals card (04/12/2026, #36).

- Online store connected: Shopify orders, customers and products synced every 30 minutes into the new page Sales → Shopify Store, with List views (search, filters, sortable columns, totals, CSV, saved views), tiles and Sync now (01/12/2026, #16).
- New permission *Shopify store* (manager by default) and staff access code; Shopify key kept on the server, expiring and renewed automatically, calls allowed only from the server's network (01/12/2026, #16).
- Ask me: Shopify answers — orders today, to fulfil, customers by spend, products out of stock, one order by its number (01/12/2026, #16).
- Online orders transferred automatically into Sales → Orders (awaiting confirmation, items mapped to the linked recipes, stock check), notified instantly by Shopify webhooks; cancellation followed; alert by sound, pop-up, desktop notification and push log (01/12/2026, #17).
- Shopify products linked to the recipes of Recipes · BOM, with + Recipe to create the recipe from the product (01/12/2026, #17).
- Website: menu from the store's live products with Buy online (Shopify checkout), Sold out, From prices; WhatsApp kept (01/12/2026, #17).
- Dashboard: the demonstration-mode banner removed from the top of every page (01/12/2026, #17).
- Every active Shopify product linked to a recipe automatically (same handle or name, else a recipe created from the product), Link all products to recipes button; an online order item without a recipe gets one created on arrival instead of the order being left out (01/12/2026, #18).
- Dashboard: no sample activity — sample orders (and the stock they used), requisitions, complaints, chat, notifications, supplier invoices, families and children removed, programme enrolments set to zero; removed once from browsers that had them, real records kept; Reset demo data removed (01/12/2026, #19).
- Family portal with real accounts (email + password) for parents and doctors: children's profiles, doctor directory (name, area, near me by distance), WhatsApp message / WhatsApp call / phone call buttons, sharing and stop sharing, doctor space with patients, notes, growth, vaccines and allergy updates (logged); access rules enforced in the database (01/12/2026, #24).
- Dashboard: Doctors page to approve, reject or suspend doctors before they appear in the directory; Ask me answers "doctors to approve" (01/12/2026, #24).
- Dashboard: Analytics page (Money) — overview with charts, LTV & CAC with monthly marketing spend, costing from the linked recipes and monthly P&L with operating costs, VAT by month with input VAT, tax invoices (sequential numbers, void, print / PDF), customer invoice requests, full report and CSV exports, settings for company details, VAT and cost assumptions; Ask me answers LTV, CAC, margin, VAT and invoice questions (01/12/2026, #25).
- Website: Tax invoice request page (invoice.html), linked in every footer (01/12/2026, #25).
- Dashboard: a link that opens a page directly (#shopify, #doctors, #analytics) now opens that page (01/12/2026, #25).
- Family portal and doctor space: Photos tab (private album per child, resized before upload, captions and dates) and a profile picture for each child shown everywhere the child appears (02/12/2026, #32).
- Doctor space: consultation workspace with multiple choice, one-tap phrases, dictation, voice notes with automatic transcription (private storage), live percentiles and one-tap next visit; several allergies or conditions added at once (02/12/2026, #31).
- Website, Contact: photo header from the online store with WhatsApp and Call buttons, warmer wording and a row of dish photos (02/12/2026, #31).
- Family portal and doctor space rebuilt in the Family Portal demo design, with a full clinical record: WHO growth charts (weight, height, head, BMI) with percentiles and z-scores and corrected age for prematurity, structured allergies / intolerances / conditions / medications from pick-lists (a doctor's own items kept), visits scheduled and recorded with vitals and SOAP notes plus calendar files, suggested vaccine schedule, development milestones, birth details, printable summary; doctor dashboard with today's visits, the next 7 days, overdue vaccines and a searchable patient list (02/12/2026, #30).
- Family portal: empty name, mobile and area filled automatically from Google and from the parent's own Shopify customer record (confirmed email only) (02/12/2026, #29).
- Website: Privacy policy (privacy.html) and Terms of use (terms.html) pages, linked in every footer and on the account sign-up screens; needed for Google sign-in (02/12/2026, #28).
- Family portal and doctor page: sign in or create the account with Google (Continue with Google / Sign up with Google); a new parent is asked to add a mobile number; clear messages when Google sign-in is cancelled or not switched on (02/12/2026, #27).
- Website, How It Works: photo header from the online store, a photo above each of the three steps, a row of dish photos, warmer wording and an Order on WhatsApp button (02/12/2026, #26).
- Website, Why Us: photo header with the online store's "why moms trust us" cover, a warmer introduction, Shark Tank button and a row of dish photos (01/12/2026, #23).
- Website, Home: main picture from the online store's own website photo and a "From our kitchen" photo strip of dishes the store features (01/12/2026, #22).
- Website, Menu page: photo banner with search, category buttons with counts, sorting (our picks, price, name), product cards with the store's photo, age badge, price, Add to order / Choose size and a WhatsApp button, loading placeholders; built-in list with the store's photos; warmer, plainer wording on Home and Menu (01/12/2026, #21).
- Website: the online store's look — navy and green colours, Poppins font, coloured sections, tiles and buttons; *As seen on Shark Tank* links to the Shark Tank Lebanon episode on YouTube, with a Shark Tank band under the home page hero and a link on Why Us (01/12/2026, #20).
- Website: home page photos (main picture and the Purees, Finger Food and Cakes tiles) taken from the online store's own product photos (01/12/2026, #19).

### V1.2 — from 18/11/2026 to 30/11/2026 (live on 18/11/2026)

- Phone and tablet layout: top bar, drawer menu, bottom bar of favourite pages, compact pages and full-screen windows (19/11/2026).
- Activity Log: every click, every field changed and every page opened is recorded with the person, date and time, alongside the actions; filters by person, page, type and period; latest 5,000 entries kept (18/11/2026).
- List view on every page with records (Recipes, Age programs, ISO 22000, Team added; Requisitions, Suppliers, Notifications and Activity Log rebuilt) with search, filters, sortable columns, counts, totals and CSV (18/11/2026).
- Inventory: filters by category, location, stock level and auto reorder (18/11/2026).
- Saved views on every page with filters, with a default view per page (18/11/2026).
- Start page per person (18/11/2026).
- Menu: groups that fold, favourites, Find a page (Ctrl K), pages limited to the person's access (18/11/2026).
- Orders: the next step (Confirm, Send to kitchen, Kitchen done → QC, QC pass, Dispatch, Delivered) is a button on every order — in the order window's top bar, on each board card and on each list row; Kitchen shows the confirmed orders waiting to be sent, with their Send to kitchen button (18/11/2026).
- Kitchen: steps start automatically one after the other, live countdowns, the buzzer repeats every 30 s while a step is over time with an Over time banner and Snooze 5 min, the order moves to QC by itself when all steps are done; next-step button on each kitchen card (18/11/2026).
- Kitchen: "Whose work" selector (My steps / a person / unassigned) on Board and List; an order past its due time turns red and rings the buzzer every 30 s, with Snooze 5 min (18/11/2026).
- Kitchen done → QC with steps still open asks first and closes them in the person's name; an order that has left the kitchen never keeps open steps; a cook or chill step closed without its temperature is flagged "CCP not recorded" in the order history (18/11/2026).
- QC form before dispatch (checks, weight ±5 %, temperature ≤ 5 °C, child's allergies, signature; FAIL keeps the order at QC); batch lot created at Pack with one printable label per portion (18/11/2026).
- Menu: group headers without counts (18/11/2026).
- QC form: each point validated with an OK / Not OK button; one block per product with its own weight, temperature and recipe checks; Sign QC locked until complete; QC settings per recipe (portion grams, tolerance, max temperature, shelf life, extra checks) (18/11/2026).
- Delivery check at the door (OK / Not OK points, temperature ≤ 8 °C, received by, signature) before an order is marked delivered; result shown in the Delivery list and the order (18/11/2026).
- Proof of delivery: photo and customer signature on screen under a receipt declaration (customer not available: photo only), kept with the order (18/11/2026).
- Export proofs of delivery: one HTML file (all deliveries, or one order) with checks, photo, declaration and signature (18/11/2026).
- Orders: stock check when placed and confirmed; a shortfall opens a purchase requisition for the order and blocks Send to kitchen until received (super admin override recorded); released automatically on receipt (18/11/2026).
- Inventory: Scan supplier invoice (photo or PDF read on the device) fills the invoice form — supplier, number, dates, lines with quantity, cost, lot, expiry; check and post to receive into stock; scan kept on the invoice (18/11/2026, #11).
- Invoice form as a table: many lines under one invoice number, paste from Excel or a list, item drop-down of existing items + New item; close names received on the existing item, new items created after confirmation (18/11/2026, #11).
- Put-away location filled automatically for each lot received; default expiry from the item's usual shelf life (18/11/2026, #11).
- Supplier file: statement of account with running balance and printable statement, payments with method and reference (partial payments), invoices, items supplied with price change, details, ageing (18/11/2026, #11).
- Children's names shown only with the permission and a signed GDPR confidentiality agreement; code for everyone else; allergies always visible (18/11/2026, #11).
- Team & Access: roles can be created; page access per role and per person, every page listed automatically; per-person permissions (18/11/2026, #11).

- Send to kitchen refused for missing stock opens the Requisitions page on that order, its requisitions highlighted first, instead of a message only (19/11/2026, #12).

- Kitchen: Board rebuilt as a station ticket rail in the style of the Orders board — each order a numbered ticket in the column of its current step, current task on top (person, timer, Start / Done), coming steps under it; the previous full panels move to a Detail view (19/11/2026, #13).

- Kitchen: Tickets view — one ticket per order side by side in arrival order, like a restaurant rail; the layout (Board, Tickets, List, Detail) is remembered per person and can be kept in a saved view set as default; the queue order can be changed by dragging a ticket or with the arrows (19/11/2026, #14).
- Kitchen stations per role (Roles tab, also when creating a role) on top of a person's own; one menu entry per station under Kitchen for the stations a person holds, opening Kitchen on that station (now / coming) (19/11/2026, #14).

### V1.1 — from 01/11/2026 to 18/11/2026 (live on 18/11/2026)

- Dashboard: Team & Access redesign with role cards, permission toggles and line icons; orders stage board with kanban and list views; kitchen steps assigned automatically on confirmation (13/11/2026, #1).
- Dispatch & delivery: KPI strip, least-busy agent suggested, one-tap dispatch, on-the-road cards with ETA and delay, agent roster (13/11/2026, #2).
- Inventory: item cards, needs-attention list, automatic reorder below minimum, FEFO lots register (13/11/2026, #3).
- Same design applied to every dashboard page; recipes as fold-out cards with cost and margin; ISO 22000 progress per clause (13/11/2026, #4).
- Website redesign with logo on every page; Family Portal created (food diary, foods tried, feeding stages, growth, album, vaccines, doctor link); allergy STOP alert in orders and kitchen; birthday and milestone alerts (13/11/2026, #5).
- Database: Family Portal tables with per-family privacy, token-based doctor access, private photo storage; staff-only data closed to parents (13/11/2026, #6).
- Home page: Family portal section and hero button (13/11/2026, #7).
- Help assistant on every page (13/11/2026, #8).
- Family Portal: pink theme for a girl, blue for a boy (13/11/2026, #9).
- One contact number everywhere: +961 70 341 002 (13/11/2026, #10).
- Cahier des charges in French and English, with every previous version and rollback (18/11/2026).
- The Help button is renamed **Ask me** on every page (18/11/2026).
- Ask me for staff: my orders, delivered today, what to prepare, ready / on the road / late, a client, a product, an ingredient or an order number — with links that open the page, order, client or item (18/11/2026).
- Cahier des charges moved from the public home page into the dashboard (System → Cahier des charges), with its own permission, cards and list views (18/11/2026).
- Inventory: stock ledger of every movement, List view with stock counts, consumption Report by item / order / person / day / month, CSV export (18/11/2026).
- Orders: professional List view (filters, kitchen progress, batch lot, driver and ETA, value, cost and margin, totals, CSV, stock used by the order) (18/11/2026).
- Dispatch & Delivery: List view of every delivery with times, on-time result, filters, totals and CSV (18/11/2026).
- Kitchen: List view, one row per production step with person, station, timer and Start / Done, filters (my steps, station, overdue) and totals (18/11/2026).

### V1.0 — 28/08/2026 (platform launch)

- Brand website (Home, Menu, Why Us, How It Works, Contact) with WhatsApp ordering (28/08/2026).
- Operations dashboard: orders pipeline, kitchen with HACCP gates, recipes · BOM with full cost, inventory as lots with FEFO, requisitions, suppliers and payables, dispatch with ETA, ISO 22000 checklist, complaints register, team chat, notifications, users and permissions (28/08/2026).
- Activity log of every action with date and time; *The Tiny Tummy Standard* project report (28/08/2026).
- Discreet staff link to the dashboard in the website footer (28/08/2026).

---

*For page-level details, open the page and press **Ask me**: the built-in help
stays the reference for each screen.*
