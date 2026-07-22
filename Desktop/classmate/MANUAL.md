# Classmate - Complete User Manual & Developer Guide

## Table of Contents
1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [User Roles & Permissions](#user-roles--permissions)
4. [Class Rep Workspace Setup](#class-rep-workspace-setup)
5. [Core Features Guide](#core-features-guide)
6. [Super Admin Panel](#super-admin-panel)
6. [Payment & Billing](#payment--billing)
7. [API Reference](#api-reference)
8. [Deployment Guide](#deployment-guide)
9. [Troubleshooting](#troubleshooting)
10. [Best Practices](#best-practices)

---

## Overview

Classmate is a multi-tenant SaaS platform designed for Class Representatives (Class Reps) in Nigerian universities to manage their class activities digitally. Each Class Rep owns an isolated workspace containing their class data.

### Key Concepts

- **Workspace**: A Class Rep's digital classroom (isolated from other workspaces)
- **Multi-tenancy**: Complete data isolation between workspaces
- **Subscription Model**: Pay-per-student activation with annual renewals
- **Role-based Access**: Super Admin, Class Rep, Assistant Class Rep, Student

### Pricing Structure

| Component | Formula | Example (50 students) |
|-----------|---------|----------------------|
| **Activation Fee** | ₦2,000 + (Students × ₦50) | ₦2,000 + ₦2,500 = ₦4,500 |
| **Renewal Fee** | ₦2,000 + (Students × ₦30) | ₦2,000 + ₦1,500 = ₦3,500 |
| **Upgrade Cost** | Additional Students × ₦50 | 10 more students = ₦500 |

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon recommended)
- Paystack account
- Vercel account (for deployment)

### Local Development Setup

```bash
# 1. Clone and install
git clone <repository-url>
cd classmate
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your credentials

# 3. Database setup
npx prisma generate
npx prisma db push

# 4. Start development
npm run dev
```

### First Super Admin Setup

After deployment, create the first Super Admin:

```bash
# Option 1: Via Prisma Studio
npx prisma studio
# Navigate to User table, create user with role SUPER_ADMIN

# Option 2: Via script (create scripts/create-admin.ts)
npx tsx scripts/create-admin.ts
```

---

## User Roles & Permissions

### Super Admin
- Full platform access
- Manage all workspaces
- View analytics & revenue
- Process refunds
- Send broadcasts
- Manage system settings

### Class Rep (Workspace Owner)
- Owns and manages one workspace
- Full CRUD on all workspace data
- Manage subscription & billing
- Invite Assistant Class Rep
- Configure workspace settings

### Assistant Class Rep
- Delegated permissions from Class Rep
- Can manage students, courses, assignments, grades
- Cannot modify billing or workspace settings
- Cannot delete workspace

### Student
- View-only access to their data
- Submit assignments
- View grades, attendance, timetable
- Participate in chat
- Receive notifications

---

## Class Rep Workspace Setup

### Step 1: Registration
1. Visit `/auth/register`
2. Fill personal details (name, email, phone, password)
3. Enter academic details:
   - School/University
   - Faculty
   - Department
   - Level (100-600)
   - Class Name (e.g., "CSC 301 - Class A")
   - Academic Session (e.g., "2024/2025")
   - Semester
   - Number of student slots needed
4. System calculates activation fee automatically
5. Accept terms and proceed to payment

### Step 2: Payment (Paystack)
- Redirected to Paystack checkout
- Supports: Card, Bank Transfer, USSD, Bank, Mobile Money
- On success: Workspace activated, subscription created
- Invoice & receipt generated automatically
- Welcome notification sent

### Step 3: Initial Configuration
After payment, configure:
1. **Workspace Branding** - Logo, cover image, theme color
2. **Google Drive** - Connect for resource storage
3. **Notification Preferences** - Email, in-app channels
4. **Birthday Settings** - Enable/disable announcements

### Step 4: Add Students
- **Individual**: Add one by one with full details
- **Bulk Import**: Excel/CSV with template (Matric, Name, Email, Phone, DOB, Gender, Faculty, Dept, Level, Session)
- **Limit**: Cannot exceed purchased student limit

---

## Core Features Guide

### 1. Student Management

**Location**: `/dashboard/students`

**Features**:
- Add/Edit/Delete students
- Search by name, matric, email, phone
- Filter by level, status, gender
- Bulk import (Excel/CSV) with validation
- Bulk export (Excel/CSV/PDF)
- Archive/Restore students
- Student profiles with photos

**Bulk Import Template**:
```csv
Matric Number,Full Name,Email,Phone,Date of Birth,Gender,Faculty,Department,Level,Session
CSC24001,Ahmed Bello,ahmed@unilag.edu.ng,08012345678,2002-05-15,Male,Science,Computer Science,300,2024/2025
```

### 2. Course Management

**Location**: `/dashboard/courses`

**Features**:
- Create courses with code, title, lecturer, semester, units
- Bulk import/export
- Link to assignments, grades, timetable

**Course Fields**:
- Course Code (unique per workspace)
- Course Title
- Lecturer Name
- Semester
- Units (1-6)
- Description

### 3. Announcements

**Location**: `/dashboard/announcements`

**Features**:
- Rich text with images, PDFs, links, videos
- Pin important announcements
- Schedule for future publishing
- Archive old announcements
- Search & filter

**Types**: Text, Image, PDF, Link, Video

**Notifications**: Automatic to all students on publish

### 4. Assignments

**Location**: `/dashboard/assignments`

**For Class Reps**:
- Create with title, course, instructions, deadline
- Set accepted file types & max size
- Enable/disable late submissions with penalty
- View submissions with timestamps
- Preview, download, search, filter
- Bulk download all submissions

**For Students**:
- View assignments with deadlines
- Submit files (PDF, DOCX, Images, ZIP, Text)
- See submission status
- Receive deadline reminders

### 5. Grades

**Location**: `/dashboard/grades`

**Workflow**:
1. Select Course
2. Select Assessment Type (Test, Quiz, Assignment, Practical, CA, Mid-Test, Exam, Attendance, Project, Custom)
3. Enter Maximum Score
4. Bulk Import via Excel (Matric Number | Score)
5. Preview & Validate
6. Publish Grades

**Automatic Calculations**:
- Total, Average, Highest, Lowest
- Grade Distribution (A-F)
- GPA per student
- Statistics per assessment

**Notifications**: Students notified instantly on publish

**Import Template**:
```csv
Matric Number,Score
CSC24001,85
CSC24002,72
CSC24003,91
```

### 6. Attendance

**Location**: `/dashboard/attendance`

**Methods**:
- **Manual**: Click to mark Present/Absent/Late/Excused
- **QR Code**: Generate QR, students scan to mark present
- **PIN**: 4-digit PIN shared in class

**Reports**:
- Individual student percentages
- Course-wide attendance rates
- Export to Excel/PDF
- Search & filter by date, student, course

### 7. Timetable

**Location**: `/dashboard/timetable`

**Views**: Weekly grid, Daily list
**Import**: Excel template with days, times, courses, venues
**Export**: PDF for printing, Excel for editing
**Visual**: Color-coded by course

### 8. Resources (Google Drive)

**Location**: `/dashboard/resources`

**Setup**:
1. Connect Google Drive in Settings
2. Grant permissions
3. Classmate creates folder structure

**Categories**:
- Lecture Notes
- Past Questions
- Solutions
- Handouts
- Practicals

**Student Access**: View, Download, Search

### 9. Chat

**Location**: `/dashboard/chat`

**Features**:
- Class Group Chat (all members)
- Direct Messages (Student ↔ Class Rep)
- Assistant Chat (Class Rep ↔ Assistant)
- File sharing (images, documents)
- Emojis, Replies, Read receipts
- Search messages

### 10. Notifications

**Location**: `/dashboard/notifications`

**Channels**: In-app, Email
**Types** (20+):
- Subscription Due, Payment Success, Renewal Reminder
- New Assignment, Assignment Deadline, Assignment Submitted
- New Announcement, New Resource, New Past Question
- Grades Published, Grades Updated
- Attendance Published
- Birthday, Event Reminder
- Admin Broadcast
- Google Drive Updates

**Real-time**: Badge count updates instantly

### 11. Birthdays

**Location**: `/dashboard/birthdays`

**Automation**:
- Stores DOB from student profiles
- Auto-generates birthday announcement at configured time
- Sends notification to all classmates
- Shows on dashboard
- Class Rep can enable/disable

### 12. Billing Dashboard

**Location**: `/dashboard/billing`

**Shows**:
- Current Plan & Status
- Activation & Expiry Dates
- Days Remaining (with color coding)
- Student Limit vs Active Students
- Available Slots
- Renewal Cost & Upgrade Cost
- Payment History with invoice/receipt download

**Actions**:
- Renew Early
- Upgrade Student Slots
- Toggle Auto-renewal
- View Invoices/Receipts

---

## Super Admin Panel

**Location**: `/superadmin`

### Dashboard Overview
- Total/Active/Expired Workspaces
- New Registrations (Today/Week/Month)
- Total Students
- Monthly/Total Revenue
- Renewal Rate
- Active Users
- Storage Usage
- Google Drive Connections

### Workspace Management
- Search & filter workspaces
- **Actions per workspace**:
  - Activate/Suspend/Delete
  - Extend Subscription
  - Increase/Decrease Student Limit
  - Grant Free Subscription
  - Reset Billing
  - Transfer Ownership
  - View Billing History

### Payment Management
- View all transactions
- Refund payments
- Manual activation/renewal
- Manual payment recording
- Generate coupons
- Create discounts

### Analytics
- Revenue Charts (daily/weekly/monthly)
- Registration Trends
- Student Growth
- Workspace Growth
- Subscription Statistics
- Payment Analytics

### Broadcast System
**Target Types**:
- Everyone
- Selected Schools
- Selected Departments
- Selected Levels
- Selected Workspaces
- Individual Class Reps

**Message Types**:
- Maintenance
- Updates
- Promotions
- Security Alerts
- Billing Reminders

### Reports Export
- Revenue Report (Excel/CSV/PDF)
- Users Report
- Workspaces Report
- Payments Report

---

## Payment & Billing

### Paystack Integration

**Supported Methods**:
- Debit/Credit Cards (Visa, Mastercard, Verve)
- Bank Transfer (GTBank, Access, UBA, etc.)
- USSD (*737#, *901#, etc.)
- Bank (Direct debit)
- Mobile Money (MoMo, OPay, etc.)

**Webhook Events Handled**:
- `charge.success` → Activate/renew subscription
- `charge.failed` → Update payment status, notify user

### Subscription Lifecycle

```
PENDING_PAYMENT → (Payment Success) → ACTIVE
                    ↓
              (Expiry) → GRACE_PERIOD (7 days)
                    ↓
              (No Payment) → EXPIRED (Read-only)
                    ↓
              (Payment) → ACTIVE
```

### Grace Period
- 7 days after expiry
- Full access maintained
- Reminder notifications sent
- After grace: Read-only mode
- No data deletion ever

### Invoices & Receipts
- Auto-generated on payment
- Downloadable as PDF
- Unique invoice/receipt numbers
- Includes: workspace details, amount, date, payment method

---

## API Reference

### Authentication
```
POST   /api/auth/register          # Class Rep registration
POST   /api/auth/[...nextauth]     # NextAuth endpoints
GET    /api/auth/session           # Get current session
```

### Workspace
```
GET    /api/workspace              # Get current workspace
PATCH  /api/workspace              # Update workspace settings
GET    /api/workspace/billing      # Billing dashboard data
POST   /api/workspace/renew        # Initiate renewal
POST   /api/workspace/upgrade      # Upgrade student limit
```

### Students
```
GET    /api/students               # List with search/filter
POST   /api/students               # Create student
POST   /api/students/import        # Bulk import
GET    /api/students/export        # Export data
PATCH  /api/students/[id]          # Update student
DELETE /api/students/[id]          # Archive student
POST   /api/students/[id]/restore  # Restore archived
```

### Courses
```
GET    /api/courses                # List courses
POST   /api/courses                # Create course
PATCH  /api/courses/[id]           # Update course
DELETE /api/courses/[id]           # Delete course
POST   /api/courses/import         # Bulk import
GET    /api/courses/export         # Export
```

### Assignments
```
GET    /api/assignments            # List with filters
POST   /api/assignments            # Create assignment
GET    /api/assignments/[id]       # Get with submissions
PATCH  /api/assignments/[id]       # Update
DELETE /api/assignments/[id]       # Delete
POST   /api/assignments/[id]/submit # Student submission
```

### Grades
```
GET    /api/grades                 # List with filters
POST   /api/grades                 # Create/bulk import
POST   /api/grades/import          # Excel import
GET    /api/grades/stats           # Statistics
PATCH  /api/grades/[id]            # Update grade
POST   /api/grades/publish         # Publish grades
```

### Announcements
```
GET    /api/announcements          # List
POST   /api/announcements          # Create
PATCH  /api/announcements/[id]     # Update
POST   /api/announcements/[id]/publish # Publish now
DELETE /api/announcements/[id]     # Archive/Delete
```

### Attendance
```
GET    /api/attendance             # List records
POST   /api/attendance             # Mark attendance
POST   /api/attendance/qr          # Generate QR code
POST   /api/attendance/pin         # Validate PIN
GET    /api/attendance/report      # Generate report
```

### Resources (Google Drive)
```
GET    /api/resources              # List resources
POST   /api/resources              # Add resource (metadata)
DELETE /api/resources/[id]         # Remove resource
GET    /api/google-drive/auth      # OAuth URL
GET    /api/google-drive/callback  # OAuth callback
```

### Chat
```
GET    /api/chat                   # List chats
POST   /api/chat                   # Create chat
GET    /api/chat/[id]/messages     # Get messages
POST   /api/chat/[id]/messages     # Send message
```

### Notifications
```
GET    /api/notifications          # List user notifications
PATCH  /api/notifications/[id]/read # Mark as read
PATCH  /api/notifications/read-all # Mark all read
```

### Super Admin
```
GET    /api/superadmin/stats       # Dashboard stats
GET    /api/superadmin/workspaces  # List all workspaces
PATCH  /api/superadmin/workspaces/[id] # Manage workspace
GET    /api/superadmin/payments    # All payments
POST   /api/superadmin/broadcast   # Send broadcast
GET    /api/superadmin/analytics   # Analytics data
GET    /api/superadmin/reports     # Export reports
```

### Paystack Webhook
```
POST   /api/webhooks/paystack      # Handle Paystack events
```

---

## Deployment Guide

### Vercel + Neon (Recommended)

#### 1. Neon Database Setup
1. Create account at [neon.tech](https://neon.tech)
2. Create project → Copy connection string
3. Run migrations: `npx prisma migrate deploy`

#### 2. Vercel Deployment
1. Push code to GitHub
2. Import in Vercel
3. Add Environment Variables:
   ```
   DATABASE_URL=postgresql://...
   NEXTAUTH_URL=https://your-app.vercel.app
   NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
   PAYSTACK_SECRET_KEY=sk_live_...
   PAYSTACK_PUBLIC_KEY=pk_live_...
   NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_...
   EMAIL_SERVER_HOST=smtp.gmail.com
   EMAIL_SERVER_PORT=587
   EMAIL_SERVER_USER=your-email@gmail.com
   EMAIL_SERVER_PASSWORD=app-password
   EMAIL_FROM="Classmate <noreply@yourdomain.com>"
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   NEXT_PUBLIC_PREPIUM_URL=https://theprepium.vercel.app
   ```
4. Deploy!

#### 3. Paystack Webhook
1. Go to Paystack Dashboard → Settings → Webhooks
2. Add URL: `https://your-app.vercel.app/api/webhooks/paystack`
3. Select events: `charge.success`, `charge.failed`
4. Save

#### 4. Custom Domain (Optional)
1. Add domain in Vercel Settings
2. Update `NEXTAUTH_URL` to custom domain
3. Update Paystack webhook URL

### Environment-Specific Configs

**Development** (`.env.local`):
```env
NEXTAUTH_URL=http://localhost:3000
PAYSTACK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_...
```

**Production** (Vercel Dashboard):
```env
NEXTAUTH_URL=https://classmate.yourdomain.com
PAYSTACK_SECRET_KEY=sk_live_...
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_...
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```
Error: Can't reach database server
```
**Solutions**:
- Check `DATABASE_URL` format
- Ensure Neon allows Vercel IPs (0.0.0.0/0)
- Verify SSL mode: `?sslmode=require`
- Check connection pooling if using PgBouncer

#### 2. Paystack Webhook Not Firing
```
Payment succeeds but workspace not activated
```
**Solutions**:
- Verify webhook URL is HTTPS
- Check webhook secret matches
- Check Vercel function logs
- Ensure `charge.success` event selected
- Test with Paystack's webhook tester

#### 3. NextAuth Session Issues
```
User logged in but redirects to login
```
**Solutions**:
- Check `NEXTAUTH_SECRET` is set
- Verify `NEXTAUTH_URL` matches exactly
- Clear cookies and retry
- Check callback URL in Google OAuth settings

#### 4. Google Drive Not Connecting
```
OAuth consent screen issues
```
**Solutions**:
- Add test users in Google Cloud Console
- Verify redirect URI matches exactly
- Check Drive API is enabled
- Ensure correct scopes requested

#### 5. File Upload Fails
```
Assignment submissions fail
```
**Solutions**:
- Check file size limits (default 10MB)
- Verify accepted file types
- Check storage quota
- Review API route body size limit

#### 6. Prisma Migration Issues
```
Migration failed in production
```
**Solutions**:
- Run `npx prisma migrate deploy` (not dev)
- Check for breaking changes
- Backup database first
- Use `prisma db push` for quick sync

### Debug Commands
```bash
# Check database connection
npx prisma db pull

# View database in browser
npx prisma studio

# Reset database (dev only)
npx prisma migrate reset --force

# Generate client after schema changes
npx prisma generate

# Check TypeScript errors
npm run type-check

# Lint code
npm run lint
```

---

## Best Practices

### Security
- ✅ Use strong `NEXTAUTH_SECRET` (32+ chars)
- ✅ Enable HTTPS everywhere (Vercel default)
- ✅ Verify Paystack webhook signatures
- ✅ Use parameterized queries (Prisma default)
- ✅ Implement rate limiting on auth endpoints
- ✅ Sanitize user inputs (Zod validation)
- ✅ Set secure cookie flags
- ✅ Implement CSP headers

### Performance
- ✅ Use `select`/`include` wisely in Prisma
- ✅ Implement pagination on all lists
- ✅ Add database indexes (defined in schema)
- ✅ Use React Server Components where possible
- ✅ Optimize images with `next/image`
- ✅ Enable compression (Vercel default)
- ✅ Use SWR/TanStack Query for client data

### Data Integrity
- ✅ Use transactions for multi-table operations
- ✅ Validate on both client and server (Zod)
- ✅ Soft delete with `isArchived` flags
- ✅ Audit log all critical changes
- ✅ Regular database backups (Neon auto)
- ✅ Test migrations on staging first

### User Experience
- ✅ Skeleton loaders for async data
- ✅ Toast notifications for actions
- ✅ Confirmation dialogs for destructive actions
- ✅ Empty states with helpful guidance
- ✅ Keyboard navigation support
- ✅ Responsive design (mobile-first)
- ✅ Dark mode support
- ✅ Accessible color contrast

### Monitoring
- ✅ Set up Vercel Analytics
- ✅ Configure error tracking (Sentry)
- ✅ Monitor Paystack dashboard
- ✅ Set up database alerts (Neon)
- ✅ Track key metrics (signups, payments, errors)

---

## Prepium Integration

Classmate includes promotional integration with **Prepium** (https://theprepium.vercel.app) - a practice platform for students.

### Placement Locations
1. **Student Dashboard** - Sidebar promo card
2. **Empty States** - When no resources/assignments
3. **Resources Page** - "Need more practice?" banner
4. **Sidebar** - Compact promo in navigation

### Customization
Edit `src/components/classmate/prepium-promo.tsx`:
```typescript
const baseUrl = 'https://theprepium.vercel.app'; // Change if needed
```

### Admin Control
Super Admins can manage promotional banners via `/superadmin/settings` (to be implemented).

---

## Support & Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth.js Docs](https://next-auth.js.org)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Radix UI](https://www.radix-ui.com)
- [Paystack Docs](https://paystack.com/docs)

### Useful Commands
```bash
# Development
npm run dev              # Start dev server
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run type-check       # TypeScript check

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to DB
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Testing
npm run test             # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

### File Structure Quick Reference
```
classmate/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── api/            # API routes
│   │   ├── auth/           # Auth pages
│   │   ├── dashboard/      # Class Rep dashboard
│   │   └── superadmin/     # Admin panel
│   ├── components/
│   │   ├── ui/             # Base UI components
│   │   └── classmate/      # Feature components
│   ├── lib/
│   │   ├── auth.ts         # NextAuth config
│   │   ├── prisma.ts       # Prisma client
│   │   └── utils.ts        # Utilities
│   └── hooks/              # Custom React hooks
├── public/                 # Static assets
├── .env.example            # Environment template
├── vercel.json             # Vercel config
└── package.json
```

---

## Changelog

### v1.0.0 (MVP)
- ✅ Multi-tenant workspace system
- ✅ Class Rep registration with Paystack
- ✅ Student management (CRUD, import/export)
- ✅ Course management
- ✅ Announcements with scheduling
- ✅ Assignments with submissions
- ✅ Grades with bulk import & analytics
- ✅ Attendance (Manual, QR, PIN)
- ✅ Timetable (Visual, Import/Export)
- ✅ Resources (Google Drive integration)
- ✅ Chat (Group, DM, Assistant)
- ✅ Notifications (In-app, Email)
- ✅ Birthday automation
- ✅ Billing dashboard
- ✅ Super Admin panel
- ✅ Audit logs
- ✅ Dark/Light mode
- ✅ Responsive design
- ✅ Vercel + Neon deployment ready

---

*Last Updated: July 2026*
*Version: 1.0.0*