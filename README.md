# Expenzo

A personal expense tracking application built with React, TypeScript, and Tailwind CSS. Track your income, expenses, and budgets with ease — featuring voice-enabled input, real-time analytics, and cloud-synced data via Supabase.

## Features

- **Expense Tracking** — Log daily expenses with categories, amounts, dates, and notes
- **Budget Management** — Set monthly budgets per category and track spending against limits
- **Voice Input** — Add expenses hands-free using browser speech recognition
- **Visual Analytics** — Interactive charts and dashboards powered by Recharts
- **Dark Mode** — Full light/dark theme support with next-themes
- **Responsive Design** — Mobile-first UI built with Tailwind CSS and shadcn/ui
- **Real-time Sync** — Data persisted in Supabase with React Query for caching
- **Form Validation** — Robust forms with React Hook Form and Zod schema validation
- **Toast Notifications** — User feedback via Sonner and Radix UI Toaster

## Tech Stack

### Core Framework
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | ^18.3.1 | UI library |
| TypeScript | ^5.8.3 | Type safety |
| Vite | ^5.4.19 | Build tool & dev server |
| React Router DOM | ^6.30.1 | Client-side routing |

### Styling & UI
| Technology | Version | Purpose |
|-----------|---------|---------|
| Tailwind CSS | ^3.4.17 | Utility-first CSS framework |
| shadcn/ui (Radix) | latest | Accessible UI primitives |
| Lucide React | ^0.462.0 | Icon library |
| Tailwind Merge | ^2.6.0 | Conflict-free Tailwind class merging |
| clsx | ^2.1.1 | Conditional class names |

### State & Data
| Technology | Version | Purpose |
|-----------|---------|---------|
| TanStack Query | ^5.83.0 | Server state management & caching |
| React Hook Form | ^7.61.1 | Form handling |
| Zod | ^3.25.76 | Schema validation |
| @hookform/resolvers | ^3.10.0 | Zod resolver for React Hook Form |

### Backend & Auth
| Technology | Version | Purpose |
|-----------|---------|---------|
| Supabase JS Client | ^2.75.0 | PostgreSQL database, auth, real-time subscriptions |

### Charts & Visualization
| Technology | Version | Purpose |
|-----------|---------|---------|
| Recharts | ^2.15.4 | Interactive charts (pie, bar, line) |
| Chart.js | ^4.5.1 | Additional charting support |

### Utilities
| Technology | Version | Purpose |
|-----------|---------|---------|
| date-fns | ^3.6.0 | Date formatting & manipulation |
| next-themes | ^0.3.0 | Theme switching (light/dark) |
| Sonner | ^1.7.4 | Toast notifications |
| Embla Carousel | ^8.6.0 | Touch-friendly carousels |
| Vaul | ^0.9.9 | Mobile drawer component |
| cmdk | ^1.1.1 | Command palette / combobox |
| input-otp | ^1.4.2 | OTP input component |
| react-resizable-panels | ^2.1.9 | Resizable layout panels |
| react-day-picker | ^8.10.1 | Date picker component |

### Developer Tools
| Technology | Version | Purpose |
|-----------|---------|---------|
| ESLint | ^9.32.0 | Code linting |
| @vitejs/plugin-react-swc | ^3.11.0 | Fast React compilation (SWC) |
| @types/node | ^22.16.5 | Node.js type definitions |
| @tailwindcss/typography | ^0.5.16 | Tailwind prose styles |
| autoprefixer | ^10.4.21 | CSS vendor prefixing |
| postcss | ^8.5.6 | CSS processing |

## Project Structure
expenzo/
├── public/                  # Static assets
├── src/
│   ├── components/          # Reusable UI components
│   │   └── ui/             # shadcn/ui primitive components
│   ├── pages/              # Route-level page components
│   │   ├── Index.tsx       # Dashboard / home
│   │   ├── Auth.tsx        # Authentication (login/register)
│   │   ├── Onboarding.tsx  # First-time user setup
│   │   ├── Settings.tsx    # User preferences
│   │   ├── Budgets.tsx     # Budget management
│   │   └── NotFound.tsx    # 404 page
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   │   └── utils.ts        # cn() helper (clsx + tailwind-merge)
│   ├── types/              # TypeScript type definitions
│   ├── App.tsx             # Root component with routing
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles & CSS variables
├── index.html              # HTML entry point
├── vite.config.ts          # Vite configuration
├── tailwind.config.ts      # Tailwind theme customization
├── tsconfig.json           # TypeScript compiler options
├── tsconfig.app.json       # App-specific TS config
├── tsconfig.node.json      # Node-specific TS config
├── package.json            # Dependencies & scripts
├── postcss.config.js       # PostCSS configuration
└── eslint.config.js        # ESLint rules


## Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** 9.x or higher (or **bun** 1.x)
- A **Supabase** project (free tier works fine)

### 1. Clone the Repository

```bash
git clone https://github.com/Rashi1404/Expenzo-app.git
cd Expenzo-app

2. Install Dependencies

npm install

3. Configure Environment Variables
Create a .env file in the project root:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

Get these from your Supabase Dashboard → Project Settings → API.

4. Set Up Supabase Database
Run the following SQL in your Supabase SQL Editor to create the required tables:

-- Expenses table
CREATE TABLE expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Budgets table
CREATE TABLE budgets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category, month, year)
);

-- Enable Row Level Security
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can only access their own expenses"
  ON expenses FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own budgets"
  ON budgets FOR ALL
  USING (auth.uid() = user_id);

5. Start Development Server
npm run dev
The app will be available at http://localhost:8080.

6. Build for Production
npm run build

7. Preview Production Build
npm run preview

Available Scripts

| Script              | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start development server (port 8080) |
| `npm run build`     | Build for production                 |
| `npm run build:dev` | Build in development mode            |
| `npm run lint`      | Run ESLint across the project        |
| `npm run preview`   | Preview the production build locally |

Key Architecture Decisions
Vite + SWC — Chosen for fast cold starts and instant HMR during development
TanStack Query — Handles server state, caching, background refetching, and optimistic updates
Supabase — Provides auth, PostgreSQL database, and real-time subscriptions in one service
shadcn/ui + Radix — Accessible, unstyled primitives that integrate seamlessly with Tailwind
Zod + React Hook Form — Type-safe form validation with minimal boilerplate
CSS Variables — Theme tokens defined in index.css for consistent light/dark theming
Browser Support
Chrome 90+
Firefox 88+
Safari 14+
Edge 90+
Voice input requires browsers with Web Speech API support (Chrome/Edge recommended).
Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
Fork the repository
Create your feature branch (git checkout -b feature/amazing-feature)
Commit your changes (git commit -m 'feat: add amazing feature')
Push to the branch (git push origin feature/amazing-feature)
Open a Pull Request

License
Copyright (c) 2025 Rashi Bajpai. All rights reserved.

Built with care by Rashi Bajpai