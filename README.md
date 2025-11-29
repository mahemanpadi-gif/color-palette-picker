# Color Palette Picker

A web application for creating, managing, and exporting color palettes for design projects.

## Features

- Interactive color picker with HSL controls
- Create and manage multiple palettes
- Visual color swatches with multiple format display
- Copy colors to clipboard in hex, RGB, or HSL format
- Export palettes as JSON, CSS variables, or hex lists
- Persistent storage using browser local storage
- Drag-and-drop color reordering

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Testing

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
├── public/           # Static assets
├── src/              # Source code
│   ├── components/   # UI components
│   ├── services/     # Business logic
│   ├── styles/       # CSS files
│   └── types/        # TypeScript types
└── tests/            # Test files
    ├── unit/         # Unit tests
    └── properties/   # Property-based tests
```
