/* Tiny Tummy — Help assistant (every page)
   A floating "Ask me" button that explains the page you are on and answers
   questions about it. Answers come from the knowledge base below, matched
   by keywords, so it works on the static site with no server. The
   dashboard's help follows the module that is open.
   To upgrade to a free-text AI assistant later: send the question and the
   page id to a Supabase edge function that calls the Claude API with this
   knowledge base as context, and show its reply in the same panel. */
(function () {
  'use strict';
  var WA = 'https://wa.me/96170341002';

  /* ── knowledge base ──────────────────────────────────────────────────── */
  var SITE_COMMON = [
    ['How do I order?', 'order buy purchase how whatsapp', 'Open the <a href="products.html">Menu</a>, choose a meal and tap <b>Order on WhatsApp</b> — your message is ready to send. You can also write to us directly on <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp +961 70 341 002</a>.'],
    ['When will my order arrive?', 'delivery deliver when arrive time next day sunday 3pm hours', 'Order before <b>3:00 PM</b> and it arrives the <b>next day</b>. Otherwise within <b>48 hours</b>. We deliver everywhere in Lebanon, except on Sundays.'],
    ['Which ages are the meals for?', 'age ages month months baby toddler old 6m 7m suitable', 'All <b>purees are suitable from 6 months</b> and all <b>meals from 7 months</b>. Each product on the Menu shows its age tag (for example 6M+, 12M+ or 24M+).'],
    ['What is in the food?', 'ingredients salt sugar preservatives healthy natural what inside contain', 'Real ingredients only: fresh produce and honest recipes designed by dietitians and cooked by chefs. <b>No added salt, no added sugar, no preservatives.</b> In the <a href="portal.html">Family portal</a> you can see every ingredient of every meal your child ate.'],
    ['My child has an allergy', 'allergy allergies allergic nut egg milk dairy gluten intolerance', 'Tell us when you order, and add the allergy to your child\'s profile in the <a href="portal.html">Family portal</a> — our kitchen then sees a red alert on every order for your child. For anything medical, please follow your doctor\'s advice.'],
    ['How do I store the meals?', 'store storage fridge refrigerate keep freeze freezer', 'Keep meals <b>refrigerated</b> as soon as they arrive, and follow the storage guidance printed on each label.'],
    ['What is the Family portal?', 'portal family record carnet diary account login doctor growth', 'Your child\'s food &amp; growth record: every meal and its ingredients, foods tried, weight and height, monthly photos, vaccine reminders and your doctor\'s notes. <a href="portal.html">Open the Family portal</a>.'],
    ['How can I contact you?', 'contact phone call email instagram facebook reach talk human', 'WhatsApp or call <a href="' + WA + '" target="_blank" rel="noopener">+961 70 341 002</a>, email <b>tinytummylb@outlook.com</b>, or Instagram <b>@tinytummylb</b>.'],
    ['How much does it cost?', 'price prices cost how much pay payment money', 'Prices are shown on each product in the <a href="products.html">Menu</a> when available. For bundles, programs and payment options, ask us on <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.'],
    ['Do you make birthday cakes?', 'cake cakes birthday party celebration', 'Yes — baby-friendly celebration cakes (12M+). Ask us on <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a> about flavours and dates.']
  ];

  var KB = {
    'site-home': { title: 'Home', intro: 'Welcome to Tiny Tummy: healthy puree and finger meals for babies and toddlers, designed by dietitians, cooked by chefs and delivered fresh across Lebanon.', qa: [] },
    'site-menu': { title: 'Menu', intro: 'Every meal we make. Use the tabs to filter Purees, Finger Food or Cakes, check the age tag on each product, and tap <b>Order on WhatsApp</b>.', qa: [
      ['How do I filter the menu?', 'filter tab purees finger cakes category show only', 'Use the tabs above the products: <b>All</b>, <b>Purees</b>, <b>Finger Food</b> or <b>Cakes</b>.'],
      ['What does 6M+ mean?', '6m 7m 12m 24m tag label mean plus', 'It is the minimum age: <b>6M+</b> means from 6 months, <b>24M+</b> from 2 years.']] },
    'site-why': { title: 'Why us', intro: 'Why parents choose Tiny Tummy: dietitian designed, chef crafted, real ingredients only, diverse textures, fresh delivery — and as seen on Shark Tank.', qa: [
      ['Why are the first 1,000 days important?', '1000 days brain development first important why', 'About 80% of a baby\'s brain forms in the first 1,000 days of life, so every meal is a chance to support healthy growth and development.']] },
    'site-how': { title: 'How it works', intro: 'Three steps: choose your meals, we cook them fresh, and we deliver to your door — next day if you order before 3 PM.', qa: [] },
    'site-contact': { title: 'Contact', intro: 'Talk to us by WhatsApp, phone or email — or fill in the form, which opens WhatsApp with your message ready to send.', qa: [
      ['How does the form work?', 'form send message submit', 'Fill in your name, phone and message, then tap <b>Send on WhatsApp</b> — WhatsApp opens with your message ready; just press send.']] },
    'site-pay': { title: 'Pay your invoice', intro: 'This page shows your Tiny Tummy invoice and lets you pay it by card. The payment happens on the secure page of MontyPay, our licensed payment provider: Tiny Tummy never sees your card number.', qa: [
      ['Which cards can I use?', 'card visa mastercard foreign abroad debit credit', 'Visa, Mastercard and other cards, issued in Lebanon or abroad.'],
      ['I paid but it still says unpaid', 'paid unpaid charged pending confirm', 'The bank confirms the payment within a few seconds; reload the page. If your card was charged, there is nothing more to do. Questions: WhatsApp +961 70 341 002.'],
      ['Can I pay another way?', 'whish cash transfer other way', 'Yes — any other way is shown under the button, or ask us on WhatsApp +961 70 341 002.']] },
    'site-report': { title: 'Project report', intro: 'The Tiny Tummy Standard: how the kitchen runs ISO 22000 food safety, lot traceability, quality gates and the delivery protocol.', qa: [] },

    'family': { title: 'Family portal', intro: 'Your children\'s record: growth charts, allergies, vaccines, visits, the doctor\'s notes and milestones. Pick a child at the top, then use the tabs.', qa: [
      ['How do I add my child?', 'add child new kid baby register', 'Tap <b>Add child</b> at the top: name, birth date and sex (needed for the growth charts), birth details and allergies.'],
      ['How do I share with my doctor?', 'share doctor pediatrician send record', 'Tap <b>Share with doctor</b>, find your doctor by name, area or <b>Near me</b>, then <b>Share</b>. You can stop sharing at any time in the <b>Doctors</b> tab.'],
      ['What are the percentiles?', 'percentile growth chart curve who weight height normal', 'They compare your child with the WHO Child Growth Standards: P50 is the middle, and P3 to P97 is the usual range. What matters most is that your child follows their own curve.'],
      ['How do I add a measurement?', 'weight height measure add growth', 'Open <b>Growth</b> and tap <b>New measurement</b>.'],
      ['Where are the next visit and vaccines?', 'visit appointment vaccine reminder calendar', 'At the top of the page, with <b>Add to calendar</b>. All visits are in <b>Visits & notes</b>; vaccines in <b>Health</b>.'],
      ['Does the kitchen know my child\'s allergies?', 'allergy kitchen meals order', 'Yes: active allergies and intolerances in <b>Health</b> are applied to every Tiny Tummy meal.']] },
    'doctor': { title: 'Doctor space', intro: 'Your patients, today\'s visits, overdue vaccines and each child\'s chart: growth with WHO percentiles, allergies and conditions, visits, vaccines, milestones and notes.', qa: [
      ['How do I schedule the next visit?', 'schedule appointment next visit book', 'Open the child, then <b>Schedule visit</b>: date, time, type and reason. The family sees it and can add it to their calendar.'],
      ['How do I record a visit?', 'record visit consultation soap vitals notes', '<b>Record visit</b> (or <b>Start</b> on the dashboard): vitals, complaint, examination, diagnosis and plan. Weight, length and head go to the growth chart.'],
      ['Can I add my own items to the lists?', 'list dropdown add custom allergen diagnosis medication', 'Yes: choose <b>Other (type it)</b> in any drop-down and keep it in your list, or manage them in <b>My pick-lists</b>.'],
      ['How are percentiles calculated?', 'percentile z score who lms chart', 'From the WHO Child Growth Standards (LMS method), with the age corrected for prematurity until 24 months when the weeks at birth are under 37.'],
      ['How do I plan vaccines?', 'vaccine schedule plan', 'In <b>Vaccines</b>, <b>Suggested schedule</b> lists common vaccines with dates from the birth date: tick what fits your protocol.'],
      ['Can I print the record?', 'print pdf summary letter', 'Use <b>Print summary</b> on the child\'s chart, then Print or Save as PDF.']] },
    'portal': { title: 'Family portal', intro: 'Your child\'s record: food diary, foods tried, growth, photos, vaccines and doctor notes. Pick a child at the top, then use the tabs.', qa: [
      ['How do I add a child?', 'add child new baby second kid profile create', 'Tap <b>Add child</b> next to your children\'s names, enter first name and date of birth, allergies, diet notes and your doctor, then <b>Save</b>.'],
      ['Where do I see what my child ate?', 'diary meals ate food eaten ingredients order history', 'Open the <b>Food diary</b> tab and tap any meal: you see every ingredient, the amount per portion and the batch number.'],
      ['What is "Foods tried"?', 'foods tried new taste first list introduced', 'A list built automatically from delivered meals, with the date each food was first eaten and a <b>New</b> tag for recent ones — useful to introduce one new food every 3 days.'],
      ['How do I add weight and height?', 'weight height measure growth chart kg cm add', 'Open <b>Growth</b>, enter the date, weight (kg) and/or height (cm) and tap <b>Save</b>. The charts update straight away.'],
      ['How do I add a photo?', 'photo picture album upload image month', 'Open <b>Photos</b> and tap <b>Add this month\'s photo</b>. One photo a month builds a growing-up album.'],
      ['How do I share with my doctor?', 'doctor share link send pediatrician see view record give open', 'Tap <b>Share with doctor</b>, then send the private link by WhatsApp or email. Your doctor sees the record and can add notes and vaccines, which appear here as reminders.'],
      ['How do I stop the doctor\'s access?', 'revoke stop remove access cancel link new', 'In <b>Profile → Doctor access</b> tap <b>New link (revoke old)</b>. The old link stops working immediately.'],
      ['Where are vaccine reminders?', 'vaccine vaccination reminder visit appointment health', 'In the <b>Health</b> tab. Reminders also appear at the top of the page from 7 days before the due date. Tap <b>Done</b> once it\'s given.'],
      ['What are the "Bravo" messages?', 'bravo milestone stage month congratulations next', 'When your child reaches 6, 7, 9, 12, 18, 24 or 36 months we tell you which food stage starts and suggest suitable meals. It\'s general guidance — always follow your doctor.'],
      ['How do I add an allergy?', 'allergy allergies add edit profile', 'Open <b>Profile</b> → <b>Edit</b> and type allergies separated by commas (for example <i>Eggs, Walnuts</i>). Our kitchen sees them on every order.'],
      ['Is my data private?', 'private privacy safe secure data who see', 'Only your family can see your children\'s records, and only a doctor you send a link to. In this demo the data stays in your own browser.']] },

    'dash-overview': { title: 'Overview', intro: 'Today across the whole operation: orders, pipeline, revenue, margin, stock alerts, complaints and ISO readiness — plus the Advisor\'s tips.', qa: [
      ['What is the Advisor?', 'advisor tips recommendations suggestions', 'Live tips computed from the data: expiring lots, low stock, overdue invoices, follow-ups due, unconfirmed orders and birthdays (cupcake to send).'],
      ['Can I click the boxes?', 'click tiles boxes kpi', 'Yes — most boxes open the matching module.']] },
    'dash-orders': { title: 'Orders', intro: 'Every order from Placed to Delivered. Tap a stage tile to filter, switch between Board and List, and tap an order to open it.', qa: [
      ['How do I move an order forward?', 'confirm move next stage status kitchen dispatch', 'Open the order and use the button at the bottom: Confirm → Send to kitchen → Kitchen done → QC pass → Dispatch → Delivered.'],
      ['How do I create an order?', 'new order create add', 'Tap <b>New order</b> at the top right.'],
      ['What does "late" mean?', 'late overdue red', 'The kitchen has passed the planned finish time for that order.'],
      ['Why is there a red STOP?', 'stop allergy red alert child', 'The order contains an ingredient the child is allergic to (from the Family portal). Call the parent before cooking.']] },
    'dash-doctors': { title: 'Doctors', intro: 'Doctors who signed up on the doctor page. Check the licence, then approve: approved doctors appear in the parents\' directory in the Family portal.', qa: [
      ['How do I approve a doctor?', 'approve accept validate doctor pending', 'Check the licence number and details, then tap <b>Approve</b>. The doctor appears in the directory straight away.'],
      ['What does Suspend do?', 'suspend block remove hide doctor', 'It hides the doctor from the directory and stops their access to the children shared with them. You can approve them again later.'],
      ['Why do I need the access code?', 'access code locked password', 'The page shows doctors\' personal details. It uses the same staff code as the Shopify Store page.']] },
    'dash-finance': { title: 'Finance', intro: 'The books: invoices, credit notes and proformas, payments, collections and emails, the journal and statements, payroll and performance. Uses the staff access code.', qa: [
      ['When does the fiscal year start?', 'fiscal year start fy exercise', 'Finance → Settings → Fiscal year. Lebanese companies usually use the calendar year (1 January). Another start month gives years like 2026-27; numbers restart each fiscal year if the numbering says so.'],
      ['How do I change the invoice numbering?', 'numbering number prefix next invoice sequence', 'Finance → Settings → Document numbering: prefix, pattern ({PREFIX}-{FY}-{SEQ}), digits and when to restart. <b>Set next</b> jumps forward (e.g. after an old invoice book); numbers are never reused.'],
      ['How do I cancel or correct an invoice?', 'cancel correct credit note mistake void avoir', 'Never delete it: <b>Credit note</b> cancels all or part of it and reverses the VAT; <b>Correct</b> issues a full credit note and opens a new invoice with all the data (payments move to it).'],
      ['What is the customer number (CU-000001)?', 'customer number cu client code id account number', 'Every customer gets a number the first time they appear (order, invoice or payment), oldest customers first: CU-000001, CU-000002… It never changes and is never reused. It shows in Finance → Customers (search by it), on the customer page, the statement and printed invoices. Ask me “CU-000012” opens that customer. Prefix and digits: Finance → Settings → Document numbering, row Customer.'],
      ['Are online-store orders invoices?', 'order orders invoice shopify store pending paid tax invoice', 'Yes. Every order not cancelled counts as an invoice numbered with the order (#5793), under Invoices and on the customer page and statement. A paid order is settled; a pending one stays to collect until the store marks it paid. <b>Tax invoice</b> on the order issues a TT-numbered tax invoice for a customer who needs one, and the order then shows only once.'],
      ['Can I issue an invoice of 0?', 'zero amount free 0', 'No, by default. Settings → Rules → “Block invoices with amount 0”.'],
      ['What is a proforma?', 'proforma quote devis', 'A quote with its own numbering (PF-…). It posts nothing; <b>Convert to invoice</b> issues the real invoice.'],
      ['How do I record a payment?', 'payment receipt partial paid whish cash cheque', 'Invoices or Payments → <b>Receive a payment</b>: pick the method, the amount and the invoices it pays (part payments allowed). Card payments on the pay link record themselves.'],
      ['Where is a customer’s statement?', 'customer statement account balance unused credit advance transactions client', 'Finance → <b>Customers</b>: one line per customer with receivables, overdue and unused credits. Open one for their transactions, payments (with the unused amount of each) and the <b>statement of account</b> with running balance for any period — print it or email it.'],
      ['What is an unused credit?', 'unused credit advance on account apply prepaid', 'Money a customer paid that is not on an invoice yet (paid in advance or more than due). On the customer page, <b>Apply</b> puts it on their open invoices; no new journal entry is needed.'],
      ['How is NSSF calculated?', 'nssf cnss social security rate flat ceiling', 'Finance → Settings → Payroll: each share (employee, employer) is a <b>% of the salary</b> or a <b>flat amount</b> per person per month, with an optional salary ceiling for the %. In Payroll you can type one person’s NSSF amount for the month.'],
      ['How do reminders work?', 'collection reminder overdue email whatsapp statement', 'Collections shows the aging and the next step for each invoice (reminder 1, 2, final). Tick invoices and send, or use WhatsApp. Edit the texts in Email templates.'],
      ['How do I close a month?', 'close month lock journal shopify sales', 'Accounting → Month close: post the online-store sales, cost of food, purchases and costs (amounts are proposed), post the salaries in Payroll, then <b>Lock</b>.'],
      ['Where are the P&L and balance sheet?', 'profit loss balance sheet trial balance ledger vat return', 'Accounting: journal, general ledger, trial balance, profit & loss, balance sheet, VAT return and chart of accounts, each with CSV.']] },
    'dash-analytics': { title: 'Analytics', intro: 'Sales, customer lifetime value (LTV) and acquisition cost (CAC), product costing and P&L, VAT and tax invoices. Uses the staff access code.', qa: [
      ['What is LTV?', 'ltv lifetime value customer worth', 'How much a customer brings over time. <b>First-year value</b> uses customers who joined 12 to 24 months ago; gross profit takes off food cost, packaging, delivery and fees.'],
      ['How is CAC worked out?', 'cac acquisition cost marketing spend', 'Marketing spend of the month ÷ new paying customers that month. Type the spend in the grid at the bottom of the <b>LTV & CAC</b> tab, then Save.'],
      ['Where do product costs come from?', 'cost costing margin recipe bom food cost', 'From the recipe linked to each Shopify product (ingredients and kitchen time in Recipes · BOM). Products without a recipe cost use the default food cost % set in Settings.'],
      ['How is VAT calculated?', 'vat tax 11 collected paid net', 'From each order total at the VAT rate in Settings (11% by default, prices include VAT). Type the VAT paid on purchases per month; the page shows the net VAT.'],
      ['How do I make a tax invoice?', 'invoice tax invoice issue print company', 'Invoices tab → <b>New tax invoice</b>, pick the order, check the bill-to details and issue. Numbers are sequential and never reused; a mistake is voided, not deleted.'],
      ['How does a customer pay an invoice by card?', 'pay link card payment montypay paid unpaid whatsapp collect', 'Invoices tab → <b>Pay link</b> on the invoice → copy it or <b>Send on WhatsApp</b>. The customer opens it, sees the invoice and pays by card on MontyPay\'s secure page; the invoice turns <b>paid</b> by itself. Money received another way (cash, Whish, transfer): <b>Paid</b> button.'],
      ['How do customers send their invoice details?', 'invoice request form customer company vat number', 'Share the form link (Invoices tab → Copy the customer form link). Their requests appear in the Invoices tab with an <b>Issue</b> button.'],
      ['How do I get the full report?', 'report pdf print export csv', 'Tap <b>Full report</b> at the top, then Print → Save as PDF. The Full report tab also has CSV downloads.']] },
    'dash-shopify': { title: 'Shopify Store', intro: 'The online store\'s orders, customers and products, synced from Shopify every 30 minutes. Needs the Shopify access code once per browser.', qa: [
      ['Where do I get the access code?', 'access code password key enter locked', 'A super admin gives it to you. Enter it once on this page; <b>Forget</b> (the exit icon at the top) removes it from this browser.'],
      ['How fresh is the data?', 'sync fresh update late new order refresh', 'It syncs by itself every 30 minutes (time shown at the top). <b>Sync now</b> pulls the latest orders right away; <b>Reload</b> just re-reads what is already synced.'],
      ['Why don\'t I see old orders?', 'old orders history 60 days missing', 'Shopify gives this connection the orders of the last 60 days. Orders already synced stay on the page after that.'],
      ['Can I change an order here?', 'edit change fulfil refund cancel shopify', 'No, this page only reads. Tap the order number to open it in Shopify and change it there; the change appears here at the next sync.'],
      ['What does "to fulfil" mean?', 'fulfil fulfill unfulfilled open send ship', 'Orders not cancelled and not yet marked fulfilled in Shopify. The tile at the top filters the list to them.'],
      ['Do online orders go to the kitchen?', 'transfer automatic orders kitchen pipeline import new online', 'Yes. A new online order appears by itself in <b>Sales → Orders</b>, awaiting confirmation, within about 30 seconds, with a sound and a pop-up. Confirm it there as usual.'],
      ['How do I link a product to its recipe?', 'link recipe bom product ingredients map all', 'It is automatic: every active product is linked to the recipe with the same name, or a recipe is created from it (<b>Link all products to recipes</b> on the Products tab does it at once). Change a link in the <b>Recipe (BOM)</b> column, then add the ingredients and steps of new recipes in Recipes · BOM.'],
      ['An online order did not reach Orders', 'missing not imported no recipe skipped', 'Keep the dashboard open with the access code entered; orders of the last 3 days arrive when it opens. An item set to <i>not linked</i> by hand is left out of the order and noted in its history.'],
      ['How do I get desktop alerts?', 'alert notification desktop sound bell', 'Tap <b>Alerts</b> at the top of this page and allow notifications. Keep the dashboard open in a tab.']] },
    'dash-programs': { title: 'Age programs', intro: 'Subscription meal programs per age band, with weekly plans, enrolments and monthly recurring revenue.', qa: [
      ['How do I enrol a family?', 'enroll enrol add family subscriber', 'Tap <b>Enroll</b> on the program card; use <b>−</b> to remove one.']] },
    'dash-kitchen': { title: 'Kitchen', intro: 'The production floor: each order\'s steps with timers, the station load chart and who is assigned. Steps are assigned automatically.', qa: [
      ['How are people assigned?', 'assign assigned automatic who person auto', 'Automatically when an order is confirmed: only people allowed at that station, kitchen staff first, least busy first. Change anyone from the dropdown, or tap <b>Re-balance</b>.'],
      ['How do I start or finish a step?', 'start done finish timer step', 'Tap <b>Start</b> to run the timer, then <b>Done</b>. Cook and Blast chill ask for the measured temperature (critical control points).'],
      ['Why can\'t someone start a step?', 'cannot refused station permission blocked', 'They don\'t hold that kitchen station. A manager can grant it in <b>Team · Access</b>.'],
      ['What is the alarm?', 'alarm overdue buzzer timer late', 'When a step runs past its planned minutes, the timer turns red and a buzzer sounds while the page is open.']] },
    'dash-bom': { title: 'Recipes · BOM', intro: 'Each recipe\'s ingredients per portion and process steps with minutes. Tap a recipe to open it; costs and margins update live.', qa: [
      ['How is the cost calculated?', 'cost margin calculate full food price', 'Full cost = ingredient cost per portion + kitchen time (minutes × hourly rate ÷ portions per batch). Margin = price − full cost.'],
      ['How do I add an ingredient line?', 'add ingredient line recipe', 'Open the recipe and tap <b>Add ingredient line</b>, then choose the ingredient and quantity.'],
      ['What do the step names do?', 'step name cook chill portion pack ccp', 'Names containing <i>cook</i> or <i>chill</i> become temperature checks, <i>portion</i> opens the portioning sheet and <i>pack</i> prints the lot label.']] },
    'dash-inventory': { title: 'Inventory', intro: 'Every ingredient and lot. Low items are re-ordered automatically and lots are used first-expired-first-out.', qa: [
      ['How do I receive stock?', 'receive delivery stock arrived lot add', 'Tap <b>Receive stock</b>, pick the item, then enter lot number, quantity, expiry and location.'],
      ['How do I scan a supplier invoice?', 'scan invoice photo pdf supplier goods arrived camera ocr facture', 'When the goods arrive tap <b>Scan supplier invoice</b>, take a photo of the invoice or pick the PDF. The form opens filled in (supplier, number, dates, every line with quantity, cost, lot, expiry and where to put it away). Check it and tap <b>Post invoice</b>: everything goes into stock at once and the invoice into payables.'],
      ['How do I enter many items at once?', 'many lines bulk paste excel list several items one invoice', 'In <b>Post invoice</b> (or after a scan) type the lines in the table — <b>＋ 10 lines</b> adds more — or open <b>Paste many lines at once</b> and paste from Excel or a typed list. One invoice number covers all the lines.'],
      ['Will it create a duplicate item (Carot / Carrots)?', 'duplicate item spelling carot new item create', 'No. A name close to an existing item is matched to it (shown as → Carrots). Only an item that is really not in the inventory is created, and you confirm it first.'],
      ['Where is each lot put away?', 'location fridge shelf put away place store', 'Filled automatically: where that item was last stored, else by its category (vegetables and fruit Fridge A, dairy Fridge B, dry goods Dry store). You can change it on the line.'],
      ['What does Auto reorder do?', 'auto reorder requisition automatic minimum', 'When the item falls below its minimum, a requisition opens automatically to refill it to its maximum.'],
      ['What is FEFO / next out?', 'fefo next out expire first', 'First-Expired-First-Out: the kitchen always uses the lot that expires soonest — marked <b>next out</b>.'],
      ['How do I write off a lot?', 'write off expired damaged remove bin', 'Tap the bin icon on the lot (or <b>Write off</b> in Needs attention) and give the reason.']] },
    'dash-requisitions': { title: 'Requisitions', intro: 'Purchase requests: opened automatically below minimum, approved by a manager, then received as a lot.', qa: [
      ['How do I approve?', 'approve requisition purchase', 'Tap <b>Approve</b> on a pending line; once the goods arrive tap <b>Receive</b>.']] },
    'dash-delivery': { title: 'Dispatch & Delivery', intro: 'Ready orders get the least-busy driver automatically — one tap dispatches. Track every delivery live.', qa: [
      ['How is the driver chosen?', 'driver agent choose auto assign', 'The on-duty driver with the fewest deliveries right now is pre-selected (marked Auto). You can pick another.'],
      ['How do I report a delay?', 'delay late traffic 15', 'Tap the alarm button on the delivery card: +15 minutes, and the customer is told automatically.'],
      ['How do I take a driver off duty?', 'off duty switch driver agent', 'Use the switch next to the driver in <b>Delivery agents</b>. Off-duty drivers are never chosen.']] },
    'dash-suppliers': { title: 'Suppliers · Payables', intro: 'Suppliers and staff payments in one book: invoices, paid/unpaid/overdue, spend charts. Posting a goods invoice receives its lots into stock.', qa: [
      ['How do I post an invoice?', 'post invoice add bill', 'Tap <b>Post invoice</b>, choose the provider and add the lines; goods lines go straight into stock.'],
      ['Can I scan an invoice?', 'scan invoice photo pdf camera ocr', 'Yes — <b>Scan supplier invoice</b> reads a photo or PDF and fills the form; you check and post. The scan stays on the invoice (camera icon on its row).'],
      ['Where is a supplier\'s full file?', 'supplier file statement ledger balance account history', 'Tap the supplier\'s name (or <b>File</b>): balance, aging, the statement of account with running balance, invoices, payments, items supplied with price changes and details. <b>Statement</b> prints it or saves it as PDF.'],
      ['How do I record a payment?', 'payment pay transfer cheque cash partial record', 'In the supplier file tap <b>Record payment</b>: amount, date, method and reference. It settles the oldest invoices first (or the one you choose); a partial payment leaves the rest to pay.'],
      ['How do I mark it paid?', 'paid pay mark unpay', 'Tap <b>Mark paid</b> on the invoice row (or <b>Unpay</b> to undo).']] },
    'dash-iso': { title: 'ISO 22000', intro: 'The food-safety readiness checklist, clause by clause. Set each item to done, in progress or not done, with owner and evidence.', qa: [
      ['How do I update an item?', 'update flag status done progress', 'Change the coloured dropdown on the row and fill owner and evidence reference.']] },
    'dash-complaints': { title: 'Complaints', intro: 'Every customer voice — complaints, questions, suggestions and praise — with priority, owner, follow-up date and status.', qa: [
      ['How do I log feedback?', 'log new complaint feedback add', 'Tap <b>Log feedback</b> and fill in the details.'],
      ['How do I pass a case to someone?', 'pass ball assign reassign hand over', 'Use the arrow button (Pass the ball) to hand it to a person or a role with a note.']] },
    'dash-chat': { title: 'Team chat', intro: 'Kitchen, delivery and management channels in one place.', qa: [] },
    'dash-notify': { title: 'Notifications', intro: 'Send push messages to customers or roles and see what was sent, delivered and opened.', qa: [] },
    'dash-audit': { title: 'Activity log', intro: 'Every action with who, when and what — filter by user or search; export as CSV.', qa: [] },
    'dash-users': { title: 'Team & Access', intro: 'Who is on the team, what each role may do, and which kitchen stations each person can work.', qa: [
      ['How do I add someone?', 'add team member employee staff new', 'Tap <b>Add team member</b>, choose a role and the kitchen stations they may work.'],
      ['How do I change permissions?', 'permission role access switch allow', 'Open the <b>Role permissions</b> tab and use the switches — they apply to everyone in that role.'],
      ['How do I see what someone sees?', 'view as act as impersonate eye', 'Press the eye button on their card; press <b>Back to super admin</b> (bottom-left) to return.'],
      ['How do I create a new role?', 'new role create custom add role', 'Open the <b>Roles</b> tab and tap <b>New role</b>: name it, describe it and copy the permissions of an existing role, then adjust it in <b>Role permissions</b> and <b>Page access</b>.'],
      ['How do I choose which pages a role or a person can open?', 'page access pages open menu block allow role person', '<b>Page access</b> tab: every page is listed (new pages appear automatically); per role set Default, Allowed or Blocked. For one person, tap <b>Access</b> on their card.'],
      ['Who can see children\'s names?', 'children names child gdpr privacy confidential agreement sign', 'Only people given <b>Children\'s names &amp; health data</b> (by role, or per person with <b>Access</b> on their card) <b>and</b> who signed the confidentiality agreement. Everyone else sees a code like Child #K7Q2; allergies always stay visible. The register is at the bottom of the Team tab.'],
      ['How do I sign the confidentiality agreement?', 'sign agreement gdpr confidential', 'When you are given access, a banner asks you to <b>Read and sign</b>: tick the two boxes, type your full name and sign with your finger or the mouse.']] },
    'dash-cahier': { title: 'Cahier des charges', intro: 'How the whole platform works, always in its current version, in French and English (PDF or Word). Every earlier version is listed below.', qa: [
      ['Is this the latest version?', 'latest current version new updated', 'Yes — this page always opens the version in force; it is updated with every change to the platform.'],
      ['How do I go back to an older version?', 'rollback previous older version restore back', 'Download it from <b>Previous versions</b>. To make it the version in force again: GitHub → Actions → <b>Cahier des charges — rollback</b>, type the version (e.g. V1.0).'],
      ['Who can see this page?', 'who access see permission', 'Anyone whose role (or person) holds <b>Cahier des charges</b> in <b>Team · Access</b>; managers by default.']] },
    'dash-settings': { title: 'Settings', intro: 'Connection to the database and demo data reset.', qa: [] }
  };
  var DASH_COMMON = [
    ['How do I save a view?', 'save view filters saved default favourite layout', 'Set the filters and layout you want, then press <b>Save view</b> and give it a name. Pick it again from <b>Saved views</b>; the star makes it the default when the page opens.'],
    ['How do I change my start page?', 'start page home landing open first default page', 'Open the page you want and press <b>Set as start page</b> at the top right. Press it again to go back to Overview.'],
    ['How do I find a page?', 'find page menu search favourites star group ctrl k', 'Type in <b>Find a page</b> at the top of the menu (or press Ctrl K) and Enter. Star a page in the menu to keep it in your <b>Favourites</b>.'],
    ['Is every click recorded?', 'click log record trace history activity who did', 'Yes — every click, field change and page opened is written to the <b>Activity Log</b> with your name, the date and the time, next to every action.'],
    ['Is this real data?', 'demo real data saved browser', 'This is demo mode: everything works and is saved in this browser. Once Supabase is connected, data is shared by the whole team with real logins.'],
    ['Why can\'t I see a module?', 'cannot see missing permission locked access', 'Your role doesn\'t hold that permission. A super admin can grant it in <b>Team · Access</b>.'],
    ['How do I switch user?', 'switch user act as login bottom left', 'Use the selector at the bottom-left of the menu (super admin only).']
  ];

  /* ── which page are we on? ───────────────────────────────────────────── */
  function pageId() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (f === 'dashboard.html') return 'dash-' + (window.current || (location.hash || '#overview').slice(1) || 'overview');
    if (f === 'portal.html') return 'portal';
    if (f === 'family.html') return 'family';
    if (f === 'doctor.html') return 'doctor';
    return { 'index.html': 'site-home', '': 'site-home', 'products.html': 'site-menu', 'why-us.html': 'site-why',
      'how-it-works.html': 'site-how', 'contact.html': 'site-contact', 'project-report.html': 'site-report', 'pay.html': 'site-pay' }[f] || 'site-home';
  }
  /* Staff questions about the live operation: answered by js/ask-ops.js (window.ttOpsAsk) */
  var OPS_QA = [
    ['My orders', 'my orders tasks steps deliveries cases', 'Open <b>Kitchen</b> for your steps and <b>Dispatch · Agents</b> for your deliveries.'],
    ['Delivered today', 'delivered today', 'See <b>Dispatch · Agents</b> → delivered today.'],
    ['What is to prepare?', 'prepare kitchen production', 'See the <b>Kitchen</b> module.'],
    ['Ready to dispatch', 'ready dispatch', 'See <b>Dispatch · Agents</b>.'],
    ['Late orders', 'late delayed overdue', 'Late orders are flagged red in <b>Orders</b> and <b>Kitchen</b>.']
  ];
  function entry(id) {
    var e = KB[id] || KB['site-home'];
    var dash = id.indexOf('dash-') === 0;
    var common = dash ? DASH_COMMON : id === 'portal' ? SITE_COMMON.slice(4, 5).concat(SITE_COMMON.slice(7, 8)) : SITE_COMMON;
    if (dash && window.ttOpsAsk) return { title: e.title, ops: true,
      intro: e.intro + '<br><br>Ask me about <b>your orders</b>, <b>deliveries today</b>, <b>what to prepare</b>, a <b>client</b> (e.g. <i>Rana</i>), an <b>item</b> (e.g. <i>carrots</i>) or an order number — I take you there.',
      qa: OPS_QA.concat(e.qa, common) };
    return { title: e.title, intro: e.intro, qa: e.qa.concat(common) };
  }

  /* ── matching ────────────────────────────────────────────────────────── */
  var STOP = 'a an the i my me is are do does how what when where why can to of for in on it this that you your with and or be we our'.split(' ');
  function words(t) { return String(t).toLowerCase().replace(/[^a-z0-9؀-ۿ ]+/g, ' ').split(/\s+/).filter(function (w) { return w && STOP.indexOf(w) < 0; }); }
  function stem(w) { return w.replace(/(ies|es|s|ing|ed)$/, ''); }
  function answer(q, e) {
    var qw = words(q).map(stem); if (!qw.length) return null;
    var best = null, bestScore = 0;
    e.qa.forEach(function (item) {
      var kw = words(item[0] + ' ' + item[1]).map(stem), score = 0;
      qw.forEach(function (w) { if (kw.indexOf(w) >= 0) score += 2; else if (w.length > 3 && kw.some(function (k) { return k.indexOf(w) === 0 || w.indexOf(k) === 0; })) score += 1; });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    return bestScore >= 2 ? best : null;
  }

  /* ── UI ──────────────────────────────────────────────────────────────── */
  var SVG = {
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG[n] + '</svg>'; }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  var css = '' +
    '.tth-btn{position:fixed;right:18px;bottom:18px;z-index:900;display:flex;align-items:center;gap:8px;background:#123c56;color:#fff;border:none;border-radius:999px;padding:12px 20px;font:700 14px Quicksand,system-ui,sans-serif;box-shadow:0 10px 28px rgba(14,51,69,.35);cursor:pointer;transition:transform .15s}' +
    '.tth-btn:hover{transform:translateY(-2px)}.tth-btn svg{font-size:20px;color:#f0b64b}' +
    '.tth-panel{position:fixed;right:18px;bottom:78px;z-index:901;width:370px;max-width:calc(100vw - 24px);height:min(560px,calc(100vh - 110px));background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(14,51,69,.35);display:none;flex-direction:column;overflow:hidden;font:14px/1.5 Quicksand,system-ui,sans-serif;color:#17455e}' +
    '.tth-panel.on{display:flex}' +
    '.tth-h{background:#123c56;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}.tth-h .bi{width:34px;height:34px;border-radius:10px;background:#f0b64b;color:#123c56;display:grid;place-items:center;font-size:18px}' +
    '.tth-h b{display:block;font-family:"Baloo 2",Quicksand,sans-serif;font-size:16px;line-height:1.2}.tth-h small{color:#c9d9e2;font-size:12px}' +
    '.tth-h button{margin-left:auto;background:rgba(255,255,255,.12);border:none;color:#fff;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;cursor:pointer;font-size:16px}' +
    '.tth-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f8f4ea}' +
    '.tth-msg{max-width:88%;padding:9px 12px;border-radius:14px;font-size:13.5px}.tth-msg a{color:#2f6fb0;font-weight:700}' +
    '.tth-msg.bot{background:#fff;border:1px solid #e7e1d2;border-bottom-left-radius:4px;align-self:flex-start}' +
    '.tth-msg.me{background:#123c56;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}' +
    '.tth-intro{background:#fff8e6;border:1px solid #f3dca6;border-radius:14px;padding:10px 12px;font-size:13.5px}' +
    '.tth-chips{display:flex;flex-wrap:wrap;gap:6px}.tth-chips button{border:1.5px solid #d8d0bd;background:#fff;color:#17455e;border-radius:999px;padding:5px 11px;font:600 12.5px Quicksand,system-ui,sans-serif;cursor:pointer;text-align:left}' +
    '.tth-chips button:hover{border-color:#f0b64b;background:#fffaf0}' +
    '.tth-f{display:flex;gap:8px;padding:10px;border-top:1px solid #e7e1d2;background:#fff}' +
    '.tth-f input{flex:1;border:1.5px solid #e7e1d2;border-radius:999px;padding:9px 14px;font:14px Quicksand,system-ui,sans-serif;color:#17455e;min-width:0}' +
    '.tth-f input:focus{outline:2px solid #17455e;border-color:#17455e}' +
    '.tth-f button{width:40px;height:40px;border-radius:50%;border:none;background:#f0b64b;color:#123c56;display:grid;place-items:center;font-size:17px;cursor:pointer;flex-shrink:0}' +
    '@media (max-width:640px){.tth-btn{padding:11px 16px;font-size:13.5px}.tth-panel{right:8px;left:8px;width:auto;max-width:none;bottom:74px;height:min(70vh,560px)}}' +
    '@media print{.tth-btn,.tth-panel{display:none!important}}';

  var panel, body, lastId = null;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var btn = document.createElement('button');
    btn.className = 'tth-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Ask me'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span>Ask me</span>';
    panel = document.createElement('div'); panel.className = 'tth-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask me');
    document.body.appendChild(btn); document.body.appendChild(panel);
    btn.addEventListener('click', function () {
      var on = !panel.classList.contains('on');
      if (on) open(); else panel.classList.remove('on');
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    window.addEventListener('hashchange', function () { if (panel.classList.contains('on') && pageId() !== lastId) open(); });
  }
  function open() {
    var id = pageId(), e = entry(id); lastId = id;
    panel.innerHTML = '<div class="tth-h"><span class="bi">' + svg('bot') + '</span><div><b>Ask me · ' + esc(e.title) + '</b><small>Ask anything about this page</small></div>' +
      '<button type="button" aria-label="Close Ask me">' + svg('x') + '</button></div>' +
      '<div class="tth-body"><div class="tth-intro">' + e.intro + '</div><div class="tth-chips">' +
      e.qa.slice(0, e.ops ? 8 : 6).map(function (q, i) { return '<button type="button" data-i="' + i + '">' + esc(q[0]) + '</button>'; }).join('') + '</div></div>' +
      '<form class="tth-f"><input placeholder="Type your question…" aria-label="Your question" autocomplete="off"><button type="submit" aria-label="Send">' + svg('send') + '</button></form>';
    panel.classList.add('on');
    body = panel.querySelector('.tth-body');
    panel.querySelector('.tth-h button').onclick = function () { panel.classList.remove('on'); };
    panel.querySelectorAll('.tth-chips button').forEach(function (b) { b.onclick = function () { ask(e.qa[+b.dataset.i][0], e); }; });
    panel.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault(); var inp = panel.querySelector('input'); var q = inp.value.trim(); if (!q) return; inp.value = ''; ask(q, e);
    };
    setTimeout(function () { var i = panel.querySelector('input'); if (i && window.innerWidth > 640) i.focus(); }, 50);
  }
  function add(html, who) { var m = document.createElement('div'); m.className = 'tth-msg ' + who; m.innerHTML = html; body.appendChild(m); body.scrollTop = body.scrollHeight; }
  function ask(q, e) {
    add(esc(q), 'me');
    var ops = null;
    if (e.ops) { try { ops = window.ttOpsAsk(q); } catch (err) { ops = null; } }
    var hit = ops ? null : (answer(q, e) || answer(q, entry('site-home')));
    setTimeout(function () {
      if (ops) add(ops, 'bot');
      else if (hit) add(hit[2], 'bot');
      else if (pageId().indexOf('dash-') === 0) add('I don\'t have an answer for that yet. Try one of the suggestions above, or ask your manager in <b>Team chat</b>.', 'bot');
      else add('I\'m not sure about that one. Our team will gladly help on <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp +961 70 341 002</a>.', 'bot');
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
