import type { RGB, HSL } from './types';

/**
 * ColorConverter service for converting between different color formats
 * Supports conversions between hexadecimal, RGB, and HSL color representations
 */
export class ColorConverter {
  /**
   * Converts a hexadecimal color code to RGB
   * @param hex - Hexadecimal color code (with or without # prefix, 3 or 6 digits)
   * @returns RGB color object
   * @throws Error if hex format is invalid
   */
  hexToRgb(hex: string): RGB {
    // Remove # if present
    let cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;

    // Expand 3-digit hex to 6-digit
    if (cleanHex.length === 3) {
      cleanHex = cleanHex
        .split('')
        .map(char => char + char)
        .join('');
    }

    // Validate format
    if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) {
      throw new Error(`Invalid hex color format: ${hex}`);
    }

    // Parse hex values
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);

    return { r, g, b };
  }

  /**
   * Converts RGB color to hexadecimal format
   * @param rgb - RGB color object with values 0-255
   * @returns Hexadecimal color code in format #RRGGBB
   * @throws Error if RGB values are out of range
   */
  rgbToHex(rgb: RGB): string {
    const { r, g, b } = rgb;

    // Validate ranges
    if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) {
      throw new Error(`RGB values must be in range 0-255: r=${r}, g=${g}, b=${b}`);
    }

    // Convert to hex and pad with zeros if needed
    const toHex = (n: number) => {
      const hex = Math.round(n).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  /**
   * Converts RGB color to HSL
   * @param rgb - RGB color object with values 0-255
   * @returns HSL color object
   */
  rgbToHsl(rgb: RGB): HSL {
    // Normalize RGB values to 0-1 range
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (delta !== 0) {
      // Calculate saturation
      s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

      // Calculate hue
      switch (max) {
        case r:
          h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / delta + 2) / 6;
          break;
        case b:
          h = ((r - g) / delta + 4) / 6;
          break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  }

  /**
   * Converts HSL color to RGB
   * @param hsl - HSL color object (h: 0-360, s: 0-100, l: 0-100)
   * @returns RGB color object
   */
  hslToRgb(hsl: HSL): RGB {
    // Normalize HSL values
    const h = hsl.h / 360;
    const s = hsl.s / 100;
    const l = hsl.l / 100;

    let r: number, g: number, b: number;

    if (s === 0) {
      // Achromatic (gray)
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number): number => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;

      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }

    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  }

  /**
   * Converts hexadecimal color to HSL (convenience method)
   * @param hex - Hexadecimal color code
   * @returns HSL color object
   */
  hexToHsl(hex: string): HSL {
    const rgb = this.hexToRgb(hex);
    return this.rgbToHsl(rgb);
  }

  /**
   * Converts HSL color to hexadecimal (convenience method)
   * @param hsl - HSL color object
   * @returns Hexadecimal color code in format #RRGGBB
   */
  hslToHex(hsl: HSL): string {
    const rgb = this.hslToRgb(hsl);
    return this.rgbToHex(rgb);
  }
}
