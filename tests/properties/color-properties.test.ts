import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { ColorValidator } from '../../src/ColorValidator';
import { ContrastUtil } from '../../src/ContrastUtil';
import { RGB } from '../../src/types';

describe('Color Properties', () => {
  const validator = new ColorValidator();

  /**
   * Feature: color-palette-picker, Property 2: Valid hex codes are accepted
   * Validates: Requirements 1.4
   * 
   * For any valid hexadecimal color code, the system should accept and apply 
   * the color without errors.
   */
  it('Property 2: Valid hex codes are accepted', () => {
    // Generator for valid 3-digit hex codes (with and without #)
    const validHex3 = fc.tuple(
      fc.hexaString({ minLength: 3, maxLength: 3 }),
      fc.boolean()
    ).map(([hex, withHash]) => withHash ? `#${hex}` : hex);

    // Generator for valid 6-digit hex codes (with and without #)
    const validHex6 = fc.tuple(
      fc.hexaString({ minLength: 6, maxLength: 6 }),
      fc.boolean()
    ).map(([hex, withHash]) => withHash ? `#${hex}` : hex);

    // Combine both generators
    const validHexCode = fc.oneof(validHex3, validHex6);

    fc.assert(
      fc.property(validHexCode, (hexCode) => {
        // For any valid hex code, isValidHex should return true
        const result = validator.isValidHex(hexCode);
        expect(result).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 3: Invalid color codes are rejected
   * Validates: Requirements 1.5
   * 
   * For any invalid color code input, the system should reject it, display an error,
   * and leave the current state unchanged.
   */
  it('Property 3: Invalid color codes are rejected', () => {
    // Generator for invalid hex codes
    const invalidHexCode = fc.oneof(
      // Wrong length (not 3 or 6 characters after removing #)
      fc.string({ minLength: 1, maxLength: 2 }),
      fc.string({ minLength: 4, maxLength: 5 }),
      fc.string({ minLength: 7, maxLength: 20 }),
      
      // Contains invalid characters (non-hex)
      fc.tuple(
        fc.hexaString({ minLength: 2, maxLength: 5 }),
        fc.constantFrom('G', 'Z', 'g', 'z', '!', '@', ' ', '-', '_')
      ).map(([hex, invalid]) => hex + invalid),
      
      // Empty or null-like values
      fc.constantFrom('', '#', '##'),
      
      // Multiple # symbols
      fc.hexaString({ minLength: 3, maxLength: 6 }).map(hex => `##${hex}`),
      fc.hexaString({ minLength: 3, maxLength: 6 }).map(hex => `#${hex}#`),
      
      // Valid length but with invalid characters mixed in
      fc.tuple(
        fc.hexaString({ minLength: 2, maxLength: 2 }),
        fc.constantFrom('G', 'X', 'Z', '!', ' '),
        fc.hexaString({ minLength: 2, maxLength: 2 })
      ).map(([start, invalid, end]) => `#${start}${invalid}${end}`)
    );

    fc.assert(
      fc.property(invalidHexCode, (hexCode) => {
        // For any invalid hex code, isValidHex should return false
        const result = validator.isValidHex(hexCode);
        expect(result).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 10: Text overlays have sufficient contrast
   * Validates: Requirements 3.3
   * 
   * For any color, the contrast ratio between the color and its text overlay 
   * should meet WCAG AA standards (minimum 4.5:1 for normal text).
   */
  it('Property 10: Text overlays have sufficient contrast', () => {
    // Generator for valid RGB colors
    const rgbColor = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    fc.assert(
      fc.property(rgbColor, (backgroundColor: RGB) => {
        // Get the recommended text color for this background
        const textColor = ContrastUtil.getTextColor(backgroundColor);
        
        // Define black and white RGB values
        const black: RGB = { r: 0, g: 0, b: 0 };
        const white: RGB = { r: 255, g: 255, b: 255 };
        
        // Get the actual text color RGB
        const textColorRgb = textColor === 'black' ? black : white;
        
        // Calculate the contrast ratio
        const contrastRatio = ContrastUtil.getContrastRatio(backgroundColor, textColorRgb);
        
        // WCAG AA standard requires minimum 4.5:1 for normal text
        expect(contrastRatio).toBeGreaterThanOrEqual(4.5);
      }),
      { numRuns: 100 }
    );
  });
});
