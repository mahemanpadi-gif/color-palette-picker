/**
 * RGB color representation with values in the range 0-255
 */
export interface RGB {
  /** Red component (0-255) */
  r: number;
  /** Green component (0-255) */
  g: number;
  /** Blue component (0-255) */
  b: number;
}

/**
 * HSL color representation
 * - Hue: 0-360 degrees
 * - Saturation: 0-100 percent
 * - Lightness: 0-100 percent
 */
export interface HSL {
  /** Hue in degrees (0-360) */
  h: number;
  /** Saturation percentage (0-100) */
  s: number;
  /** Lightness percentage (0-100) */
  l: number;
}

/**
 * Color representation with multiple format representations
 */
export interface Color {
  /** Hexadecimal color code (e.g., "#FF5733") */
  hex: string;
  /** RGB color representation */
  rgb: RGB;
  /** HSL color representation */
  hsl: HSL;
}

/**
 * Palette containing a collection of colors with metadata
 */
export interface Palette {
  /** Unique identifier for the palette */
  id: string;
  /** User-defined name for the palette */
  name: string;
  /** Array of colors in the palette */
  colors: Color[];
  /** Unix timestamp of palette creation */
  createdAt: number;
  /** Unix timestamp of last palette update */
  updatedAt: number;
}

/**
 * Application global state
 */
export interface AppState {
  /** All palettes in the application */
  palettes: Palette[];
  /** ID of the currently active palette, or null if none */
  activePaletteId: string | null;
  /** Preferred format for copying colors to clipboard */
  copyFormat: 'hex' | 'rgb' | 'hsl';
}
