# Reverse Calendar - Time Budget Tracker

A full-featured time tracking application that helps you see where your time actually goes. Set weekly budgets per category and compare your actual time usage against your goals.

## Features

- **Quick Time Entry**: Log activities with start/end time, description, and category
- **Weekly Budgets**: Set time goals per category (e.g., "20 hours coding this week")
- **Visual Dashboard**: See budget vs actual time comparison with bar charts
- **Time Entries List**: View, filter, edit, and delete logged entries grouped by day
- **Authentication**: Full register, login, and forgot password functionality
- **Mobile-First Design**: Responsive UI that works great on all devices

## Tech Stack

- **Next.js 16.1.1** - React framework with App Router
- **React 19.2.3** - UI library
- **TypeScript 5.9.3** - Type safety
- **Tailwind CSS 4.1.18** - Styling
- **Prisma 7.2.0** - ORM for PostgreSQL
- **PostgreSQL 17** - Database
- **date-fns 4.1.0** - Date utilities
- **zod 4.3.5** - Schema validation
- **recharts 3.6.0** - Charting library
- **jose** - JWT authentication

## Prerequisites

- Node.js 20+ (v24 LTS recommended)
- PostgreSQL 12+
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   cd reverse-calendar
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env` and configure:

   ```env
   # Database URL for PostgreSQL
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/reverse_calendar"

   # NextAuth Configuration
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="change-this-to-a-random-string"

   # Email Configuration (optional - for password reset)
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER=""
   SMTP_PASS=""
   SMTP_FROM="noreply@reversecalendar.com"
   ```

4. **Create the database**
   ```bash
   # Create PostgreSQL database
   createdb reverse_calendar

   # Or using psql
   psql -c "CREATE DATABASE reverse_calendar;"
   ```

5. **Run Prisma migrations**
   ```bash
   npx prisma migrate dev
   ```

6. **Seed the database**
   ```bash
   npm run db:seed
   ```

   This creates:
   - 5 default categories (Work, Meetings, Learning, Personal, Wasted Time)
   - A demo user (email: `demo@example.com`, password: `demo123`)

## Running the App

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to use the app.

## Demo Account

- Email: `demo@example.com`
- Password: `demo123`

## Project Structure

```
reverse-calendar/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── budgets/      # Budget CRUD
│   │   ├── categories/   # Category list
│   │   └── time-entries/ # Time entry CRUD
│   ├── auth/             # Auth pages (login, register, etc.)
│   ├── dashboard/        # Main app pages
│   │   ├── budget/       # Weekly budget settings
│   │   ├── entries/      # Time entries list with edit/delete
│   │   ├── log-time/     # Quick time entry
│   │   └── review/       # Weekly review with charts & insights
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── components/           # React components
│   └── DashboardNav.tsx  # Navigation component
├── lib/                  # Utilities
│   ├── auth.ts           # Auth helper functions
│   ├── middleware.ts     # Auth middleware
│   └── prisma.ts         # Prisma client singleton
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Database seeder
└── public/               # Static assets
```

## Database Schema

### User
- id, email, password, name, timestamps

### Category
- id, name, color, icon, order

### TimeEntry
- id, description, startTime, endTime, duration, userId, categoryId

### WeeklyBudget
- id, weekStart, budgetMinutes, actualMinutes, userId, categoryId

### PasswordReset
- id, token, userId, expires, used

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login and get auth token
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Time Entries
- `GET /api/time-entries` - List entries (with optional filters)
- `POST /api/time-entries` - Create entry
- `GET /api/time-entries/[id]` - Get single entry
- `PUT /api/time-entries/[id]` - Update entry
- `DELETE /api/time-entries/[id]` - Delete entry

### Categories
- `GET /api/categories` - List all categories

### Budgets
- `GET /api/budgets` - Get budgets for a week
- `POST /api/budgets` - Set budgets for a week

## Usage Tips

1. **Log Time Regularly**: Use the "Log Time" page to record activities as you complete them
2. **Set Weekly Budgets**: At the start of each week, set time goals in "Weekly Budget"
3. **Review Weekly**: Check "Weekly Review" to see charts comparing budget vs actual
4. **Filter Entries**: Use the category filter in "Time Entries" to focus on specific areas

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Seed database
npm run db:seed
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
