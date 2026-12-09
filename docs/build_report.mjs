import fs from 'node:fs'
import { REL, ENT } from './build_diagrams_data.mjs'
const screens = [['01-signin', 'Sign in', 'Entry screen with the 3D hero illustration and language switch.', 'Signs in by e-mail and password (demo password demo1234). Wrong details show an inline error. Four demo accounts sign in with one click.', 'sp_GetUserByEmail'], ['02-register-errors', 'Create account (validation)', 'Registration form after submitting it empty.', 'Checks names (letters, 2-50), e-mail format and uniqueness, and password strength (8+ characters with letters and numbers). New members get 30 credits as a Bonus ledger row.', 'sp_RegisterUser'], ['03-home', 'Home', 'Personalised landing page.', 'Greeting, big search with popular skills, a 3D hero that reacts to the mouse, and the next session with a Join button.', 'sp_UpcomingSessions'], ['04-home-2', 'Home: categories and top teachers', 'Discovery sections.', 'Eight 3D category tiles with teacher counts, top-rated teachers and wishlist-based recommendations.', 'sp_ExploreSkills, sp_WishlistMatches'], ['05-home-3', 'Home: how it works', 'Onboarding sections.', 'Three illustrated steps, community numbers and a "Start teaching" call to action.', '—'], ['06-explore', 'Explore', 'Marketplace of teaching offers.', 'Every offer as a card with a cover photo, level, teacher, rating, country and price. Teachers can be saved with the heart.', 'sp_ExploreSkills, sp_TeachersForSkill'], ['07-explore-filtered', 'Explore: filters', 'Filtering and sorting.', 'Filter by category, maximum price, rating, level and "available this week"; sort by best match, rating or price; clear all filters.', 'sp_ExploreSkills'], ['08-teacher', 'Teacher profile', 'Public page of one teacher.', 'Headline, rating, sessions taught, languages, trust badges, about text, offered skills with evidence, and reviews with a rating breakdown.', 'sp_MemberProfile'], ['09-booking-picked', 'Booking card', 'Request a session.', "Pick one of the next 14 days, then one of the teacher's free weekly time slots. Booked and already-requested times are disabled. Shows the price snapshot and balance after the session.", 'sp_CreateRequest'], ['10-request-sent', 'Request sent', 'Confirmation dialog.', 'Summary of the requested session with a shortcut to My learning.', 'sp_CreateRequest'], ['11-learning-requests', 'My learning: requests', 'Requests sent by the learner.', 'Waiting, declined and cancelled requests. Pending ones can be cancelled; declined ones can be booked again.', 'sp_MyRequests, sp_CancelRequest'], ['12-learning-upcoming', 'My learning: upcoming', 'Confirmed sessions.', 'Join, copy the meeting link, cancel, or mark the session complete (moves the credits).', 'sp_MySessions, sp_CompleteSession'], ['13-review', 'Write a review', 'Review dialog.', '1-5 stars and optional text. Only participants of a completed session, never yourself, once per session and recipient.', 'sp_AddReview'], ['14-teaching', 'Teaching', "The teacher's workspace.", 'Earnings, learners taught and rating; incoming requests to accept or decline; upcoming and past teaching sessions; the skills offered.', 'sp_MyRequests, sp_RespondToRequest'], ['15-accepted', 'Request accepted', 'After accepting a request.', 'Accepting creates exactly one session and is refused if it overlaps another confirmed booking. Undo is available.', 'sp_RespondToRequest'], ['16-add-skill-errors', 'Add a skill (validation)', 'Offer form.', 'Skill, level, price (whole number 1-20), years of experience (0-60) and evidence. Skills already offered are hidden.', 'sp_SaveUserSkill'], ['17-availability-error', 'Availability (validation)', 'Weekly time slots.', 'Rejects an end time before the start time and slots that overlap on the same day.', 'sp_AddAvailability'], ['18-availability', 'Availability', 'Weekly time slots.', "Seven-day view of the teacher's recurring slots. Slots used by open bookings cannot be removed.", 'sp_AddAvailability'], ['19-wallet', 'Wallet', 'Credit ledger.', 'Balance with a 3D coin, total earned and spent, and every transaction with its type (Bonus, Credit, Debit, AdminAdjustment).', 'sp_Wallet'], ['20-wishlist', 'Wishlist', 'Skills the member wants to learn.', 'Ordered by priority (move up/down), teacher count and lowest price per skill, plus saved teachers.', 'sp_MyWishlist'], ['21-wishlist-add', 'Add to wishlist', 'Skill picker.', 'Searchable list of skills not yet on the wishlist.', 'sp_AddWanted'], ['22-notifications', 'Notifications', 'Event feed.', 'New requests, confirmations, declines, reviews and admin adjustments, with unread markers and "mark all as read".', 'sp_Bootstrap, sp_MarkNotificationsRead'], ['23-profile', 'Profile and settings', 'Account page.', 'Edit name, country, time zone and headline with validation; switch theme and language; reset the demo data.', 'sp_UpdateProfile, sp_ChangePassword'], ['24-brand', 'Brand guidelines', 'Identity page.', 'Logo on light, dark and blue, app icon, colour palette (click to copy), typography and 3D style rules.', '—'], ['25-account-menu', 'Account menu', 'Global menu.', 'Public profile, wishlist, wallet, settings, administration (admins only), language, theme and sign out.', '—'], ['26-admin', 'Administration', 'Admin only.', 'All members with e-mail, country, role and balance; credits in circulation and pending requests. Buttons open the platform reports and the Add admin form.', 'sp_Bootstrap, sp_AdminAdjustCredits'], ['27-admin-adjust-error', 'Adjust credits (validation)', 'Admin dialog.', 'Non-zero whole amount, a required reason, and the balance can never go below zero. Written to the ledger as AdminAdjustment.', 'sp_AdminAdjustCredits'], ['28-ar-home', 'Home in Arabic', 'Right-to-left layout.', 'Every screen is fully translated and mirrored, with Arabic fonts, dates and correct plural forms.', '—'], ['29-ar-explore', 'Explore in Arabic', 'Right-to-left layout.', 'Skills, categories, countries and teacher names are bilingual data.', '—'], ['30-ar-teacher', 'Teacher profile in Arabic', 'Right-to-left layout.', 'Booking card, reviews and badges in Arabic.', '—'], ['31-ar-teaching', 'Teaching in Arabic', 'Right-to-left layout.', 'Requests, sessions and skills in Arabic.', '—'], ['32-ar-wallet', 'Wallet in Arabic', 'Right-to-left layout.', 'Ledger with Arabic dates and amounts.', '—'], ['33-ar-dark-home', 'Dark theme', 'Dark colour scheme.', 'Complete dark theme, remembered between visits.', '—'], ['34-ar-dark-explore', 'Explore, dark theme', 'Dark colour scheme.', 'Cover photos and cards adapted to the dark theme.', '—'], ['35-mobile-home', 'Phone: home', 'Responsive layout.', 'Bottom navigation bar and single-column sections.', '—'], ['36-mobile-explore', 'Phone: explore', 'Responsive layout.', 'Scrollable filters and full-width cards.', '—'], ['37-mobile-teacher', 'Phone: teacher profile', 'Responsive layout.', 'Profile and booking stacked for small screens.', '—']]
const extra = [['38-change-password', 'Change password', 'Profile: account security.', 'Asks for the current password, the new one and a confirmation. The current password must be correct, the new one needs 8+ characters with letters and numbers and must differ from the old one. The new hash is PBKDF2-SHA256 and a notification is sent.', 'sp_GetAccount, sp_ChangePassword'],
  ['39-add-admin-errors', 'Add admin (validation)', 'Administration: create another admin.', 'Only admins see this form. Names, e-mail format and uniqueness, and password strength are checked in the browser, again in C#, and the role again inside the stored procedure.', 'sp_CreateAdmin'],
  ['40-reports-mine-1', 'Reports: my activity', 'Statistics for the signed-in member.', 'Sessions learned and taught with hours, credits earned and spent, average rating received, and two monthly charts for the last six months.', 'sp_ReportMember'],
  ['41-reports-mine-2', 'Reports: requests and ratings', 'Teaching statistics.', 'Requests received, confirmed, declined and upcoming, the acceptance rate, and the distribution of star ratings received.', 'sp_ReportMember'],
  ['42-reports-mine-3', 'Reports: skills', 'Per-skill detail.', 'Sessions, credits and average rating for every skill the member teaches, and every skill they learned.', 'sp_ReportMember'],
  ['43-reports-platform-1', 'Platform report: overview', 'Managerial report (admins only).', 'Members and admins, active members (a session in the last 90 days), requests and acceptance rate, completed sessions, credits transferred and in circulation, average rating, pending requests, and a 12-month activity chart.', 'sp_ReportAdmin'],
  ['44-reports-platform-2', 'Platform report: months, statuses and credit flow', 'Managerial report.', 'Monthly summary (new members, requests, completed sessions, credits), requests by status, and credits by transaction type.', 'sp_ReportAdmin'],
  ['45-reports-platform-3', 'Platform report: categories', 'Managerial report.', 'For each category: teachers, offers, average price, completed sessions, credits and average teacher rating.', 'sp_ReportAdmin'],
  ['46-reports-platform-4', 'Platform report: top skills and teachers', 'Managerial report.', 'The ten most booked skills (with teachers, wishlist demand and rating) and the ten teachers with the most completed sessions.', 'sp_ReportAdmin'],
  ['47-reports-platform-5', 'Platform report: countries and demand', 'Managerial report.', 'Members by country, and skills wanted by more members than there are teachers (where the platform needs teachers).', 'sp_ReportAdmin'],
  ['48-ar-reports', 'Reports in Arabic', 'Right-to-left layout.', 'Every report is translated, with Arabic month names. The Print report button produces a clean printed page.', 'sp_ReportAdmin']]
const shots = [...screens, ...extra]
const T = (head, rows) => `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`
const PH = (s) => `<span class="ph">${s}</span>`
const team = [['Mohamed Allam', '202507747'], ['Emad Mohamed', '202507808'], ['Omar Mohamed', '202510445'], ['Islam Taraa Mostafa', '202500225']]
const entities = [
  ['USER', 'Every registered person. One account can learn, teach or both; Role separates members from administrators. Stores the login e-mail, the password hash and the current credit balance.'],
  ['SKILL_CATEGORY', 'A group of related skills, such as Programming or Music.'],
  ['SKILL', 'One skill in the shared catalogue (for example Guitar). Teachers and learners pick from this list instead of typing free text.'],
  ['USER_SKILL', 'A teaching offer: one user teaching one skill, with proficiency level, experience, evidence and the price in credits. Different teachers can charge differently for the same skill.'],
  ['WANTED_SKILL', 'A skill a user wants to learn, with a priority. It is independent of what the user teaches.'],
  ['AVAILABILITY', 'A recurring weekly time slot of a teacher (day, start, end). A booking picks one calendar occurrence of it.'],
  ['EXCHANGE_REQUEST', 'A learner asking a teacher for one session of one offer at one occurrence of a slot. Stores the price snapshot and the status (Pending, Accepted, Declined, Cancelled, Completed).'],
  ['EXCHANGE_SESSION', 'The session created when a request is accepted, with its meeting link and status.'],
  ['REVIEW', 'A 1 to 5 star rating and comment one participant writes about the other after a completed session.'],
  ['NOTIFICATION', 'A message to a user about an event: new request, decision, completion, review, admin adjustment or password change.'],
  ['CREDIT_TRANSACTION', 'One row of the credit ledger: Bonus, Credit, Debit, Refund or AdminAdjustment. The balance in USER always equals the sum of these rows.'],
]
const relText = {
  contains: 'A category contains many skills; each skill belongs to exactly one category.', offers: 'A user may offer many skills to teach; each offer belongs to one user.',
  offered: 'A catalogue skill may be offered by many teachers; each offer is for one skill.', wants: 'A user may want many skills; each wishlist entry belongs to one user.',
  wanted: 'A skill may be on many wishlists; each entry refers to one skill.', has: 'A user may publish many weekly slots; each slot belongs to one user.',
  sends: 'A user (as learner) sends many requests; each request has one requester.', receives: 'A user (as teacher) receives many requests; each request has one receiver.',
  requested: 'An offer can be requested many times; each request is for one offer.', selected: 'A slot can be chosen in many requests over time; each request uses one slot.',
  creates: 'An accepted request creates at most one session; every session comes from exactly one request.', reviewed: 'A session can receive several reviews (one per participant and direction); each review is about one session.',
  writes: 'A user writes many reviews; each review has one reviewer.', gets: 'A user receives many reviews; each review has one reviewee.',
  notifies: 'A user receives many notifications; each notification has one recipient.', about_req: 'A notification may point to the request it is about (optional).',
  about_rev: 'A notification may point to the review it is about (optional).', owns: 'A user has many ledger rows; each row belongs to one user.',
  generates: 'A completed session generates ledger rows (learner Debit, teacher Credit); bonuses and admin adjustments have no session.',
}
const users = [
  ['Guest (not signed in)', ['Create an account and receive 30 welcome credits', 'Sign in with e-mail and password', 'Switch the interface between English and Arabic', 'Read the landing page that explains how SkillSwap works']],
  ['Member as learner', ['Search and filter skills by category, price, rating, level and availability', 'Open a teacher profile with offers, evidence and reviews', 'Book one occurrence of a free weekly slot (the price is copied into the request)', 'Cancel a pending request, join or complete a confirmed session', 'Rate and review the teacher after a completed session', 'Keep a prioritised wishlist and saved teachers', 'Follow every credit movement in the wallet', 'Read notifications and personal statistical reports', 'Edit the profile and change the password']],
  ['Member as teacher', ['Publish, edit and remove teaching offers (level, experience, evidence, price)', 'Publish recurring weekly availability; overlapping slots are refused', 'Accept or decline requests; overlapping confirmed bookings are refused', 'See upcoming and past teaching sessions and learners', 'Earn credits when sessions are completed', 'Review learners', 'See teaching statistics: sessions and credits per skill, acceptance rate, ratings']],
  ['Administrator', ['See all members with e-mail, country, role and balance', 'Add or deduct credits with a reason (written to the ledger and notified)', 'Create other administrator accounts', 'Read the managerial platform reports and print them', 'Change their own password', 'Everything a member can do']],
]
const priv = [['Register, sign in', '✓', '—', '—'], ['Sign out, change password, edit profile', '—', '✓', '✓'], ['Browse, book, cancel, complete, review', '—', '✓', '✓'],
  ['Publish offers and availability, accept or decline', '—', '✓', '✓'], ['Wallet, wishlist, notifications, my reports', '—', '✓', '✓'], ['See other members\' e-mails', '—', '—', '✓'],
  ['Adjust credits', '—', '—', '✓'], ['Create administrators', '—', '—', '✓'], ['Platform (managerial) reports', '—', '—', '✓']]
const counts = [['User', 36], ['Skill_Category', 8], ['Skill', 40], ['User_Skill', 65], ['Wanted_Skill', 70], ['Availability', 108], ['Exchange_Request', 174], ['Exchange_Session', 169], ['Review', 155], ['Notification', 329], ['Credit_Transaction', 298]]
const procs = [['Accounts', 'sp_GetUserByEmail, sp_GetAccount, sp_RegisterUser, sp_ChangePassword, sp_UpdateProfile, sp_CreateAdmin, sp_AdminAdjustCredits'],
  ['App data', 'sp_Bootstrap (9 result sets, filtered by what the user may see)'], ['Booking and sessions', 'sp_CreateRequest, sp_RespondToRequest, sp_CancelRequest, sp_CompleteSession, sp_AddReview'],
  ['Teaching and wishlist', 'sp_SaveUserSkill, sp_DeleteUserSkill, sp_AddAvailability, sp_DeleteAvailability, sp_AddWanted, sp_RemoveWanted, sp_MoveWanted'],
  ['Notifications', 'sp_MarkNotificationsRead'], ['Reports', 'sp_ReportMember (5 result sets), sp_ReportAdmin (9 result sets)'],
  ['Other screen queries', 'sp_DashboardStats, sp_CreditActivity, sp_UpcomingSessions, sp_WishlistMatches, sp_ExploreSkills, sp_TeachersForSkill, sp_Members, sp_MemberProfile, sp_MySkills, sp_MyWishlist, sp_MyRequests, sp_MySessions, sp_Wallet, and the analytics and ledger-audit queries']]
const endpoints = [['POST', '/api/auth/login', 'sp_GetUserByEmail'], ['POST', '/api/auth/register', 'sp_RegisterUser'], ['PUT', '/api/account/password', 'sp_GetAccount, sp_ChangePassword'],
  ['GET', '/api/bootstrap', 'sp_Bootstrap'], ['PUT', '/api/profile', 'sp_UpdateProfile'], ['POST', '/api/notifications/read', 'sp_MarkNotificationsRead'],
  ['POST', '/api/admin/users', 'sp_CreateAdmin'], ['POST', '/api/admin/users/{id}/adjust', 'sp_AdminAdjustCredits'], ['GET', '/api/reports/me', 'sp_ReportMember'], ['GET', '/api/reports/admin', 'sp_ReportAdmin'],
  ['POST', '/api/requests', 'sp_CreateRequest'], ['POST', '/api/requests/{id}/respond | cancel | complete | review', 'sp_RespondToRequest, sp_CancelRequest, sp_CompleteSession, sp_AddReview'],
  ['POST, PUT, DELETE', '/api/offers[/{id}]', 'sp_SaveUserSkill, sp_DeleteUserSkill'], ['POST, DELETE', '/api/availability[/{id}]', 'sp_AddAvailability, sp_DeleteAvailability'],
  ['POST, DELETE', '/api/wishlist/{skillId}[/move]', 'sp_AddWanted, sp_RemoveWanted, sp_MoveWanted']]
const work = [
  ['Mohamed Allam', 'Accounts and administration', '[User] table and constraints; sp_RegisterUser, sp_GetAccount, sp_ChangePassword, sp_CreateAdmin, sp_AdminAdjustCredits', 'AccountService, PasswordHasher (PBKDF2), TokenService (JWT), AuthController, admin endpoints', 'Sign in, Create account, Profile and Change password, Administration, Add admin', 'Account and password unit tests; Analysis section of the report'],
  ['Emad Mohamed', 'Teaching catalogue', 'Skill_Category, Skill, User_Skill, Availability, Wanted_Skill; sp_SaveUserSkill, sp_DeleteUserSkill, sp_AddAvailability, sp_DeleteAvailability, sp_AddWanted, sp_RemoveWanted, sp_MoveWanted; sample data generator', 'TeachingService, TeachingRepository, TeachingController, validation rules for price, level, hours', 'Explore, Teaching (offers and availability), Wishlist', 'Validation unit tests; ER diagram and entity descriptions'],
  ['Omar Mohamed', 'Booking, sessions and credits', 'Exchange_Request, Exchange_Session, Credit_Transaction, TR_Request_Rules trigger; sp_CreateRequest, sp_RespondToRequest, sp_CancelRequest, sp_CompleteSession, sp_Bootstrap', 'ExchangeService, ExchangeRepository, RequestsController, error handling, API client in the web app', 'Teacher profile and booking, My learning, Wallet, Home', 'Booking tests and end-to-end browser tests; Implementation section'],
  ['Islam Taraa Mostafa', 'Reviews, notifications and reports', 'Review, Notification; sp_AddReview, sp_MarkNotificationsRead, sp_ReportMember, sp_ReportAdmin; backup and restore', 'ReportService, ReportRepository, ReportsController, review endpoint', 'Reviews, Notifications, Reports (my activity and platform), printing', 'Report tests (SQL vs app parity); schema diagram and Design section'],
]
const toc = [['1', 'Analysis'], ['2', 'Design: ER diagram'], ['3', 'Design: database schema'], ['4', 'Implementation'], ['5', 'Application screens and functionality'], ['6', 'Workload distribution']]

const h = `<!doctype html><html><head><meta charset="utf-8"><title>SkillSwap - Final Project Report</title><style>
@page{size:A4;margin:16mm}@page land{size:A4 landscape;margin:10mm}.land{page:land}
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1b1b2f;line-height:1.5;font-size:10.5pt}
h1{font-size:28pt;margin:0}h2{border-bottom:2px solid #0b57d0;padding-bottom:4px;margin-top:24px;page-break-after:avoid;color:#0b2a63}h3{margin:16px 0 4px;page-break-after:avoid}
table{border-collapse:collapse;width:100%;font-size:9pt;margin:6px 0 10px}td,th{border:1px solid #ccd;padding:4px 6px;vertical-align:top;text-align:left}th{background:#e8f0fe}tr{page-break-inside:avoid}
.cover{text-align:center;padding-top:40px;line-height:1.6}.cover .uni{font-size:13pt;font-weight:600}.cover .big{font-size:34pt;font-weight:700;color:#0b57d0;margin:26px 0 4px}.cover p{margin:4px 0}
.ph{background:#fff3b0;padding:0 4px;border-radius:3px}.screen{page-break-inside:avoid;margin:14px 0}.screen img{width:100%;border:1px solid #ccd;border-radius:6px}.screen.m img{width:34%}
.tag{display:inline-block;background:#e8f0fe;border-radius:99px;padding:1px 9px;font-size:8.5pt}code{background:#f1f3f8;padding:1px 4px;border-radius:3px;font-size:9pt}
.pb{page-break-before:always}.fig{text-align:center;page-break-inside:avoid;margin:10px 0}.fig img{max-width:100%}.fig .cap{font-size:9pt;color:#555;margin-top:4px}
.agrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.agrid .fig img{height:250px;object-fit:contain}.toc td{border:0;padding:3px 6px}ul{margin:4px 0 8px;padding-left:20px}li{margin:2px 0}
</style></head><body>

<div class="cover">
  <div class="uni">Zewail City of Science, Technology and Innovation</div><div>University of Science and Technology</div><div>School of Computational Sciences and Artificial Intelligence</div>
  <p style="margin-top:14px"><b>CSAI 202 - Fall 2025</b></p><p>${PH('Team [number]')}</p>
  <p style="margin-top:40px;font-size:14pt">Introduction to Database Systems</p>
  <div class="big">SkillSwap</div><p style="font-size:13pt">Credit-based skill-sharing platform</p>
  <p style="font-size:12pt"><b>Final Project Report: Analysis, Design and Implementation (Phase 2)</b></p>
  <p style="margin-top:24px">Team Number: ${PH('[number]')}</p>
  <table style="width:60%;margin:16px auto">${'<tr><th>Team member</th><th>Student ID</th></tr>' + team.map(([n, i]) => `<tr><td>${n}</td><td>${i}</td></tr>`).join('')}</table>
  <p>Contact info: ${PH('[team e-mail]')}</p><p style="margin-top:30px">${PH('[submission date]')}</p>
</div>

<h2 class="pb">Contents</h2>
<table class="toc">${toc.map(([n, t]) => `<tr><td style="width:30px"><b>${n}</b></td><td>${t}</td></tr>`).join('')}</table>
<p>File names for submission follow <code>CSAI202_F25_T[TeamNumber]_Phase2</code>. The package contains the complete project (<code>skillswap-ui</code>, <code>backend</code>), the database creation scripts with sample data (<code>database/01-03</code>), a database backup (<code>database/SkillSwap.bak</code>), and this report.</p>

<h2 class="pb">1. Analysis</h2>
<h3>1.1 Project description</h3>
<p>SkillSwap connects people who want to learn a skill with people who can teach it. Instead of money, members pay with credits: a teacher earns the credits a learner spends when a session is completed. Every new member receives 30 credits, so they can start learning immediately, and earns more by teaching. A member can be a learner, a teacher, or both; learners are not required to teach in return.</p>
<p>Teachers publish offers for skills from a shared catalogue (with level, experience, evidence and their own price) and the weekly hours they are free. Learners search the marketplace, book one occurrence of a free slot, and after the session both sides can review each other. The database keeps the full history of requests, sessions, reviews, notifications and a credit ledger that always matches the balances. The platform is bilingual (English and Arabic).</p>
<h3>1.2 System users and their functionalities</h3>
${users.map(([u, f]) => `<p style="margin:8px 0 2px"><b>${u}</b></p><ul>${f.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}
<h3>1.3 Real-world entities</h3>
<p>User, Skill category, Skill, Teaching offer (user skill), Wanted skill, Weekly availability, Exchange request, Exchange session, Review, Notification, Credit transaction.</p>
<h3>1.4 Main workflow</h3>
<ol><li>A guest registers and receives 30 welcome credits (a Bonus ledger row).</li><li>Teachers add teaching offers and recurring weekly availability; members add wanted skills.</li><li>A learner selects an offer and one occurrence of the teacher's slot and sends a request; the price is copied into the request.</li><li>The teacher accepts or declines; the learner may cancel while it is pending. Accepting creates exactly one session and is refused if it overlaps another confirmed booking.</li><li>When the session is completed, one transaction writes a Debit for the learner and a Credit for the teacher and updates both balances.</li><li>Both participants may review each other once. Notifications are created for each event.</li><li>Administrators manage balances and other administrators and read the platform reports.</li></ol>

<h2 class="pb">2. Design: ER diagram</h2>
<h3>2.1 Problem definition</h3>
<p>Peer-to-peer learning needs a fair way to exchange knowledge without money, a way to find the right teacher at a time that suits both sides, and trust in the people involved. SkillSwap stores who can teach what (and at what price), who wants to learn what, when teachers are free, every booking and its outcome, the feedback members give each other, and an auditable ledger of credits, while preventing double bookings, self-reviews and negative balances.</p>
<h3>2.2 System users and privileges</h3>
${T(['Action', 'Guest', 'Member', 'Administrator'], priv)}
<p>Members see other members' names, profiles, offers and reviews but not their e-mail addresses, bookings or ledger. The first administrator is created by the database script (<code>02_seed_data.sql</code>); every later administrator is created from the application by an administrator.</p>
<h3>2.3 Entities</h3>
${T(['Entity', 'What it represents'], entities)}
<h3>2.4 Relationships</h3>
${T(['Relationship', 'Entities', 'Cardinality', 'Description'], REL.map(([id, label, p, pc, c, cc, total]) => [label, `${ENT[p]} – ${ENT[c]}`, `${pc} : ${cc}${total ? '' : ' (optional)'}`, relText[id]]))}
<h3>2.5 Assumptions and restrictions</h3>
<ul>
<li>USER_SKILL (what a user teaches) and WANTED_SKILL (what a user wants to learn) are separate; there is no direct relationship between them. A user offers or wants each skill at most once.</li>
<li>The offer and the slot of a request must both belong to the request's receiver (the teacher). A user cannot book their own offer.</li>
<li>The price belongs to the teacher's offer; the request stores a snapshot so later price changes do not change old bookings.</li>
<li>AVAILABILITY is a recurring weekly slot; the request stores the exact calendar start and end it selected. Bookings are possible up to 60 days ahead and never in the past.</li>
<li>Confirmed bookings of one teacher must not overlap. A request creates at most one session.</li>
<li>A review is written by a participant of a completed session about the other participant, never about themselves, at most once per session and direction. Ratings are 1 to 5.</li>
<li>Ledger amounts are positive; the type gives the direction (Debit spends, Credit and Bonus add, AdminAdjustment has a +1 or -1 direction). A balance can never go below zero and always equals the sum of the user's ledger rows.</li>
<li>All dates are stored in UTC; all text is Unicode (NVARCHAR) so Arabic names are stored correctly.</li>
</ul>
<h3>2.6 ER diagram (Chen notation)</h3>
<p>Rectangles are entities, diamonds are relationships, labels give the cardinality, and a double line means total participation (every row on that side must take part). Figure 1 shows all entities and relationships without attributes; Figures 2 to 12 show the attributes of each entity (primary keys underlined). Foreign keys are not drawn as attributes because the relationships represent them; they appear in the schema in section 3.</p>
<div class="fig pb"><img src="diagrams/er-overview.svg" style="max-height:245mm"><div class="cap">Figure 1. SkillSwap ER diagram: entities and relationships</div></div>
<div class="agrid pb">${Object.entries(ENT).map(([t, l], i) => `<div class="fig"><img src="diagrams/er-${t.toLowerCase()}.svg"><div class="cap">Figure ${i + 2}. ${l} attributes</div></div>`).join('')}</div>
<h3>2.7 Changes from the initial design</h3>
<p>Reviewing the first SQL script and ER diagram against the written design showed missing items (Email, ProficiencyLevel, Availability, Notification, TransactionType), the ledger linked to the request instead of the session, missing unique and check constraints, and duplicated columns. The final design fixes these. Two optional links were added from NOTIFICATION to the request or review it is about so a notification can open the right screen, and a Note column was added to CREDIT_TRANSACTION for the reason of admin adjustments.</p>

<h2 class="pb">3. Design: database schema</h2>
<h3>3.1 Mapping the ER diagram to relations</h3>
<ol>
<li><b>Regular entities.</b> Each of the 11 entities becomes a table with its simple attributes and an identity primary key. The composite attribute Name of USER becomes first_name and last_name.</li>
<li><b>1:1 relationship.</b> <i>creates</i> (EXCHANGE_REQUEST 1 : 0..1 EXCHANGE_SESSION): the foreign key RequestID is placed in Exchange_Session, the side with total participation, and made UNIQUE.</li>
<li><b>1:N relationships.</b> The primary key of the "1" side becomes a foreign key in the "N" side: Skill.CategoryID, User_Skill.UserID and SkillID, Wanted_Skill.UserID and SkillID, Availability.UserID, Exchange_Request.RequesterID, ReceiverID, UserSkillID and AvailabilityID, Review.SessionID, ReviewerID and RevieweeID, Notification.UserID, RequestID and ReviewID, Credit_Transaction.UserID and SessionID. Optional relationships give nullable foreign keys.</li>
<li><b>Two roles of the same entity.</b> USER takes part twice in requests (requester, receiver) and twice in reviews (reviewer, reviewee), so each table has two foreign keys to [User].</li>
<li><b>M:N relationships.</b> "user teaches skill" and "user wants skill" carry attributes (level, price, priority), so they are the entities User_Skill and Wanted_Skill with UNIQUE (UserID, SkillID).</li>
</ol>
<h3>3.2 Constraints</h3>
<p>Primary keys on every table; UNIQUE on User.Email, Skill_Category.CategoryName, (SkillName, CategoryID), (UserID, SkillID) in User_Skill and Wanted_Skill, Exchange_Session.RequestID and (SessionID, ReviewerID, RevieweeID) in Review. CHECK constraints for roles, statuses, levels, ratings 1-5, positive prices and amounts, a non-negative balance, end after start, no self-requests or self-reviews, and the direction rule of the ledger. The trigger <code>TR_Request_Rules</code> checks that the offer and slot belong to the teacher and that confirmed bookings do not overlap, because a CHECK constraint cannot look at other rows.</p>
<h3>3.3 Sample data</h3>
${T(['Table', 'Rows'], counts.map(([a, b]) => [a, b]))}
<div class="fig land pb"><img src="diagrams/schema.svg" style="max-height:180mm"><div class="cap">Figure 13. Relational schema. PK = primary key (underlined), FK = foreign key (italic), UQ = unique. Arrows go from each foreign key to the primary key it references.</div></div>

<h2 class="pb">4. Implementation</h2>
<h3>4.1 Architecture</h3>
<p>Three tiers: the React web application in the browser, a C# ASP.NET Core 8 Web API, and Microsoft SQL Server. The web application never touches the database. Every action is one HTTP call: the API checks the token, validates the input and calls one stored procedure. Users never need database knowledge or IDs; every screen shows names and is organised by task (Explore, My learning, Teaching, Wallet, Reports), not by table.</p>
<p style="text-align:center"><code>React (browser) → HTTPS + JWT → ASP.NET Core API (C#) → stored procedures → SQL Server</code></p>
${T(['Project', 'Responsibility'], [['SkillSwap.Domain', 'Models, business rules (Rules.cs), repository interfaces, AppException carrying an error code and the field it belongs to'], ['SkillSwap.Data', 'Repositories using Dapper and Microsoft.Data.SqlClient. Only stored procedures with typed parameters (no SQL built from input). THROW 500xx errors from SQL become error codes'], ['SkillSwap.Services', 'Validation and use cases: accounts, exchange, teaching, reports'], ['SkillSwap.Api', 'REST controllers, JWT authentication (7-day tokens with user id and role), CORS, Swagger, one error handler returning {code, field}'], ['SkillSwap.Tests', '32 xUnit tests of the rules and services with in-memory fake repositories'], ['skillswap-ui', 'React 18 + Vite: 13 screens, English and Arabic (right-to-left), light and dark themes, phone layout']])}
<h3>4.2 User support</h3>
<ul><li>Users are stored in the [User] table; there are no hard-coded passwords. Each user has an e-mail (username) and a password.</li>
<li>Passwords are stored as PBKDF2-SHA256 hashes with a random salt and 100,000 iterations.</li>
<li>Users can sign up, sign in, sign out and change their password (the current password is required).</li>
<li>Only the first administrator is created by the script; administrators create other administrators from the Administration page. The role is checked in C# and again in <code>sp_CreateAdmin</code>.</li></ul>
<h3>4.3 Reporting facility</h3>
<p>The Reports page reads live statistics from two stored procedures. <b>My activity</b> (every member, <code>sp_ReportMember</code>) shows sessions learned and taught with hours, credits earned and spent, average rating, monthly charts for six months, requests received and the acceptance rate, rating distribution, and per-skill tables. <b>Platform overview</b> (administrators, <code>sp_ReportAdmin</code>) is the managerial report: members, active members, requests and acceptance rate, completed sessions, credits transferred and in circulation, a 12-month activity chart and monthly summary, requests by status, credit flow by transaction type, performance per category, the ten most booked skills and top teachers, members by country, and skills where demand exceeds the number of teachers. Each report can be printed.</p>
<h3>4.4 Stored procedures and queries</h3>
${T(['Area', 'Procedures (database/03_queries.sql)'], procs)}
<h3>4.5 API endpoints</h3>
${T(['Method', 'Path', 'Stored procedure'], endpoints)}
<p>Every endpoint except sign-in, registration and health needs a token. The user id always comes from the token, never from the request. <code>sp_Bootstrap</code> returns only what the user may see. Secrets (connection string, token key) come from configuration or environment variables.</p>
<h3>4.6 Input validation</h3>
${T(['Field', 'Rule'], [['Name', 'Letters (English or Arabic), spaces, hyphen, apostrophe; 2-50'], ['E-mail', 'Valid format, unique'], ['Password', '8-128 characters with letters and numbers; new password differs from the current one and is confirmed'], ['Bio / review text', '≤ 200 / ≤ 1000 characters'], ['Experience / evidence', '0-60 years / ≤ 500 characters'], ['Price', 'Whole number 1-20 credits'], ['Availability', 'End after start; no overlap on the same day; slots in use cannot be removed'], ['Request', 'Future time up to 60 days, teacher\'s own slot, enough credits, not own offer, not already booked'], ['Review', 'Rating 1-5, participant of a completed session, once per session'], ['Admin adjustment', 'Non-zero whole number and a reason; balance never below zero']])}
<p>Rules are checked three times: in the browser for immediate feedback, in C# before the database is called, and in the stored procedures and constraints so the data stays correct whatever calls it. Errors come back as short codes that the web application shows in English or Arabic next to the right field.</p>
<h3>4.7 Testing</h3>
<p>32 unit tests pass (<code>dotnet test</code>). Automated browser tests drive every screen against the API and SQL Server (sign-in, booking, accepting, completing, reviewing, offers, availability, wishlist, administration, password change, creating an administrator, reports, Arabic, dark theme, phone) and finish with no errors. A parity test runs the report rules over the raw tables and compares them with <code>sp_ReportAdmin</code> and <code>sp_ReportMember</code>: 0 differences. The ledger audit query returns 0 mismatched balances.</p>
<h3>4.8 Backup and running the project</h3>
<ul><li><b>Restore the backup:</b> in SSMS, Databases → Restore Database → Device → <code>database/SkillSwap.bak</code>. Or run the scripts <code>01_schema.sql</code>, <code>02_seed_data.sql</code>, <code>03_queries.sql</code> in that order.</li>
<li><b>API:</b> <code>cd backend</code>, set the connection string, then <code>dotnet run --project src/SkillSwap.Api --urls http://localhost:5080</code>.</li>
<li><b>Web app:</b> <code>cd skillswap-ui &amp;&amp; npm install</code>, then <code>VITE_API_URL=http://localhost:5080 npm run dev</code> and open http://localhost:5173.</li>
<li>Demo accounts: omar.aloush1@skillswap.app (member) and layla.haddad2@skillswap.app (administrator), password demo1234.</li></ul>

<h2 class="pb">5. Application screens and functionality</h2>
${shots.map(([f, t, d, fn, q], i) => `<div class="screen ${/^3[567]-/.test(f) ? 'm' : ''}"><h3>5.${i + 1} ${t}</h3><p><b>${d}</b> ${fn}</p><p><span class="tag">Query</span> <code>${q}</code></p><img src="screens/${f}.png"></div>`).join('')}

<h2 class="pb">6. Workload distribution</h2>
<p>Work was split vertically: each member owned one group of features through every layer (database, C# API, web interface, tests and report).</p>
${T(['Member', 'Feature area', 'Database', 'C# API', 'Web screens', 'Testing and report'], work)}
</body></html>`
fs.writeFileSync('SkillSwap_Report.html', h)
console.log('report pages built', shots.length, 'screens')
