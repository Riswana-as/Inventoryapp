# Mobile Inventory Management App

A complete Inventory Management application built with **React Native (Expo)**, **NativeWind (Tailwind CSS)**, **Redux Toolkit**, **AsyncStorage**, and **Expo Camera** for barcode/QR scanning.

## Tech Stack

- React Native + Expo (SDK 54)
- NativeWind (Tailwind for React Native)
- Redux Toolkit + React Redux
- AsyncStorage (local persistence)
- Expo Camera (barcode/QR scanning)

## Features Covered

### 1) Add Product

- Add product with:
  - Name
  - Price
  - Quantity
  - Barcode/QR value
- Barcode can be:
  - manually entered
  - auto-generated
  - scanned from camera modal
- Validation:
  - required fields
  - positive price
  - non-negative quantity
  - duplicate barcode blocked

### 2) Scan Product

- Camera-based barcode/QR scanning
- Manual barcode input fallback
- Accurate matching through normalization helpers
- Shows full product details on match
- Shows "Product not found" for unknown codes

### 3) Simple Billing

- Add products to cart from Billing screen
- Add scanned product directly to cart from Scan screen
- Cart supports quantity increment/decrement/remove
- Grand total is computed live
- Checkout deducts purchased quantities from inventory
- Checkout is blocked if any item exceeds stock

### 4) Basic Storage (Local)

- Products and cart are persisted via AsyncStorage
- Store is rehydrated at app launch
- Changes sync immediately on add/edit/delete/cart/checkout

### 5) Data Validation & Consistency

- Duplicate barcode prevention
- Unknown barcode handling
- Stock boundary checks in cart and checkout
- Low stock highlighting (<= 20)

## Project Structure

```txt
app/
  components/
    BarcodeScanner.js
    CartItem.js
    ProductCard.js
  redux/
    store.js
    productSlice.js
    cartSlice.js
  screens/
    HomeScreen.js
    AddProductScreen.js
    ScanScreen.js
    BillingScreen.js
    CartScreen.js
  utils/
    storage.js
    barcode.js
    barcodeGenerator.js
    inventory.js
App.js
```

## Prerequisites

- Node.js 18+
- npm 9+
- Expo Go app on mobile (Android/iOS)

## Installation

```bash
npm install
```

## Run the App

### Mobile

```bash
npx expo start
```

- Scan QR from Expo Go

### Web

```bash
npx expo start --web
```

If you face cache issues:

```bash
npx expo start -c
```

## Useful Scripts

- `npm start` -> Expo start
- `npm run android` -> open Android target
- `npm run web` -> start web

## Submission Guidelines (GitHub)

1. Create a new GitHub repository.
2. Push this project:
   ```bash
   git init
   git add .
   git commit -m "Initial inventory app submission"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. Share the repository link.
4. Keep this README with setup instructions.

---

If you want, I can also generate a **submission checklist** file (`SUBMISSION_CHECKLIST.md`) for your deadline handover.
