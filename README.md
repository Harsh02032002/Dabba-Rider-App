# NearCart Rider App

NearCart Delivery Partner App (SnapDoor Ecosystem) — React Native (Expo)

## Setup

```bash
cd NearCart-Rider-App
npm install
npx expo start
```

## Run

- **Mobile**: Scan QR code with Expo Go app
- **Web**: Press `w` in terminal or run `npx expo start --web`
- **Android**: `npx expo start --android`
- **iOS**: `npx expo start --ios`

## Project Structure

```
NearCart-Rider-App/
├── App.tsx                    # Entry point
├── src/
│   ├── api/api.ts            # Centralized SnapDoor API v1 service (axios)
│   ├── context/AuthContext.tsx # Auth state management & AsyncStorage tokens
│   ├── hooks/socket.ts       # Socket.IO connection & live tracking
│   ├── types/index.ts        # TypeScript type definitions
│   ├── theme/colors.ts       # NearCart brand design tokens
│   ├── navigation/
│   │   └── AppNavigator.tsx  # React Navigation setup
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── ActiveOrderScreen.tsx
│   │   ├── OrdersScreen.tsx
│   │   ├── EarningsScreen.tsx
│   │   ├── KycVerificationScreen.tsx
│   │   └── ProfileScreen.tsx
│   └── components/
│       ├── AppHeader.tsx
│       ├── AuthShell.tsx
│       ├── RiderMap.tsx
│       └── IncomingOrderModal.tsx
```

## Backend API

Connects to SnapDoor API v1 (`https://api.snapdoor.in/api/v1` or local backend).
Configure `EXPO_PUBLIC_API_URL` or `EXPO_PUBLIC_API_PORT` in `.env.development.local`.
