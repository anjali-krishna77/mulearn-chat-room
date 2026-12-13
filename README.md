# PulseChat — MuLearn Community Chat Room

A modern, Discord-inspired real-time chat room application built with **React.js (Vite)**, **Tailwind CSS**, **React Router**, **Firebase Authentication**, and **Cloud Firestore**.

## Features

- **Firebase Authentication**: Email/password registration & login, Google Sign-In, persistent sessions, and protected routes.
- **Real-Time Channels (Firestore)**: Live room list, instant channel creation with categories (`General`, `Frontend`, `Backend`, `UI/UX`, `Study Group`), search & category filtering.
- **Real-Time Messaging**: Instant Firestore message streaming, smart message grouping, date dividers, emoji picker, and message deletion for own messages.
- **Discord-Inspired Dark UI**: Server rail, collapsible channel sidebar with mobile drawer, gradients, rounded cards, and smooth animations.
- **Secure Environment Config**: All Firebase keys loaded strictly via `VITE_FIREBASE_*` environment variables (never hardcoded).

## Project Structure

```text
src/
├── config/
│   └── firebase.js              # Environment-based Firebase initialization
├── context/
│   └── AuthContext.jsx          # Auth state & actions provider
├── services/
│   ├── authService.js           # Firebase Auth + user profile sync
│   └── chatService.js           # Firestore real-time rooms & messages
├── utils/
│   └── formatters.js            # Date formatting, categories & avatar helpers
├── components/
│   ├── chat/
│   │   ├── CreateRoomModal.jsx
│   │   ├── MessageBubble.jsx
│   │   ├── MessageInput.jsx
│   │   └── RoomCard.jsx
│   ├── common/
│   │   ├── Avatar.jsx
│   │   ├── BrandLogo.jsx
│   │   ├── FirebaseSetupBanner.jsx
│   │   ├── LoadingScreen.jsx
│   │   └── RouteGuards.jsx
│   └── layout/
│       ├── AppShell.jsx
│       └── AuthLayout.jsx
└── pages/
    ├── ChatRoomPage.jsx
    ├── DashboardPage.jsx
    ├── LoginPage.jsx
    ├── NotFoundPage.jsx
    └── RegisterPage.jsx
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Firebase Environment Variables**:
   Copy `.env.example` to `.env` and fill in your Firebase Web App values from **Firebase Console -> Project Settings -> Your apps**:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

3. **Enable Firebase Services**:
   - **Authentication**: Enable **Email/Password** (and optionally **Google**) under *Build -> Authentication -> Sign-in method*.
   - **Cloud Firestore**: Create a database and publish security rules:
     ```javascript
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /users/{userId} {
           allow read: if request.auth != null;
           allow write: if request.auth != null && request.auth.uid == userId;
         }
         match /rooms/{roomId} {
           allow read, create, update: if request.auth != null;
           match /messages/{messageId} {
             allow read, create: if request.auth != null;
             allow delete: if request.auth != null && resource.data.uid == request.auth.uid;
           }
         }
       }
     }
     ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
