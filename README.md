# Expense Tracker

A mobile expense tracking application built with React Native and Expo. Originally architected as a monorepo with a Spring Boot backend, it has been simplified to use Supabase as the backend for faster development and easier deployment.

## Features

- **User Authentication**: Secure login and registration
- **Transaction Management**: Add, view and manage expenses and income transactions
- **Category Management**: Create custom categories and organize transactions by category
- **Analytics Dashboard**: Visual insights with charts and summaries of your spending patterns
- **Date Range Filtering**: Filter transactions by custom date ranges
- **User Profiles**: Manage your account and preferences
- **Dark/Light Theme**: Toggle between themes for comfortable viewing

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API client and endpoints
│   ├── assets/           # Images, fonts, and other static assets
│   ├── components/       # Reusable UI components
│   ├── constants/        # App constants (theme, styling, dates)
│   ├── context/          # React context for global state (Theme)
│   ├── hooks/            # Custom React hooks
│   ├── navigation/       # Navigation structure and routing
│   ├── screens/          # Screen components
│   ├── store/            # State management (Auth)
│   ├── types/            # TypeScript type definitions
│   └── util/             # Utility functions
├── App.tsx               # Main app component
└── package.json          # Dependencies and scripts
```

## Tech Stack

- **Frontend**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL, Authentication, Real-time APIs)
- **Build Tools**: Babel, EAS (Expo Application Services)
- **Styling**: Theme system with custom constants

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI

### Environment Variables

Create a `.env` file in the `frontend/` directory:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

4. Scan the QR code with Expo Go app or press 'w' for web preview

### Building for Production

To build the app for iOS and Android:

1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```

2. Build the app:
   ```bash
   eas build --platform all
   ```

   Or build for a specific platform:
   ```bash
   eas build --platform ios
   eas build --platform android
   ```

3. Monitor the build progress in your terminal or visit the EAS dashboard