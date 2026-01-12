# Goon Co - Hiring Platform

> [!NOTE]
> This is a parody hiring platform for Kenyan content creators.

## Screenshots

<!-- Add your screenshots here -->
<div style="display: flex; gap: 10px; overflow-x: auto;">
  <img src="https://via.placeholder.com/200x400?text=Home+Screen" alt="Home Screen" height="400" />
  <img src="https://via.placeholder.com/200x400?text=Goon+Builder" alt="Goon Builder" height="400" />
  <img src="https://via.placeholder.com/200x400?text=Goon+Details" alt="Goon Details" height="400" />
</div>

> [!TIP]
> Swipe left to reject, swipe right to hire!

## Setup Instructions

### Prerequisites

- Node.js & npm/yarn
- Expo Go app on your physical device or an Android/iOS emulator.

### CMS Setup

This project relies on a Strapi CMS backend.

1. Clone the backend repository: [goon-co-cms](https://github.com/collo-codes/goon-co-cms)
2. Follow the setup instructions in that repository to get the Strapi server running.
3. Obtain the `API_BASE_URL` and `API_BEARER_TOKEN`.
4. Create a `.env` file in the root of this project and add your credentials:
   ```env
   EXPO_PUBLIC_API_BASE_URL=http://your-strapi-url
   EXPO_PUBLIC_API_BEARER_TOKEN=your-api-token
   ```

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

### Running the App

1. Start the development server:
   ```bash
   npx expo start
   ```
2. Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `a`/`i` to run on an emulator/simulator.

## Features

- **Goon Builder**: A step-by-step wizard to create your perfect custom goon by selecting gender, body type, specialty, and tools.
- **Interactive Hiring**: Swipe gestures to browse potential hires.
- **Detailed Profiles**: Rich profile views with glassmorphism UI, stats, and portfolios.
- **Advanced Filtering**: Server-side filtering for precise candidate search.

## Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI Library**: [React Native Paper](https://callstack.github.io/react-native-paper/)
- **Animations**: [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/)
- **Styling**: StyleSheet & Custom Glassmorphism components

## Data Fetching & Source

Data is sourced from a **Strapi CMS** backend.

- **Logic**: All API calls are centralized in `api.ts`.
- **Filtering**: Supports server-side filtering parameters (gender, body type, specialty, tools) to minimize payload size and improve performance.
- **Integration**: Uses standard `fetch` with Bearer token authentication.

## Folder Structure

```
goon-co/
├── app/                  # Expo Router file-based routes
│   ├── (tabs)/           # Main tab navigation
│   └── ...
├── assets/               # Images and fonts
├── components/           # Reusable UI components
├── scripts/              # Utility scripts
├── api.ts                # API interaction logic
├── data.ts               # TypeScript interfaces and mock data
└── ...
```

## License

This project is open source and available under the [MIT License](LICENSE).
