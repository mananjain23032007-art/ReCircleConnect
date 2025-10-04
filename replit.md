# ReCircle - Circular Economy Marketplace

## Overview
ReCircle is a full-stack web application that connects businesses for waste material exchange in a circular economy. The platform enables waste generators to list materials and waste seekers to find resources, facilitating sustainable business practices.

## Project Architecture

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query v5)
- **Styling**: Tailwind CSS with Shadcn UI components
- **Theme**: Dark mode by default with orange/brown accent colors
- **Forms**: React Hook Form with Zod validation

### Backend
- **Runtime**: Node.js with Express
- **Storage**: In-memory storage (MemStorage) for MVP
- **API**: RESTful endpoints with `/api` prefix
- **Real-time**: WebSocket support for messaging

### Data Models
- **Users**: Business profiles with authentication
- **Listings**: Waste material offerings with type, quantity, frequency
- **Matches**: AI-powered connections between listings and businesses
- **Messages**: Business-to-business communication
- **Transactions**: Completed exchanges with credit tracking

## Key Features

### 1. Dashboard
- Stats cards: Total Listings, Active Connections, Waste Processed, Green Points
- Tabbed interface: Browse Listings, AI Matches, Business Profile
- Advanced search with filters (waste type, location, quantity)
- Listing cards with status badges

### 2. My Listings
- Create, edit, and delete waste listings
- Form validation with business logic
- Status management (available, pending, matched, completed)

### 3. Find Resources
- Browse all available listings from other businesses
- Real-time search and filtering
- Contact sellers directly

### 4. Matches
- AI-powered matching system with match scores
- Pending and accepted connections
- Accept/decline match requests

### 5. Messages
- Conversation-based messaging interface
- Real-time message delivery
- Unread message indicators

### 6. Analytics
- Charts for waste diverted over time
- Credit accumulation tracking
- Waste by type breakdown
- Environmental impact metrics (CO₂ prevented, trees planted equivalent)

### 7. Settings
- Business profile management
- Account information display
- Impact summary

### 8. Authentication
- Login and registration with business details
- Session-based authentication
- Protected routes

## Design System

### Colors
- **Primary**: Orange (25 95% 53%) - Main CTAs and branding
- **Success**: Green (142 76% 36%) - Available status, positive metrics
- **Warning**: Amber (38 92% 50%) - Pending status
- **Info**: Blue (217 91% 60%) - Informational badges
- **Destructive**: Red (0 84% 60%) - Errors and destructive actions

### Typography
- **Font Family**: Inter (body), JetBrains Mono (monospace)
- **Scale**: text-2xl (page titles), text-xl (section headers), text-lg (card titles), text-base (body)

### Components
- Shadcn UI component library
- Lucide React icons
- Recharts for data visualization
- Custom elevation system (hover-elevate, active-elevate-2)

## Recent Changes
- Initial setup with complete schema definition
- All frontend pages and components built
- Dark theme configuration
- Sidebar navigation with badge counts
- Green impact tracking widget

## Development Guidelines
- Follow Schema-First Development approach
- Use MemStorage for data persistence
- Implement proper form validation with Zod
- Add data-testid attributes for testing
- Follow design_guidelines.md for visual consistency
- Use parallel tool calls for efficiency

## Next Steps (After MVP)
- Backend implementation with all API endpoints
- WebSocket integration for real-time messaging
- Advanced AI matching algorithm
- Google Maps API integration
- Production database migration (PostgreSQL)
