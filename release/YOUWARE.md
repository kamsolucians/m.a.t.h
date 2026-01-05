# Man Around The House Maintenance Application

This is a React application for tracking maintenance requests, assigning technicians, and managing status updates.

## Project Status

- **Project Type**: React + TypeScript Modern Web Application
- **Build System**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Internationalization**: i18next (English/Spanish)
- **Form Handling**: React Hook Form
- **Authentication**: Mock Role-Based Access Control with 2FA
- **Backend**: Cloudflare Workers + D1 Database (Deployed)
- **Email Service**: Resend Integration (Backend)
- **File Storage**: Cloudflare R2 (Backend + Frontend Integration)

## Features Implemented

- **Backend Integration**:
  - Frontend now consumes the real Backend API for all data operations.
  - Mock data stores have been replaced with API calls.
  - **Authentication**: Uses platform-provided identity via `/api/users/me`.
  - **Requests**: Full CRUD operations via `/api/requests`.
- **Authentication & Security**: 
  - Role-based login (Client, Technician, Admin).
  - **Branding**: Login page features the application logo above the title.
  - **Design Overhaul**:
    - **Premium UI/UX**: Redesigned Login, SignUp, and Dashboard with a modern, split-screen layout and glassmorphism effects.
    - **Responsive Layouts**: Improved mobile responsiveness for navigation, filters, and cards.
    - **Visual Consistency**: Unified color palette (Slate/Blue), typography, and component styling (rounded-xl).
  - **Client Sign Up**: Self-service registration with mandatory contact details (Name, Email, Phone, Location).
  - **Two-Factor Authentication (2FA)**: Simulated 2-step verification flow for both Login and Sign Up.
  - Secure routes ensuring clients only see their own requests.
- **Admin Dashboard**: 
  - **Overview**: Dashboard showing key metrics (Total Requests, Active Technicians).
  - **Status Overview**: Breakdown of requests by status.
  - **User Management**: Full CRUD operations via `/api/admin/users`.
  - **System Settings**: Configure Company Name, Support Email, and **WhatsApp Business Number**.
- **Technician Dashboard**:
  - **Job Management**: Kanban-style board to view assigned jobs by status.
  - **Reminders**: View and manage upcoming tasks and reminders (Mock data + Local Storage).
  - **Status Updates**: Quick access to update job status.
- **Dashboard**: View all maintenance requests with status filtering (scoped by user role).
  - **Board View**: Kanban-style board to visualize requests by status (Pending, In Progress, Completed, Cancelled).
  - **Advanced Filtering**: Filter by Search Text, Status, Priority, and Date Range (Persisted in URL).
  - **Backend Filtering**: Efficient server-side filtering for large datasets.
  - **Calendar View**: Toggle between List and Calendar view to see requests by date.
  - **Export to CSV**: Download all filtered requests as a CSV file.
  - **Quick Actions**: "Create New Request" button for clients.
- **User Profile**:
  - **Profile Management**: View and edit user details (Name, Email, Phone, Location).
  - **Avatar Upload**: Upload and update profile picture with client-side compression.
- **Request Detail**: Comprehensive view of a request including timeline, scheduling, and sign-off.
  - **Technician Notes**: Private notes section for technicians and admins to track internal job details.
  - **Contextual Chat**: "Chat Support" button opens WhatsApp with pre-filled request details.
  - **Smart Routing**: Chat is directed to the **Assigned Technician** (if available) or **Admin Support** (if unassigned).
- **Scheduling Workflow**: 
  - Team members can propose new service times.
  - Clients can confirm proposed times.
- **Progress Tracking**: Visual timeline showing request lifecycle.
- **Client Sign-off**: Clients can sign off on completed work.
- **New Request Form**: Comprehensive form to submit new requests with image/video uploads.
  - **Auto-fill**: Automatically populates Client Name, Email, Phone, and Location from user profile.
  - **Mandatory Fields**: Name, Location, Phone, Email, Title, Description, Priority, Preferred Time.
  - **File Uploads**: Supports multiple images and videos uploaded in parallel to Cloudflare R2.
  - **Drag & Drop**: Intuitive drag and drop interface for file selection.
  - **Image Editor**: Built-in editor to Rotate and apply Grayscale filter to images before upload.
  - **Image Compression**: Automatically compresses images before upload to reduce bandwidth and storage usage (Max 1MB, 1920px).
  - **Validation**: Enforces 5MB limit for images and 50MB limit for videos. Restricts videos to MP4, WebM, and MOV formats.
  - **Video Transcoding**: Backend infrastructure implemented to track video processing status (Pending -> Completed).
  - **Progress UI**: Shows real-time status (Pending, Uploading, Done, Error) for each file.
- **Technician Assignment**: Modal to assign technicians to requests.
- **Chat Support**: 
  - **WhatsApp Integration**: "Click to Chat" integration using the configured business number.
  - In-app chat widget.
- **Notifications**: 
  - **In-App Notifications**: Real-time (polling) notifications for request updates and creations.
  - **Request Polling**: Automatic polling (every 10s) to keep dashboards up-to-date with new requests.
  - **Email Notifications**: Real email notifications sent via Resend when requests are created or status changes.
- **Multi-language Support**: Toggle between English and Spanish.
- **Dark Mode**: Fully supported dark theme with toggle in the header.

## Architecture

### Directory Structure

- `src/components/`: Reusable UI components and domain-specific components.
  - `ui/`: Generic UI components (Button, Badge).
  - `requests/`: Request-related components.
  - `chat/`: Chat widget component.
  - `layout/`: Layout components (Navbar).
- `src/pages/`: Application pages.
  - `admin/`: Admin-specific pages (UserManagement, Settings).
  - `Login.tsx`: Login page with 2FA.
  - `SignUp.tsx`: Client registration page.
- `src/store/`: Zustand stores (`useRequestStore`, `useAuthStore`, `useSettingsStore`).
- `src/types/`: TypeScript interfaces and types.
- `src/i18n/`: Internationalization configuration and locale files.
- `backend/`: Backend code (Cloudflare Worker).
  - `src/index.ts`: API endpoints.
  - `src/services/email.ts`: Email service (Resend).
  - `schema.sql`: Database schema.

### Authentication

Authentication is managed by `useAuthStore`.
- **Roles**: Client, Technician, Admin.
- **2FA**: All users have 2FA enabled by default (Mock code: `123456`).
- **Sign Up**: New users are registered as 'client' and immediately prompted for 2FA verification.
- **Admin Capabilities**: Create users, reset passwords, configure system settings.

### Backend API

The backend is deployed at `https://backend.youware.com`.
- **Database**: D1 (SQLite)
- **Endpoints**:
  - `GET /api/users/me`: Get current user profile.
  - `POST /api/users/me`: Update user profile.
  - `GET /api/requests`: List requests.
  - `POST /api/requests`: Create request.
  - `GET /api/requests/:id`: Get request details.
  - `PATCH /api/requests/:id`: Update request.
  - `GET /api/technicians`: List technicians.
  - `POST /api/upload-url`: Get presigned upload URL for R2.

### Email Service

The backend uses **Resend** to send emails.
- **Configuration**: Requires `RESEND_API_KEY` secret to be set in the backend environment.
- **Triggers**:
  - New Request: Sends email to the requestor.
  - Status Update: Sends email to the requestor.

### File Storage

The application uses **Cloudflare R2** for storing images and videos.
- **Upload**: Frontend requests a presigned URL from the backend and uploads directly to R2.
- **Download**: Backend generates presigned download URLs when fetching request details.

### State Management

The application uses `zustand` for global state management.
- `useRequestStore`: Manages maintenance requests and technicians.
- `useAuthStore`: Manages user session, authentication state, and user list.
- `useSettingsStore`: Manages system configuration (WhatsApp number, etc.).

## Development Commands

- **Install dependencies**: `npm install`
- **Start development server**: `npm run dev`
- **Build for production**: `npm run build`
- **Preview production build**: `npm run preview`

## Packaging for Distribution

To package the application for distribution:

1.  **Frontend**: Run `npm run build`. The artifacts will be in `dist/`.
    - To create a compressed archive: `tar -czf app-release.tar.gz dist/`
2.  **Backend**: The backend is a Cloudflare Worker.
    - To package the source code (excluding dependencies): `tar -czf backend-release.tar.gz --exclude='backend/node_modules' --exclude='backend/output' backend/`

## Testing

For manual testing instructions, please refer to [TESTING.md](TESTING.md).

## Next Steps

1. **Set RESEND_API_KEY**: Add the Resend API key to the backend secrets.
2. Migrate frontend stores (`useAuthStore`, `useRequestStore`) to consume the Backend API.
3. Upgrade WhatsApp integration to full Business API (requires backend) for receiving messages in-app and syncing chat history.
