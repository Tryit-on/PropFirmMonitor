# Prop Firm Trading Dashboard - Design Guidelines

## Design Approach

**System-Based Approach**: Material Design for data-dense applications
**Key References**: TradingView (chart integration), Linear (clean data presentation), Grafana (multi-panel dashboards)

**Core Principles**:
- Information density over whitespace - traders need maximum data visibility
- Clear visual hierarchy for critical vs. contextual information
- Scannable layouts that support quick decision-making
- Persistent navigation and status indicators

---

## Typography System

**Font Family**: Inter (primary), Roboto Mono (numbers/data)

**Hierarchy**:
- Dashboard Title: 2xl, semibold
- Section Headers: xl, semibold  
- Card Titles: lg, medium
- Primary Data/Metrics: 2xl-4xl, bold (for key numbers like P&L, drawdown %)
- Body Text: base, regular
- Secondary Info/Labels: sm, medium
- Captions/Timestamps: xs, regular

**Numeric Display**: Use tabular numbers (font-variant-numeric: tabular-nums) for all financial data to ensure alignment

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 to p-6
- Card gaps: gap-4
- Section spacing: space-y-6 to space-y-8
- Page margins: p-6 to p-8

**Grid Structure**:
- Main dashboard: 12-column grid
- Primary content area: 8-9 columns
- Sidebar/secondary panels: 3-4 columns
- Responsive: Stack to single column on mobile

**Container Strategy**:
- Full viewport height layouts for dashboard pages
- Sticky header with account selector and global alerts (h-16)
- Main content area: calc(100vh - 4rem) with overflow-scroll
- Fixed position for critical alerts/warnings

---

## Component Library

### Navigation
- **Top Bar**: Fixed, spans full width, contains account switcher dropdown, notification bell, settings icon, user profile
- **Sidebar** (Desktop only): Fixed left panel (w-64), collapsible to icon-only (w-16)
  - Dashboard home
  - Risk Monitor
  - Challenge Tracker  
  - Calculators
  - Analytics
  - Settings

### Data Display Components

**Metric Cards**:
- Compact cards displaying single metrics
- Large number (3xl-4xl) with label above (sm)
- Optional trend indicator (arrow + percentage change)
- Minimum height: h-32
- Shadow: shadow-md

**Multi-Metric Panels**:
- Grid of 2-4 metrics per card
- Use grid-cols-2 lg:grid-cols-4
- Dividers between metrics
- Grouped by category (Account Health, Trading Performance, Risk Metrics)

**Progress Indicators**:
- Horizontal bars for drawdown tracking and profit targets
- Show percentage complete with numeric value overlay
- Include threshold markers (e.g., max drawdown line)
- Height: h-4 to h-6

**Data Tables**:
- Striped rows for readability
- Fixed header row when scrolling
- Right-align numeric columns
- Compact row height (h-12) to maximize visible rows
- Sort indicators on column headers

**Chart Containers**:
- Standard heights: h-64 (equity curve), h-96 (detailed analysis)
- Full-width within parent container
- Padding: p-6
- Include chart title (lg, semibold) and time period selector

### Interactive Components

**Calculators**:
- Two-column layout: inputs on left (max-w-md), results on right
- Input fields with explicit labels above
- Large, readable result display (3xl, bold)
- "Calculate" button: w-full, h-12
- Show calculation breakdown in expandable section

**Alert System**:
- Toast notifications: Fixed top-right, stack vertically, gap-2
- Alert banner for critical warnings: Fixed top (below nav), full-width, dismissible
- In-dashboard warnings: Prominent cards with icon, bold title, description, action button

**Account Selector**:
- Dropdown in top bar showing current account
- Each account item shows: Account name, prop firm logo/name, current status indicator
- Quick stats preview on hover (balance, drawdown %)

**Multi-Account Grid**:
- Card-based layout: grid-cols-1 md:grid-cols-2 xl:grid-cols-3
- Each card: Account name, firm, key metrics (3-4), status badge, "View Details" link
- Compact card design: p-4, min-h-48

### Forms & Inputs

**Input Fields**:
- Height: h-12
- Label positioning: Above input (mb-2)
- Helper text: Below input (text-sm, mt-1)
- Number inputs: Right-aligned text for currency/lot size
- Dropdowns for prop firm selection: Full-width, h-12

**Buttons**:
- Primary actions: h-12, px-6, rounded-md, font-medium
- Secondary actions: h-10, px-4
- Icon-only buttons: Square (h-10 w-10), centered icon
- Button groups: No gap, rounded on outer edges only

### Status Indicators

**Badges**:
- Pill shape (rounded-full)
- Padding: px-3 py-1
- Font: text-xs, font-semibold, uppercase
- Use cases: Account status (Active, Violated, Passed), Trade outcome (Win/Loss), Rule compliance

**Rule Compliance Checklist**:
- Vertical list with checkmark/x icons
- Each rule: Icon (w-5 h-5) + Rule name (sm) + Current value vs. limit
- Spacing: space-y-3

---

## Page Layouts

### Dashboard Home
- Hero metrics row: 4-column grid of key stats (Daily P&L, Total Drawdown, Win Rate, Active Challenges)
- Equity curve chart: Full-width, h-80
- Recent trades table: h-96 with pagination
- Risk alerts section: If warnings exist, prominent placement above charts

### Risk Monitor
- Live drawdown gauge: Large circular/semi-circular progress indicator
- Rule proximity indicators: Grid of progress bars
- AI warning feed: Scrollable list (h-96), newest first
- Lot size calculator: Sticky sidebar or modal overlay

### Challenge Tracker
- Current phase display: Large card showing Phase 1/2, days remaining, profit target progress
- Requirements checklist: Visual checklist with completion status
- Historical challenges: Table with expandable rows for details

### Calculators Page
- Tabbed interface or vertical stack of calculator cards
- Max Loss Calculator, Lot Size Calculator, Risk/Reward Calculator
- Each calculator: Self-contained card with inputs and results

### Account Settings
- Form-based layout with sections
- Prop firm configuration: Dropdown + rule parameters
- Personal limits: Input fields for custom thresholds
- Notification preferences: Toggle switches

---

## Responsive Behavior

**Desktop (lg and above)**: Full multi-column layouts, sidebar visible, charts at maximum detail
**Tablet (md)**: Collapse sidebar to icons, reduce grid columns (4→2, 3→2)
**Mobile (base)**: 
- Single column stack
- Hide sidebar, use hamburger menu
- Simplify charts (reduce data points)
- Stack metric cards vertically
- Tables scroll horizontally or show abbreviated columns
- Calculators become full-width with stacked results

**Critical**: All real-time data and alerts must be immediately visible on mobile

---

## Animations

**Minimal, Purposeful Only**:
- Number counter animation when metrics update (0.3s ease)
- Progress bar fill animation on load (0.5s ease-out)
- Alert slide-in from top-right (0.2s ease)
- **NO** scroll-triggered animations
- **NO** background effects or decorative motion

---

## Images

**No hero images** - This is a data-focused application
**Icons only**: Use Heroicons (via CDN) for all interface icons
**Prop firm logos**: Small (h-6 to h-8) in account selector and cards
**Chart placeholders**: Use Chart.js for rendering, not static images