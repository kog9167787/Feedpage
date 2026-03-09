# LoopBack - B2B Feedback Platform Context

## Product Overview
LoopBack is a B2B SaaS platform that allows founders to instantly spin up a feedback board for their products. It provides a public-facing board where end-users can submit bugs, feature requests, and ideas, as well as upvote and comment on them. Founders manage these feedbacks through a private dashboard.

## Core Features
- **Project Management**: Founders create "Projects" with unique names and URL slugs.
- **Public Feedback Board**: A dedicated page (`/board/:slug`) for users to view, filter, submit, upvote, and comment on feedback.
- **Feedback Lifecycle**: Status tracking (New, In-Progress, Completed) managed by founders.
- **Identity Integration**: Supports "External User Metadata" (ID, Name, Email, Avatar) passed from the host application to identify feedback authors and voters.
- **Social Features**: One-vote-per-user logic and a threaded comment system with a special "Founder" badge for official replies.

## Technical Stack
- **Frontend**: React (Vite), Tailwind CSS, Shadcn UI, Framer Motion, TanStack Query, Wouter (Routing).
- **Backend**: Node.js Express server.
- **Database**: PostgreSQL with Drizzle ORM.
- **API Strategy**: Shared schema and route definitions in `shared/` for type-safe communication.

## Architecture & Data Model
- **Projects**: `id`, `name`, `slug`, `createdAt`.
- **Feedbacks**: `id`, `projectId`, `title`, `description`, `type` (bug/feature/idea), `status`, `externalUserMetadata`.
- **Comments**: Linked to feedbacks; identifies if the author is a founder or an external user.
- **Votes**: Unique pairs of `feedbackId` and `externalUserId` to prevent duplicate voting.

## Current State
The MVP is functional with a landing page, founder dashboard, project management view, and a feature-rich public board. It is ready for the next phase of building a standalone embeddable React component/SDK.
