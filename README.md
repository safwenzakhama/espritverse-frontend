# EspritVerse Frontend

A modern Next.js frontend for the EspritVerse student social platform, built with TypeScript, TailwindCSS, and inspired by the ESPRIT Student Committee branding.

## Features

- 🔐 **Authentication**: JWT-based login/register with token refresh
- 📱 **Responsive Design**: Mobile-first approach with TailwindCSS
- 🎨 **EspritVerse Branding**: Color palette inspired by ESPRIT logos
- 📝 **Social Features**: Posts, comments, likes, notifications
- 👥 **User Management**: Profiles, friends, friend requests
- 🔔 **Real-time Notifications**: Like, comment, and friend request notifications

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **State Management**: Zustand
- **Icons**: Lucide React
- **API Client**: Generated from OpenAPI schema

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on `http://127.0.0.1:8000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file:
```env
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000/api
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── login/             # Authentication pages
│   ├── register/
│   ├── feed/              # Feed pages by section
│   └── profile/           # User profile pages
├── components/            # Reusable UI components
│   ├── Layout.tsx         # Main layout with navigation
│   ├── PostCard.tsx      # Post display component
│   ├── CommentList.tsx   # Comments display
│   └── CommentForm.tsx   # Comment creation form
├── hooks/                 # Custom React hooks
│   ├── useAuth.ts        # Authentication hook
│   ├── useFeed.ts        # Feed data hook
│   ├── useNotifications.ts # Notifications hook
│   └── useFriends.ts     # Friends management hook
└── lib/                   # Utilities and API client
    ├── api.ts            # API client functions
    ├── api-types.ts      # Generated TypeScript types
    └── auth-store.ts     # Zustand auth store
```

## API Integration

The frontend integrates with a Django REST Framework backend through:

- **Generated API Client**: TypeScript types generated from OpenAPI schema
- **JWT Authentication**: Access and refresh token management
- **Error Handling**: Comprehensive error states and user feedback
- **File Uploads**: Support for image uploads in posts and comments

## Key Features

### Authentication
- Secure JWT token management
- Automatic token refresh
- Protected routes
- User profile management

### Social Features
- **Posts**: Create, view, like posts across different sections
- **Comments**: Comment on posts with image support
- **Notifications**: Real-time notifications for interactions
- **Friends**: Send/accept friend requests, manage friends list

### Feed Sections
- **Committee**: Official announcements
- **Club**: Student clubs and activities  
- **Lost & Found**: Campus lost items
- **Colocation**: Roommate and housing

### Responsive Design
- Mobile-first approach
- EspritVerse color palette
- Clean, modern UI
- Accessible components

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

- TypeScript for type safety
- TailwindCSS for styling
- ESLint for code quality
- Component-based architecture

## Deployment

The application can be deployed to any platform that supports Next.js:

- **Vercel** (recommended)
- **Netlify**
- **AWS Amplify**
- **Docker**

Make sure to set the `NEXT_PUBLIC_API_BASE` environment variable to your backend API URL.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the EspritVerse student social platform.