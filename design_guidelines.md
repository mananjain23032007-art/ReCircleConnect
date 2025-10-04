# ReCircle - Circular Economy Marketplace Design Guidelines

## Design Approach
**System:** Custom Dark Theme Dashboard based on modern productivity interfaces (Linear, Notion-style) with environmental/sustainability visual language through warm accent colors.

**Justification:** This is a utility-focused, data-dense application requiring excellent readability, clear information hierarchy, and efficient task completion. The dark theme reduces eye strain for frequent users while the warm accents reflect the environmental mission.

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background Primary: 15 8% 8% (deep charcoal)
- Background Secondary: 15 8% 12% (card backgrounds)
- Background Tertiary: 15 8% 16% (hover states)
- Text Primary: 0 0% 95% (white text)
- Text Secondary: 0 0% 65% (muted text)
- Border: 0 0% 20% (subtle dividers)

**Brand & Accent Colors:**
- Primary Orange: 25 95% 53% (main CTAs, active states)
- Secondary Brown: 30 30% 45% (secondary actions)
- Success Green: 142 76% 36% (positive metrics, available status)
- Warning Amber: 38 92% 50% (pending status)
- Info Blue: 217 91% 60% (informational badges)
- Error Red: 0 84% 60% (destructive actions)

**Semantic Colors:**
- Badge/Tag backgrounds: Use primary colors at 15% opacity with full color text
- Status indicators: Use semantic colors (green for available, amber for pending, blue for matched)

### B. Typography

**Font Stack:**
- Primary: 'Inter' via Google Fonts (body, UI elements)
- Monospace: 'JetBrains Mono' for data/metrics display

**Hierarchy:**
- Page Titles: text-2xl font-semibold (32px, 600 weight)
- Section Headers: text-xl font-semibold (24px, 600 weight)
- Card Titles: text-lg font-medium (20px, 500 weight)
- Body Text: text-base font-normal (16px, 400 weight)
- Captions/Meta: text-sm text-neutral-400 (14px, muted)
- Numbers/Stats: text-3xl font-bold tracking-tight (large metrics)

### C. Layout System

**Spacing Scale:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 consistently
- Component padding: p-6 (24px) for cards
- Section spacing: space-y-6 between major sections
- Dense layouts: space-y-4 for list items
- Generous breathing room: py-12 for page sections

**Grid System:**
- Sidebar: Fixed 16rem (256px) width on desktop, collapsible on mobile
- Main content: flex-1 with max-w-7xl container
- Stats cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Listings grid: grid-cols-1 lg:grid-cols-2 xl:grid-cols-3

### D. Component Library

**Navigation Sidebar:**
- Background: bg-neutral-900/50 backdrop-blur-xl
- Active item: bg-primary/10 border-l-4 border-primary with primary text color
- Icons: 20px from Heroicons (outline style), positioned left of text
- Badge counts: Small pill badges (h-5, rounded-full) in primary color
- Bottom fixed: Impact summary card with backdrop-blur

**Stats Cards:**
- Background: bg-neutral-800/50 rounded-xl
- Icon container: 48px circle with gradient background (primary color fading to transparent)
- Large metric: text-3xl font-bold
- Label: text-sm text-neutral-400 beneath
- Subtle border: border border-neutral-700/50
- Hover: Lift effect with shadow-lg shadow-primary/5

**Listings Cards:**
- Background: bg-neutral-800/50 rounded-lg
- Header: Company name + business category badge
- Tags row: Inline flex-wrap with small pill badges for waste type, quantity, frequency
- Description: text-sm text-neutral-300 line-clamp-2
- Status badge: Top-right absolute positioned, semantic colors
- Hover: border-primary/50 transition

**Search & Filters:**
- Search bar: bg-neutral-800 rounded-lg with search icon prefix
- Dropdown filters: Custom dark dropdowns with chevron icons
- Submit button: bg-primary hover:bg-primary/90 with solid fill
- Filter section: bg-neutral-800/30 rounded-lg p-6

**Tabs:**
- Underline style with 2px bottom border
- Active: border-primary text-primary
- Inactive: text-neutral-400 hover:text-neutral-200

**Messaging/Notification Badges:**
- Small circular badges (h-5 w-5) positioned absolutely
- bg-primary text-white text-xs
- Shows count for unread items

**Green Impact Box (Sidebar Bottom):**
- bg-gradient-to-br from-green-900/20 to-emerald-900/20
- border border-green-500/20
- Icon: Leaf or recycling symbol in green-400
- "View Impact Report" button: outline variant with green color

### E. Interactions & Animations

**Minimal, Purposeful Motion:**
- Hover states: 150ms ease transitions for colors, borders, shadows
- Card lifts: transform translate-y-[-2px] on hover
- Page transitions: Simple fade-in (200ms)
- Loading states: Skeleton screens with pulse animation
- NO scroll-triggered animations, NO complex page transitions

**Micro-interactions:**
- Button clicks: Subtle scale (0.98) on active state
- Toggle switches: Smooth slide transition (200ms)
- Dropdown opens: fadeIn 150ms

### F. Iconography

**Library:** Heroicons (outline style for navigation, solid for stats/status)
**Size Standards:**
- Navigation: w-5 h-5 (20px)
- Stats cards: w-6 h-6 (24px)
- Inline badges: w-4 h-4 (16px)
**Color:** Inherit from parent or text-neutral-400 for secondary icons

### G. Data Visualization

**Charts (Analytics Page):**
- Line charts: Primary orange stroke with gradient fill underneath
- Bar charts: Green for positive metrics, amber for neutral
- Background: Semi-transparent grid lines (neutral-700/30)
- Labels: text-sm text-neutral-400

### H. Responsive Behavior

**Breakpoints:**
- Mobile (<768px): Stack all grids, hide sidebar (hamburger menu)
- Tablet (768-1024px): 2-column layouts, collapsible sidebar
- Desktop (>1024px): Full layout with persistent sidebar

**Mobile Adaptations:**
- Bottom navigation bar for primary actions
- Simplified card layouts with essential info only
- Stacked filter dropdowns instead of inline

### I. Content Density

**Dashboard Balance:**
- High-value information above fold: Stats + quick actions
- Scannable listings: Generous card spacing (gap-6)
- Progressive disclosure: "Show more" for long lists instead of cramming

**Typography Spacing:**
- Line height: leading-relaxed (1.625) for body text
- Paragraph spacing: space-y-4 for comfortable reading
- Dense data tables: leading-tight with adequate cell padding

This design system creates a professional, data-rich circular economy platform that balances sustainability aesthetics with functional efficiency in a modern dark interface.