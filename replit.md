# Overview

ASPIR Business OS is an AI-powered business strategy platform that transforms business ideas into professional-grade documents. The application generates comprehensive business documents including Business Model Canvas, Competitor Analysis, and Pitch Deck Outlines using Google's Gemini AI. The system features a modern landing page with state-of-the-art design, complete user authentication, document management, and export capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React and TypeScript using modern development patterns:

- **Framework**: React 18 with TypeScript for type safety and modern component development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui components built on top of Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes with an amber-to-orange gradient theme
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Animations**: Framer Motion for smooth transitions and micro-interactions

The application uses a glass-morphism design pattern with grid backgrounds, responsive layouts, and mobile-first design principles. The UI follows the "New York" variant of Shadcn/ui for a more modern appearance.

## Backend Architecture

The backend follows a modular Express.js architecture:

- **Framework**: Express.js with TypeScript for the REST API server
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **API Structure**: RESTful endpoints organized by feature domains (auth, documents)
- **Middleware**: Custom authentication middleware, request logging, and error handling
- **Services Pattern**: Business logic separated into service layers (auth, document generation, Gemini AI)

The server implements a clean separation of concerns with controllers, services, and data access layers. Error handling is centralized with proper HTTP status codes and meaningful error messages.

## Data Storage Solutions

- **Primary Database**: PostgreSQL via Neon serverless database
- **ORM**: Drizzle ORM providing type-safe database operations and schema management
- **Schema Design**: Three main entities:
  - Users: Authentication and profile information
  - Generated Documents: AI-generated business documents with metadata
  - User Actions: Activity logging for analytics and debugging
- **Database Relationships**: Foreign key relationships with cascade deletes for data integrity
- **Migrations**: Automated schema migrations via Drizzle Kit

## Authentication and Authorization

- **Strategy**: JWT (JSON Web Tokens) for stateless authentication
- **Password Security**: bcrypt with 12 salt rounds for password hashing
- **Token Management**: Client-side token storage with automatic header injection
- **Session Management**: Token-based sessions with expiration handling
- **Protection**: Route-level authentication middleware for protected endpoints
- **Registration Flow**: Email and username uniqueness validation with proper error handling

## AI Integration

- **AI Provider**: Google Gemini AI for document generation
- **Document Types**: Support for Business Model Canvas, Competitor Analysis, and Pitch Deck generation
- **Prompt Engineering**: Structured prompts with context injection for business domain expertise
- **Content Validation**: JSON schema validation for AI-generated content consistency
- **Confidence Scoring**: AI confidence levels tracked for document quality assessment

The AI integration uses context-aware prompts that incorporate user-provided business ideas, industry information, and target market details to generate relevant and actionable business documents.

# External Dependencies

## Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting for scalable data storage
- **Google Gemini AI**: Advanced language model for intelligent document generation
- **Replit**: Development and hosting platform with integrated tooling

## Frontend Libraries
- **Shadcn/ui + Radix UI**: Comprehensive component library for accessible UI components
- **TanStack Query**: Server state management and caching solution
- **Framer Motion**: Animation library for smooth user interactions
- **React Hook Form**: Form management with validation support
- **Zod**: TypeScript-first schema validation library

## Backend Services
- **Express.js**: Web application framework for Node.js
- **Drizzle ORM**: Type-safe database toolkit and query builder
- **bcrypt**: Password hashing library for secure authentication
- **jsonwebtoken**: JWT implementation for authentication tokens

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking for JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production builds

The application uses modern development practices with hot reloading, TypeScript strict mode, and comprehensive error handling throughout the stack.