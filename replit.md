# PropWatch - Professional Trading Risk Manager

## Overview

PropWatch is a comprehensive prop firm trading dashboard designed for professional traders managing multiple funded accounts. The application provides real-time risk monitoring, AI-powered warnings, drawdown tracking, challenge management, and trading calculators. Built with a focus on data density and quick decision-making, it helps traders stay within prop firm rules while maximizing their trading performance.

The system tracks trading accounts across multiple prop firms (FTMO, The5ers, TopStep, etc.), monitors compliance with firm-specific rules (daily loss limits, total drawdown limits, profit targets), logs all trades with detailed metrics, and provides AI-generated risk analysis and warnings.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server, providing fast HMR and optimized production builds
- Wouter for lightweight client-side routing (alternative to React Router)
- Full viewport layouts with sticky navigation designed for dashboard-style applications

**UI Component System**
- Shadcn/ui components built on Radix UI primitives for accessible, headless UI components
- Tailwind CSS for utility-first styling with custom design tokens
- Material Design principles adapted for data-dense trading applications
- Custom CSS variables for theming (light/dark mode support)
- Typography system using Inter for general UI and Roboto Mono for numeric data (tabular numbers for alignment)

**State Management**
- TanStack Query (React Query) for server state management, data fetching, caching, and synchronization
- Local React state for UI-specific concerns
- Query invalidation pattern for optimistic updates after mutations

**Design Philosophy**
- Information density prioritized over whitespace to maximize data visibility on trading dashboards
- 12-column responsive grid system collapsing to single column on mobile
- Sticky headers with account selectors and global alerts
- Main content area uses calc(100vh - 4rem) with overflow-scroll for full viewport utilization

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for the REST API layer
- Custom middleware for request logging and JSON body parsing with raw body preservation
- Modular route registration pattern separating route definitions from server setup

**API Design**
- RESTful endpoints organized by resource (accounts, trades, challenges, warnings, prop firm configs)
- Standard HTTP methods (GET, POST, PUT, DELETE) with appropriate status codes
- Query parameter support for filtering (e.g., trades by accountId)
- Validation using Zod schemas derived from database schema definitions

**Service Layer**
- OpenAI service for AI-powered risk analysis using GPT models
- Replit AI Integrations for managed OpenAI API access (no direct API key management required)
- Risk analysis considers account metrics, trade history, win rates, daily/total drawdown calculations
- AI generates structured warnings with severity levels (info, warning, critical) and actionable recommendations

**Storage Layer**
- Storage interface pattern (IStorage) abstracting database operations
- All database access goes through storage module for testability and potential future database swaps
- Operations return typed entities matching schema definitions

### Data Storage

**Database Technology**
- PostgreSQL via Neon's serverless driver for scalable, connection-pooled database access
- WebSocket constructor configuration for serverless compatibility
- Drizzle ORM for type-safe database queries and migrations

**Schema Design**
- **accounts**: Core entity storing prop firm account details (balances, limits, status, phase)
- **trades**: Individual trade records with entry/exit prices, P/L, timestamps, linked to accounts via foreign key with cascade delete
- **propFirmConfigs**: Reusable configurations for different prop firms (loss percentages, profit targets, trading day requirements)
- **challenges**: Challenge progression tracking with status, requirements, and completion dates
- **aiWarnings**: AI-generated risk warnings with severity levels and dismissal tracking
- Uses UUID primary keys (gen_random_uuid()) for all entities
- Decimal types for financial precision (varying scales for prices vs. amounts)
- Timestamp fields for audit trails and temporal queries

**Data Relationships**
- One-to-many: Account → Trades, Account → Challenges, Account → AI Warnings
- Referential integrity enforced with foreign keys and cascade deletes
- Drizzle relations defined for ORM navigation

### External Dependencies

**Payment Processing**
- Dual payment provider support: Stripe (primary) + Paddle (global coverage)
- Stripe: Managed via Replit Stripe integration (stripe-replit-sync), webhook handlers, checkout sessions
- Paddle: @paddle/paddle-node-sdk for server API, Paddle.js client-side overlay checkout
- Paddle acts as Merchant of Record handling VAT/sales tax globally (200+ countries)
- Pricing page has toggle between Stripe and Paddle with fallback plans when Paddle is unconfigured
- Environment variables: PADDLE_API_KEY, PADDLE_CLIENT_TOKEN, PADDLE_WEBHOOK_SECRET, PADDLE_ENVIRONMENT (sandbox/production)
- Three subscription tiers: Starter (£20/mo), Pro (£40/mo), Elite (£60/mo)
- Seed scripts: server/seed-products.ts (Stripe), server/seed-paddle-products.ts (Paddle)

**AI Services**
- Replit AI Integrations providing OpenAI-compatible API (GPT models)
- Used for real-time risk analysis based on account metrics and trading patterns
- Generates contextual warnings with specific recommendations

**Database Services**
- Neon serverless PostgreSQL with connection pooling
- WebSocket-based connections for serverless environment compatibility
- Environment variable configuration (DATABASE_URL)

**UI Libraries**
- Radix UI (comprehensive set of headless components: dialogs, dropdowns, popovers, tooltips, etc.)
- Recharts for equity curve visualization and data charting
- date-fns for date manipulation and formatting
- class-variance-authority (CVA) for component variant management
- lucide-react for consistent iconography

**Development Tools**
- Drizzle Kit for database migrations and schema management
- tsx for TypeScript execution in development
- esbuild for production server bundling
- Replit-specific plugins for development experience (error overlay, cartographer, dev banner)

**Form Handling**
- React Hook Form for performant form state management
- @hookform/resolvers for Zod schema integration
- Drizzle-Zod for automatic schema generation from database models

**Authentication & Sessions**
- connect-pg-simple for PostgreSQL-backed session storage (imported but session implementation not visible in provided code)
- Session middleware expected for production deployment