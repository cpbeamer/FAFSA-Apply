# College Financial Aid & Scholarship Filing Agent

An automated platform for managing FAFSA, CSS Profile, and scholarship applications. This MVP provides AI-powered form filling, scholarship matching, essay generation, and comprehensive application tracking.

## Features

- **Smart Profile Intake**: Upload and parse financial documents (1040, W-2, transcripts)
- **FAFSA/CSS Automation**: Pre-filled forms based on parsed profile data
- **Scholarship Matching**: AI-powered matching based on eligibility criteria
- **Essay Generation**: Tailored essay drafts for each scholarship
- **Application Tracking**: Real-time status updates and deadline management
- **Appeal Letters**: Generate financial aid appeal letters
- **Audit Trail**: Complete history of all filings and decisions

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Fastify, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Queue**: Redis with BullMQ
- **Authentication**: JWT with refresh tokens
- **AI Integration**: OpenAI API for document parsing and essay generation

## Prerequisites

- Node.js 18+ and pnpm
- Docker and Docker Compose
- OpenAI API key (for AI features)

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fafsa-apply
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start Docker services**
   ```bash
   docker-compose up -d
   ```

5. **Set up the database**
   ```bash
   pnpm --filter @fafsa/database generate
   pnpm --filter @fafsa/database migrate
   pnpm --filter @fafsa/database seed
   ```

6. **Start development servers**
   ```bash
   pnpm dev
   ```

   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - pgAdmin: http://localhost:5050

## Test Credentials

After running the seed script:
- **Student**: john.smith@example.com / password123
- **Parent**: mary.smith@example.com / password123
- **Advisor**: advisor@school.edu / password123

## Project Structure

```
fafsa-apply/
├── apps/
│   ├── web/           # Next.js frontend application
│   └── api/           # Fastify backend API
├── packages/
│   ├── database/      # Prisma schemas and migrations
│   ├── shared/        # Shared types and utilities
│   └── ui/            # Shared UI components
├── docker/            # Docker configurations
└── scripts/           # Build and deployment scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Profile Management
- `GET /api/profile` - Get user profile
- `POST /api/profile/intake` - Upload and parse documents
- `PUT /api/profile` - Update profile information

### Financial Aid Forms
- `POST /api/forms/fafsa` - Generate FAFSA form
- `POST /api/forms/css` - Generate CSS Profile

### Scholarships
- `POST /api/scholarships/match` - Get matched scholarships
- `GET /api/scholarships/:id` - Get scholarship details

### Applications
- `POST /api/applications/submit` - Submit application
- `GET /api/applications` - List user applications
- `GET /api/applications/:id` - Get application status

### Essays
- `POST /api/essays/generate` - Generate essay draft
- `PUT /api/essays/:id` - Update essay content

### Appeals
- `POST /api/appeals/draft` - Generate appeal letter
- `GET /api/appeals` - List user appeals

### Audit
- `GET /api/audit/:userId` - Get audit trail

## Security Features

- **FERPA Compliance**: Role-based access control, data encryption
- **Session Management**: Automatic timeout, refresh tokens
- **Data Protection**: Encrypted storage for sensitive information
- **Audit Logging**: Complete trail of all actions
- **Rate Limiting**: Protection against abuse

## Development Commands

```bash
# Run development servers
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test

# Lint code
pnpm lint

# Database commands
pnpm db:migrate     # Run migrations
pnpm db:seed        # Seed database

# Clean build artifacts
pnpm clean
```

## Deployment

The application is designed to be deployed on:
- **Frontend**: Vercel, Netlify, or any static hosting
- **Backend**: AWS ECS, Google Cloud Run, or Heroku
- **Database**: AWS RDS, Google Cloud SQL, or Supabase
- **Redis**: AWS ElastiCache or Redis Cloud

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT