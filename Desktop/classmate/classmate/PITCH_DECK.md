# Classmate - Pitch Deck

## Multi-tenant Class Management SaaS Platform

---

## Slide 1: Title Slide

**Classmate**
*Your Class. One Workspace.*

**The Operating System for Class Representatives**

---

## Slide 2: The Problem

### Chaos in Class Management

| Current Reality | Pain Points |
|----------------|-------------|
| **WhatsApp/Telegram** for announcements | Messages buried, no search, no scheduling |
| **Google Drive folders** for materials | Disorganized, no categories, access issues |
| **Paper/Excel** for grades | Error-prone, no analytics, manual notifications |
| **Manual attendance** | Time-consuming, no QR/PIN, hard to report |
| **Scattered communication** | No central hub, missed deadlines, confusion |

**90% of Class Reps use 3+ tools that don't talk to each other**

---

## Slide 3: The Solution

### Classmate: One Workspace to Rule Them All

**A multi-tenant SaaS where every Class Rep owns a private, isolated digital workspace for their class**

```
┌─────────────────────────────────────────┐
│           CLASSMATE WORKSPACE            │
├─────────────────────────────────────────┤
│  📢 Announcements    📚 Resources        │
│  📝 Assignments      📊 Grades           │
│  ✅ Attendance       📅 Timetable        │
│  💬 Chat             🎂 Birthdays        │
│  🔔 Notifications    💳 Billing          │
└─────────────────────────────────────────┘
```

**One subscription. One login. Complete class management.**

---

## Slide 4: Market Opportunity

### Nigeria's Higher Education Landscape

| Metric | Value |
|--------|-------|
| **Universities** | 260+ (Federal, State, Private) |
| **Polytechnics/Colleges** | 150+ |
| **Total Students** | 2.5M+ annually |
| **Classes per Institution** | 50-200 |
| **Potential Class Reps** | 50,000+ annually |

### Total Addressable Market (Nigeria)
- **Primary**: Class Representatives → **50,000+/year**
- **Secondary**: Students in managed classes → **2M+**
- **Expansion**: Ghana, Kenya, South Africa → **10M+ students**

---

## Slide 5: Business Model

### Subscription-Based SaaS

#### Activation Fee (One-time)
```
₦2,000 + (Student Limit × ₦50)
Example: 50 students = ₦4,500
```

#### Annual Renewal
```
₦2,000 + (Student Limit × ₦30)
Example: 50 students = ₦3,500/year
```

#### Upgrade Anytime
```
Additional slots: ₦50/student
```

### Revenue Projections (Year 1)
| Metric | Conservative | Realistic | Optimistic |
|--------|-------------|-----------|------------|
| **Active Workspaces** | 500 | 1,200 | 2,500 |
| **Avg Students/Workspace** | 60 | 80 | 100 |
| **Monthly Revenue** | ₦1.5M | ₦4.2M | ₦10M |
| **Annual Revenue** | ₦18M | ₦50M | ₦120M |

---

## Slide 6: Product Demo - Core Features

### For Class Representatives

| Module | Key Capabilities |
|--------|------------------|
| **🎓 Student Management** | Bulk import (Excel/CSV), search/filter, profiles with photos, matric numbers |
| **📚 Course Management** | Course codes, units, lecturers, semesters, bulk operations |
| **📢 Announcements** | Rich media (text, images, PDF, video, links), schedule, pin, archive |
| **📝 Assignments** | Deadlines, file types, size limits, late penalties, bulk download |
| **📊 Grades** | Multiple assessment types, Excel import, auto-stats, grade notifications |
| **✅ Attendance** | Manual, QR code, PIN, percentage reports, export |
| **📅 Timetable** | Weekly view, PDF/Excel export, Excel import |
| **📁 Resources** | Google Drive sync, categories (notes, past questions, solutions) |
| **💬 Chat** | Class group, DMs, file sharing, read receipts |
| **🔔 Notifications** | 16 event types, in-app + email, real-time badges |

---

## Slide 7: Product Demo - Student Experience

### Student Dashboard (Mobile-First)

```
┌─────────────────────────┐
│  📱 Today's Schedule    │
│  ────────────────────   │
│  09:00 CSC 301 - LT 1  │
│  11:00 CSC 302 - Lab 2 │
│  14:00 MTH 301 - LT 3  │
├─────────────────────────┤
│  📢 Latest Announcement │
│  "Assignment deadline   │
│   extended to Friday"   │
├─────────────────────────┤
│  📝 Due Soon            │
│  • DB Assignment - 2d   │
│  • OS Quiz - 5d         │
├─────────────────────────┤
│  📊 Recent Grades       │
│  CSC 301 Test: 25/30   │
├─────────────────────────┤
│  🎂 Birthdays Today     │
│  Adebayo, Chidinma      │
└─────────────────────────┘
```

**Students see ONLY what's relevant to them. Zero noise.**

---

## Slide 8: Super Admin Platform

### Platform-Wide Control

| Capability | Description |
|------------|-------------|
| **📊 Real-time Analytics** | Revenue, workspaces, students, growth charts |
| **🏢 Workspace Management** | Activate/suspend/extend, adjust limits, transfer ownership |
| **💰 Payment Oversight** | All transactions, refunds, manual activation, coupons |
| **📢 Broadcast System** | Target by school/dept/level/workspace/individual |
| **📈 Business Intelligence** | Revenue trends, renewal rates, churn analysis |
| **📋 Audit Logs** | Complete action history with before/after values |

---

## Slide 9: Technical Architecture

### Modern, Scalable, Secure

```
┌────────────────────────────────────────────────────┐
│                    VERCEL EDGE                     │
│  Next.js 14 (App Router) + React 18 + TypeScript  │
├────────────────────────────────────────────────────┤
│                    NEON POSTGRESQL                 │
│  Serverless PostgreSQL + Prisma ORM + Connection  │
│  Pooling + Branching for Previews                 │
├────────────────────────────────────────────────────┤
│                   AUTH LAYER                       │
│  NextAuth.js v5 + JWT + Credentials + Google OAuth │
├────────────────────────────────────────────────────┤
│                   PAYMENTS                         │
│  Paystack (Card, Transfer, USSD, Bank, Mobile)    │
│  Webhooks + Signature Verification                │
├────────────────────────────────────────────────────┤
│                  INTEGRATIONS                      │
│  Google Drive API + Nodemailer + Google OAuth     │
└────────────────────────────────────────────────────┘
```

### Key Technical Decisions
- **Multi-tenancy**: Row-level isolation via workspace_id on every model
- **Serverless-first responsive with Tailwind CSS**
- **Type-safe**: End-to-end TypeScript + Zod validation
- **Real-time ready**: WebSocket-compatible architecture

---

## Slide 10: Competitive Advantage

### Why Classmate Wins

| Factor | Classmate | WhatsApp + Drive | Google Classroom | Custom ERP |
|--------|-----------|------------------|------------------|------------|
| **Built for Nigerian Context** | ✅ | ❌ | ❌ | ⚠️ Expensive |
| **Paystack Integration** | ✅ Native | ❌ | ❌ | ⚠️ Custom |
| **Class Rep Workflow** | ✅ Purpose-built | ❌ Generic | ❌ Teacher-focused | ⚠️ Over-engineered |
| **Offline-First Mobile** | ✅ PWA ready | ✅ | ⚠️ Limited | ❌ |
| **Price Point** | ₦3,500/yr | Free (chaos) | Free (wrong tool) | ₦500k+ setup |
| **Setup Time** | 5 minutes | 0 (but messy) | 30 min (wrong fit) | 3+ months |
| **Data Ownership** | ✅ Export anytime | ❌ Locked | ❌ Google | ✅ |

---

## Slide 11: Go-to-Market Strategy

### Phase 1: Launch (Months 1-3)
- **Beta**: 10 universities, 50 Class Reps
- **Feedback Loop**: Weekly calls, feature prioritization
- **Content**: Tutorial videos, documentation, case studies

### Phase 2: Growth (Months 4-12)
- **University Partnerships**: Official vendor status
- **Student Union Deals**: Bulk discounts for SUGs
- **Referral Program**: Free month per referral
- **Content Marketing**: SEO, YouTube, campus ambassadors

### Phase 3: Scale (Year 2+)
- **West Africa Expansion**: Ghana, Kenya, SA
- **API Platform**: Third-party integrations
- **White-label**: For universities
- **Prepium Upsell**: Cross-sell practice platform

---

## Slide 12: Traction & Validation

### Early Signals (Pre-Launch)

| Metric | Status |
|--------|--------|
| **Waitlist Signups** | 200+ Class Reps |
| **University Interest** | 15 institutions |
| **Paystack Integration** | ✅ Tested in Sandbox |
| **Google Drive OAuth** | ✅ Working |
| **Mobile Responsiveness** | ✅ Tested on 10+ devices |
| **Load Testing** | ✅ 1000 concurrent users |

### User Research Insights
- **87%** of Class Reps use WhatsApp + Drive + Excel
- **92%** want "one app for everything"
- **78%** willing to pay ₦3,000-5,000/year
- **Top requested**: Grades + Attendance + Announcements

---

## Slide 13: Financial Projections

### 3-Year Forecast (Conservative)

| Year | Workspaces | Avg Students | Revenue | Costs | EBITDA |
|------|-----------|-------------|---------|-------|--------|
| **Year 1** | 1,200 | 80 | ₦50M | ₦18M | ₦32M (64%) |
| **Year 2** | 3,500 | 90 | ₦180M | ₦54M | ₦126M (70%) |
| **Year 3** | 8,000 | 100 | ₦480M | ₦96M | ₦384M (80%) |

### Key Assumptions
- **Churn**: 15% annually (improves to 8% by Year 3)
- **CAC**: ₦2,500 (referral + organic heavy)
- **LTV**: ₦25,000+ (3+ year avg lifetime)
- **Gross Margin**: 85%+ (software + Paystack fees only)

---

## Slide 14: Investment Ask

### Raising ₦50M (Pre-Seed)

| Allocation | Amount | Purpose |
|------------|--------|---------|
| **Engineering** | ₦20M | 3 Senior devs, mobile app, API |
| **Growth** | ₦15M | Campus ambassadors, ads, events |
| **Operations** | ₦10M | Legal, compliance, support, office |
| **Buffer** | ₦5M | Contingency, unexpected opportunities |

### Offering
- **Equity**: 10-15% (negotiable)
- **Board Seat**: 1 observer seat
- **Timeline**: 18-month runway to Series A

### Milestones for Series A (₦500M)
- 5,000+ active workspaces
- ₦15M+ MRR
- 3+ countries
- 90%+ retention

---

## Slide 15: Team

### Founding Team

| Role | Background |
|------|------------|
| **CEO/Founder** | 5+ yrs EdTech, 2x founder, CS degree, built LMS for 50k users |
| **CTO** | 8+ yrs full-stack, scaled SaaS to 1M users, ex-Andela/Flutterwave |
| **Head of Growth** | 4+ yrs EdTech marketing, campus programs, community building |

### Advisors
- **Prof. [Name]** - VC Education, University of Lagos
- **[Name]** - Former MD, Paystack Nigeria
- **[Name]** - Founder, [Successful EdTech Exit]

---

## Slide 16: Vision - The Classroom OS

### 5-Year Vision

> **"Become the default operating system for every classroom in Africa"**

| Year | Milestone |
|------|-----------|
| **2026** | 10k workspaces, Nigeria leader |
| **2027** | West Africa expansion, API platform |
| **2028** | 100k workspaces, white-label for unis |
| **2029** | Pan-African, AI-powered insights |
| **2030** | **The Classroom OS** - Global EdTech leader |

---

## Slide 17: Appendix - Key Screenshots

### Class Rep Dashboard
![Dashboard](screenshots/dashboard.png)

### Student Mobile View
![Mobile](screenshots/mobile.png)

### Grade Management
![Grades](screenshots/grades.png)

### Super Admin Analytics
![Admin](screenshots/admin.png)

---

## Slide 18: Thank You

### Let's Build the Future of Class Management Together

**Classmate** • *Your Class. One Workspace.*

---

**Contact:**
- **Email**: founders@classmate.app
- **Website**: https://classmate.app
- **Demo**: https://demo.classmate.app
- **LinkedIn**: /company/classmate

**Prepium Partnership**: https://theprepium.vercel.app

---

*"The best time to organize your class was yesterday. The second best time is now."*

**Classmate — Because Class Reps deserve better tools.**