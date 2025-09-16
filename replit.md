# Sports Talent Ecosystem

## Overview

SportsTalent is an AI-powered web application that connects athletes and coaches through video-based performance analysis. Athletes can upload sport-specific videos to receive AI-generated feedback on their technique, while coaches can request verification and connect with athletes for professional coaching relationships. The platform combines computer vision analysis, real-time communication, and professional networking to create a comprehensive sports talent ecosystem.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a React-based single-page application (SPA) built with Vite for fast development and building. The frontend implements:

- **Component Library**: Radix UI primitives with shadcn/ui styling for consistent, accessible components
- **Styling**: TailwindCSS with custom design system featuring sports-focused color schemes (deep blue primary, success green, warning orange)
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: JWT token-based authentication with localStorage persistence

### Backend Architecture
The server follows a Node.js Express architecture with the following design patterns:

- **API Structure**: RESTful endpoints with organized route handlers in `/server/routes.ts`
- **Authentication Middleware**: JWT-based authentication with role-based access control (athlete, coach, admin)
- **File Upload**: Multer middleware for handling video and document uploads with file type validation
- **Real-time Communication**: Socket.io integration for live chat functionality
- **AI Integration**: OpenAI GPT integration for generating sports analysis and coaching feedback

### Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations:

- **Schema Design**: Normalized tables for users, athlete profiles, coach profiles, videos, messages, and coaching requests
- **Database Provider**: Neon Database (serverless PostgreSQL) for scalable cloud hosting
- **Migrations**: Drizzle Kit for database schema migrations and version control

### Authentication and Authorization
Multi-layered security approach:

- **Phone Verification**: OTP-based phone verification using Twilio (planned integration)
- **JWT Tokens**: Stateless authentication with 7-day expiration
- **Role-based Access**: Separate access levels for athletes, coaches, and administrators
- **Password Security**: bcrypt hashing for password storage with salt rounds

### AI and Computer Vision
The platform integrates multiple AI technologies for sports analysis:

- **Pose Detection**: MediaPipe Pose for client-side human pose estimation and keypoint extraction
- **Sport-specific Analysis**: Custom algorithms that map pose keypoints to sport-specific metrics and scores
- **AI Feedback**: OpenAI GPT-4 integration for generating personalized coaching suggestions and performance insights
- **Analysis Pipeline**: Combines computer vision data with AI language models for comprehensive performance reports

## External Dependencies

- **Database**: Neon Database (PostgreSQL) for data persistence and user management
- **AI Services**: OpenAI API for natural language generation and sports analysis feedback
- **Phone Verification**: Twilio Verify API for OTP-based phone authentication
- **Computer Vision**: MediaPipe library for real-time pose detection and movement analysis
- **File Storage**: Local file system with plans for cloud storage integration (S3-compatible)
- **Real-time Communication**: Socket.io for instant messaging between athletes and coaches
- **UI Components**: Radix UI primitives for accessible, unstyled component foundation
- **Styling Framework**: TailwindCSS for utility-first responsive design