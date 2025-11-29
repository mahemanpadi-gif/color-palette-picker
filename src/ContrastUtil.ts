import { RGB } from './types';

/**
 * Contrast utility for calculating color contrast ratios and determining
 * appropriate text colors according to WCAG guidelines.
 */
export class ContrastUtil {
  /**
   * Calculates the relative luminance of an RGB color according to WCAG 2.0
   * https://www.w3.org/TR/WCAG20/#relativeluminancedef
   * 
   * @param rgb - RGB color values (0-255)
   * @returns Relative luminance value (0-1)
   */
  static getRelativeLuminance(rgb: RGB): number {
    // Convert RGB values from 0-255 to 0-1 range
    const rsRGB = rgb.r / 255;
    const gsRGB = rgb.g / 255;
    const bsRGB = rgb.b / 255;

    // Apply gamma correction
    const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
    const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
    const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

    // Calculate relative luminance using WCAG formula
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * Calculates the contrast ratio between two colors according to WCAG 2.0
   * https://www.w3.org/TR/WCAG20/#contrast-ratiodef
   * 
   * @param rgb1 - First RGB color
   * @param rgb2 - Second RGB color
   * @returns Contrast ratio (1-21)
   */
  static getContrastRatio(rgb1: RGB, rgb2: RGB): number {
    const lum1 = this.getRelativeLuminance(rgb1);
    const lum2 = this.getRelativeLuminance(rgb2);

    // Ensure lighter color is in numerator
    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    // Calculate contrast ratio
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Determines whether to use black or white text on a given background color
   * to ensure sufficient contrast (WCAG AA standard: 4.5:1 for normal text)
   * 
   * @param backgroundColor - RGB color of the background
   * @returns 'black' or 'white' depending on which provides better contrast
   */
  static getTextColor(backgroundColor: RGB): 'black' | 'white' {
    const black: RGB = { r: 0, g: 0, b: 0 };
    const white: RGB = { r: 255, g: 255, b: 255 };

    const contrastWithBlack = this.getContrastRatio(backgroundColor, black);
    const contrastWithWhite = this.getContrastRatio(backgroundColor, white);

    // Return the color that provides better contrast
    return contrastWithBlack > contrastWithWhite ? 'black' : 'white';
  }
}
