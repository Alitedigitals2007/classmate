# Classmate - Multi-tenant Class Management Platform

A production-ready SaaS platform for Class Representatives to manage their class workspaces. Built with Next.js 14, TypeScript, Prisma, PostgreSQL (Neon), and Paystack.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon recommended)
- Paystack account (for payments)
- Google Cloud project (optional, for OAuth & Drive)

### Installation

```bash
# Clone repository
git clone <repository-url>
cd classmate

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Database setup
npx prisma generate
npx prisma db push

# Seed database (optional)
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
classmate/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # API routes
│   │   ├── auth/          # Authentication pages
│   │   ├── dashboard/     # Class Rep dashboard
│   │   └── superadmin/    # Super Admin panel
│   ├── components/
│   │   ├── ui/            # Base UI components (Radix + Tailwind)
│   │   └── classmate/     # Feature-specific components
│   ├── lib/
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── prisma.ts      # Prisma client
│   │   └── utils.ts       # Utility functions
│   ├── hooks/             # Custom React hooks
│   └── types/             # TypeScript types
├── public/                # Static assets
├── .env.example           # Environment template
├── vercel.json            # Vercel deployment config
├── docker-compose.yml     # Local development with Docker
├── Dockerfile             # Production Docker image
└── README.md              # This file
```

## 🔐 Authentication & Roles

| Role | Permissions |
|------|-------------|
| **Super Admin** | Full platform access, workspace management, analytics, broadcasts |
| **Class Rep** | Owns workspace, full CRUD on all modules, billing management |
| **Assistant Class Rep** | Delegated permissions (students, courses, assignments, grades) |
| **Student** | View-only access to announcements, assignments, grades, resources |

## 💳 Payment & Subscription

### Pricing Formula
- **Activation**: ₦2,000 + (Students × ₦50)
- **Renewal**: ₦2,000 + (Students × ₦30)
- **Upgrade**: Additional Students × ₦50

### Paystack Integration
- Supports: Card, Bank Transfer, USSD, Bank, Mobile Money
- Webhook: `/api/webhooks/paystack`
- Auto-activates workspace on successful payment
- 7-day grace period after expiry
- Read-only mode after grace period (no data loss)

## 🛠 Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Testing
npm run test             # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

## 🌐 Deployment

### Vercel + Neon (Recommended)

1. **Neon Database**
   - Create project at [neon.tech](https://neon.tech)
   - Copy connection string
   - Run: `npx prisma migrate deploy`

2. **Vercel**
   - Import GitHub repository
   - Add environment variables from `.env.example`
   - Deploy!

3. **Paystack Webhook**
   - URL: `https://your-app.vercel.app/api/webhooks/paystack`
   - Events: `charge.success`, `charge.failed`

### Docker

```bash
# Development
docker-compose up -d

# Production
docker build -t classmate .
docker run -p 3000:3000 --env-file .env classmate
```

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXTAUTH_URL` | Your app URL | Yes |
| `NEXTAUTH_SECRET` | 32+ char random string | Yes |
| `PAYSTACK_SECRET_KEY` | Paystack secret key | Yes |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key | Yes |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Public key for client | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | No |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret | No |
| `EMAIL_SERVER_*` | SMTP settings | No |
| `GOOGLE_DRIVE_*` | Google Drive API | No |
| `NEXT_PUBLIC_PREPIUM_URL` | Prepium promo URL | No |

## 📚 Core Modules

### Class Rep Dashboard (`/dashboard`)
- **Students** - CRUD, bulk import/export, search, archive
- **Courses** - Create, manage, link to assignments/grades
- **Announcements** - Rich media, schedule, pin, archive
- **Assignments** - Create, collect submissions, bulk download
- **Grades** - Excel import, auto-stats, publish notifications
- **Attendance** - Manual, QR code, PIN, reports
- **Timetable** - Weekly view, Excel import, PDF export
- **Resources** - Google Drive sync, categorized
- **Chat** - Group, DM, file sharing
- **Notifications** - 16+ event types, real-time badges
- **Birthdays** - Auto-announcements
- **Billing** - Subscription status, renewal, upgrade

### Super Admin (`/superadmin`)
- Platform analytics (revenue, workspaces, students)
- Workspace management (activate, suspend, extend, transfer)
- Payment oversight (refunds, manual activation, coupons)
- Broadcast system (targeted messaging)
- Reports export

## 🎨 UI/UX Features

- **Design System** - Radix UI + Tailwind CSS + Classmate branding
- **Dark/Light Mode** - System-aware with manual toggle
- **Responsive** - Mobile-first, tablet, desktop optimized
- **Accessibility** - WCAG compliant, keyboard navigation
- **Animations** - Framer Motion transitions
- **Loading States** - Skeletons, toasts, progress indicators
- **Empty States** - Helpful guidance with Prepium promos

## 🔌 Integrations

| Service | Purpose |
|---------|---------|
| **Paystack** | Payments (Card, Transfer, USSD, Bank, Mobile) |
| **Google OAuth** | Social login |
| **Google Drive** | Resource storage |
| **Nodemailer** | Email notifications |
| **Prepium** | Cross-promotion (https://theprepium.vercel.app) |

## 📊 Database Schema

Key models:
- `User` - All users with roles
- `Workspace` - Class Rep's isolated workspace
- `Subscription` - Activation/renewal tracking
- `Payment` - Paystack transaction records
- `Student` - Student profiles
- `Course` - Course offerings
- `Assignment/Submission` - Assignment workflow
- `Grade` - Assessment grades
- `Attendance` - Attendance records
- `Announcement/Event/Resource` - Content
- `Chat/Message` - Communication
- `Notification` - Multi-channel notifications
- `AuditLog` - Complete action history
- `PrepiumPromo` - Promotional banners

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests (if configured)
npm run test:e2e

# Coverage
npm run test:coverage
```

## 📖 Documentation

- [User Manual](MANUAL.md) - Complete user guide
- [Pitch Deck](PITCH_DECK.md) - Investor presentation
- [API Reference](src/app/api/) - Route documentation

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://prisma.io/) - Database ORM
- [NextAuth.js](https://next-auth.js.org/) - Authentication
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Radix UI](https://radix-ui.com/) - Accessible components
- [Paystack](https://paystack.com/) - Payments
- [Neon](https://neon.tech/) - Serverless PostgreSQL
- [Vercel](https://vercel.com/) - Deployment
- [Prepium](https://theprepium.vercel.app) - Practice platform partner

---

**Classmate** - Your Class. One Workspace. 🎓