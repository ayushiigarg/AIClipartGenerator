# AI Clipart Generator

A React Native (Expo) mobile app that transforms your photos into stylized clipart using AI-powered image generation.

## Features

- 📷 **Image Upload** — Pick photos from your gallery or take one with the camera
- 🎨 **Style Selection** — Choose from multiple clipart styles (Cartoon, Anime, Pixel Art, Sketch, Flat Illustration)
- 🖼️ **Before/After Comparison** — Interactive slider to compare original and generated images
- 💾 **Save & Share** — Download generated clipart to your gallery or share directly
- 📜 **History** — View previously generated clipart with AsyncStorage persistence

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **AI APIs**: Stability AI (image-to-image), Pollinations AI
- **Storage**: AsyncStorage for local history persistence
- **UI**: Custom components with React Native Reanimated animations

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- Stability AI API key ([get one here](https://platform.stability.ai/))
- Pollinations AI API key ([get one here](https://pollinations.ai/))

### Installation

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd AIClipartGenerator
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

4. Add your API keys to `.env`:
   ```
   EXPO_PUBLIC_STABILITY_API_KEY=your-stability-api-key
   EXPO_PUBLIC_POLLINATIONS_API_KEY=your-pollinations-api-key
   ```

5. Start the development server:
   ```bash
   npx expo start
   ```

## Project Structure

```
├── app/                  # Screens (file-based routing)
│   ├── _layout.tsx       # Root layout with navigation
│   ├── index.tsx         # Home screen - image upload & style selection
│   └── results.tsx       # Results screen - generated clipart display
├── components/           # Reusable UI components
├── hooks/                # Custom React hooks
├── services/             # API service layer
├── types/                # TypeScript type definitions
├── constants/            # App constants (colors, styles)
└── assets/               # Static assets (images, icons)
```


