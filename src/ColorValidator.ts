import type { RGB, HSL } from './types';

/**
 * ColorValidator service for validating color input formats and values
 */
export class ColorValidator {
  /**
   * Validates a hexadecimal color code
   * Accepts formats: #RGB, #RRGGBB (with or without #)
   * @param hex - The hexadecimal color code to validate
   * @returns true if valid, false otherwise
   */
  isValidHex(hex: string): boolean {
    if (!hex || typeof hex !== 'string') {
      return false;
    }

    // Remove # if present
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;

    // Check if it's 3 or 6 characters and all are valid hex digits
    const hexRegex = /^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/;
    return hexRegex.test(cleanHex);
  }

  /**
   * Validates RGB color values
   * Each component (r, g, b) must be in the range 0-255
   * @param rgb - The RGB color object to validate
   * @returns true if valid, false otherwise
   */
  isValidRgb(rgb: RGB): boolean {
    if (!rgb || typeof rgb !== 'object') {
      return false;
    }

    const { r, g, b } = rgb;

    // Check if all components exist and are numbers
    if (typeof r !== 'number' || typeof g !== 'number' || typeof b !== 'number') {
      return false;
    }

    // Check if all components are integers in the range 0-255
    return (
      Number.isInteger(r) && r >= 0 && r <= 255 &&
      Number.isInteger(g) && g >= 0 && g <= 255 &&
      Number.isInteger(b) && b >= 0 && b <= 255
    );
  }

  /**
   * Validates HSL color values
   * - Hue (h): 0-360 degrees
   * - Saturation (s): 0-100 percent
   * - Lightness (l): 0-100 percent
   * @param hsl - The HSL color object to validate
   * @returns true if valid, false otherwise
   */
  isValidHsl(hsl: HSL): boolean {
    if (!hsl || typeof hsl !== 'object') {
      return false;
    }

    const { h, s, l } = hsl;

    // Check if all components exist and are numbers
    if (typeof h !== 'number' || typeof s !== 'number' || typeof l !== 'number') {
      return false;
    }

    // Check if all components are in valid ranges
    return (
      h >= 0 && h <= 360 &&
      s >= 0 && s <= 100 &&
      l >= 0 && l <= 100
    );
  }

  /**
   * Normalizes a hexadecimal color code to standard format
   * Converts 3-digit hex to 6-digit and ensures # prefix
   * @param hex - The hexadecimal color code to normalize
   * @returns Normalized hex code in format #RRGGBB, or empty string if invalid
   */
  normalizeHex(hex: string): string {
    if (!this.isValidHex(hex)) {
      return '';
    }

    // Remove # if present
    let cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;

    // Convert 3-digit to 6-digit format
    if (cleanHex.length === 3) {
      cleanHex = cleanHex
        .split('')
        .map(char => char + char)
        .join('');
    }

    // Return with # prefix and uppercase
    return '#' + cleanHex.toUpperCase();
  }
}
