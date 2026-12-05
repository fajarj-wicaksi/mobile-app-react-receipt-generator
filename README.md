# Herang — Mobile Transaction Receipt Generator

Herang is an offline-first mobile application built with React Native and Expo for creating, managing, and exporting high-resolution transaction receipts. Designed with a clean fintech aesthetic, Herang enables merchants, freelancers, and small businesses to generate accurate, print-ready or shareable payment receipts directly from their mobile devices.

## Key Features

- **Receipt Builder with Real-Time Calculation**
  Structured multi-section form covering Transaction Info, Merchant Info, Customer Info, Payment Details (multi-item support with custom product picklist), and Additional Info (reference number, notes, footer, optional QR code). Subtotal and total payment are calculated automatically.
- **Live Portrait Preview**
  Real-time receipt preview with zoom controls, receipt size options (Compact, Standard, Wide), custom accent colors, merchant logo upload, and custom footer text.
- **5 Built-In Receipt Templates**
  - Modern Digital Receipt
  - Minimalist Payment Receipt
  - Thermal Printer Receipt
  - Premium Banking Receipt
  - E-Commerce Receipt
- **High-Resolution Image Export & Sharing**
  Native component rendering captured via `react-native-view-shot` to ensure crisp typography and accurate numbers. Supports PNG and JPG export to the device gallery and direct sharing via `expo-sharing`.
- **Offline Receipt History (SQLite)**
  All receipts, custom templates, product picklists, and business settings are stored locally using `expo-sqlite`. Includes search by Transaction ID/customer/item, status and date filters, preview, edit, duplicate, and delete actions.
- **Template & Business Settings Management**
  Favorite or duplicate templates, customize default accent colors and footers, configure business profile, default currency (IDR, USD, SGD), and date formats.

## Tech Stack

- **Framework**: React Native, Expo (SDK 58), TypeScript
- **Navigation**: Expo Router (Bottom Tabs + Modal Stack)
- **State Management**: Zustand
- **Form & Validation**: React Hook Form + Zod
- **Local Database**: Expo SQLite
- **Image Export & Media**: `react-native-view-shot`, `expo-media-library`, `expo-sharing`, `expo-image-picker`
- **Icons & QR**: `lucide-react-native`, `react-native-qrcode-svg`

## Project Structure

```text
src/
├── app/                  # Expo Router screens and tab navigation
├── components/           # Reusable UI components and 5 receipt templates
├── constants/            # Design tokens (colors, spacing, typography)
├── database/             # SQLite initialization and schema migrations
├── features/             # Feature modules (dashboard, receipt-builder, receipt-history, templates, settings)
├── services/             # Image capture, gallery save, and sharing services
├── stores/               # Zustand stores (receipts, templates, products, settings)
├── types/                # TypeScript interfaces and domain types
└── utils/                # ID generators, formatters, and total calculation
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npx expo start
   ```
3. Run on Android:
   ```bash
   npx expo start --android
   ```

## Building for Production

Herang uses EAS Build for Android and iOS distribution:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

## License

MIT
