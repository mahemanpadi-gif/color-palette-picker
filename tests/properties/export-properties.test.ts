import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { ExportService } from '../../src/ExportService';
import { Palette, Color } from '../../src/types';

describe('Export Properties', () => {
  const exportService = new ExportService();

  /**
   * Feature: color-palette-picker, Property 12: JSON export round-trip preserves data
   * Validates: Requirements 5.2
   * 
   * For any palette, exporting to JSON format and then parsing the JSON should 
   * produce a palette with equivalent data (same colors, name, and structure).
   */
  it('Property 12: JSON export round-trip preserves data', () => {
    // Generator for valid RGB values (0-255)
    const rgbArbitrary = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    // Generator for valid HSL values
    const hslArbitrary = fc.record({
      h: fc.integer({ min: 0, max: 360 }),
      s: fc.integer({ min: 0, max: 100 }),
      l: fc.integer({ min: 0, max: 100 })
    });

    // Generator for valid hex codes (6 digits with #)
    const hexArbitrary = fc.hexaString({ minLength: 6, maxLength: 6 })
      .map(hex => `#${hex.toUpperCase()}`);

    // Generator for valid Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for palette names
    const paletteNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });

    // Generator for palette IDs
    const paletteIdArbitrary = fc.uuid();

    // Generator for timestamps
    const timestampArbitrary = fc.integer({ min: 0, max: Date.now() });

    // Generator for color arrays (0 to 20 colors)
    const colorsArrayArbitrary = fc.array(colorArbitrary, { minLength: 0, maxLength: 20 });

    // Generator for complete Palette objects
    const paletteArbitrary = fc.record({
      id: paletteIdArbitrary,
      name: paletteNameArbitrary,
      colors: colorsArrayArbitrary,
      createdAt: timestampArbitrary,
      updatedAt: timestampArbitrary
    });

    fc.assert(
      fc.property(paletteArbitrary, (palette) => {
        // Export the palette to JSON
        const jsonString = exportService.exportAsJson(palette);

        // Verify the JSON string is valid
        expect(jsonString).toBeDefined();
        expect(typeof jsonString).toBe('string');
        expect(jsonString.length).toBeGreaterThan(0);

        // Parse the JSON back to an object
        const parsedPalette: Palette = JSON.parse(jsonString);

        // Verify the parsed palette has the same structure
        expect(parsedPalette).toBeDefined();
        expect(parsedPalette.id).toBe(palette.id);
        expect(parsedPalette.name).toBe(palette.name);
        expect(parsedPalette.createdAt).toBe(palette.createdAt);
        expect(parsedPalette.updatedAt).toBe(palette.updatedAt);

        // Verify the colors array has the same length
        expect(parsedPalette.colors).toBeDefined();
        expect(parsedPalette.colors.length).toBe(palette.colors.length);

        // Verify each color is preserved exactly
        for (let i = 0; i < palette.colors.length; i++) {
          const originalColor = palette.colors[i];
          const parsedColor = parsedPalette.colors[i];

          expect(parsedColor.hex).toBe(originalColor.hex);
          expect(parsedColor.rgb.r).toBe(originalColor.rgb.r);
          expect(parsedColor.rgb.g).toBe(originalColor.rgb.g);
          expect(parsedColor.rgb.b).toBe(originalColor.rgb.b);
          expect(parsedColor.hsl.h).toBe(originalColor.hsl.h);
          expect(parsedColor.hsl.s).toBe(originalColor.hsl.s);
          expect(parsedColor.hsl.l).toBe(originalColor.hsl.l);
        }

        // Verify deep equality of the entire palette
        expect(parsedPalette).toEqual(palette);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 13: CSS export contains all colors
   * Validates: Requirements 5.3
   * 
   * For any palette with N colors, the CSS export should contain exactly N CSS 
   * custom property declarations, one for each color.
   */
  it('Property 13: CSS export contains all colors', () => {
    // Generator for valid RGB values (0-255)
    const rgbArbitrary = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    // Generator for valid HSL values
    const hslArbitrary = fc.record({
      h: fc.integer({ min: 0, max: 360 }),
      s: fc.integer({ min: 0, max: 100 }),
      l: fc.integer({ min: 0, max: 100 })
    });

    // Generator for valid hex codes (6 digits with #)
    const hexArbitrary = fc.hexaString({ minLength: 6, maxLength: 6 })
      .map(hex => `#${hex.toUpperCase()}`);

    // Generator for valid Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for palette names
    const paletteNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });

    // Generator for palette IDs
    const paletteIdArbitrary = fc.uuid();

    // Generator for timestamps
    const timestampArbitrary = fc.integer({ min: 0, max: Date.now() });

    // Generator for color arrays (0 to 20 colors)
    const colorsArrayArbitrary = fc.array(colorArbitrary, { minLength: 0, maxLength: 20 });

    // Generator for complete Palette objects
    const paletteArbitrary = fc.record({
      id: paletteIdArbitrary,
      name: paletteNameArbitrary,
      colors: colorsArrayArbitrary,
      createdAt: timestampArbitrary,
      updatedAt: timestampArbitrary
    });

    fc.assert(
      fc.property(paletteArbitrary, (palette) => {
        // Export the palette to CSS
        const cssString = exportService.exportAsCss(palette);

        // Verify the CSS string is valid
        expect(cssString).toBeDefined();
        expect(typeof cssString).toBe('string');

        // Count the number of CSS custom property declarations
        // Each property should be in the format: --color-N: #HEXCODE;
        const propertyRegex = /--color-\d+:\s*#[0-9A-Fa-f]{6};/g;
        const matches = cssString.match(propertyRegex);
        const propertyCount = matches ? matches.length : 0;

        // Verify that the number of properties equals the number of colors
        expect(propertyCount).toBe(palette.colors.length);

        // Verify that each color appears in the CSS output
        palette.colors.forEach((color) => {
          expect(cssString).toContain(color.hex);
        });

        // If there are colors, verify the CSS has proper structure
        if (palette.colors.length > 0) {
          expect(cssString).toContain(':root {');
          expect(cssString).toContain('}');
        }
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 14: Hex list export contains all colors
   * Validates: Requirements 5.4
   * 
   * For any palette with N colors, the hex list export should contain exactly N 
   * hexadecimal color codes.
   */
  it('Property 14: Hex list export contains all colors', () => {
    // Generator for valid RGB values (0-255)
    const rgbArbitrary = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    // Generator for valid HSL values
    const hslArbitrary = fc.record({
      h: fc.integer({ min: 0, max: 360 }),
      s: fc.integer({ min: 0, max: 100 }),
      l: fc.integer({ min: 0, max: 100 })
    });

    // Generator for valid hex codes (6 digits with #)
    const hexArbitrary = fc.hexaString({ minLength: 6, maxLength: 6 })
      .map(hex => `#${hex.toUpperCase()}`);

    // Generator for valid Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for palette names
    const paletteNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });

    // Generator for palette IDs
    const paletteIdArbitrary = fc.uuid();

    // Generator for timestamps
    const timestampArbitrary = fc.integer({ min: 0, max: Date.now() });

    // Generator for color arrays (0 to 20 colors)
    const colorsArrayArbitrary = fc.array(colorArbitrary, { minLength: 0, maxLength: 20 });

    // Generator for complete Palette objects
    const paletteArbitrary = fc.record({
      id: paletteIdArbitrary,
      name: paletteNameArbitrary,
      colors: colorsArrayArbitrary,
      createdAt: timestampArbitrary,
      updatedAt: timestampArbitrary
    });

    fc.assert(
      fc.property(paletteArbitrary, (palette) => {
        // Export the palette as hex list
        const hexListString = exportService.exportAsHexList(palette);

        // Verify the hex list string is valid
        expect(hexListString).toBeDefined();
        expect(typeof hexListString).toBe('string');

        // Split the hex list by newlines to get individual hex codes
        const hexLines = hexListString.split('\n').filter(line => line.trim().length > 0);

        // Verify that the number of hex codes equals the number of colors
        expect(hexLines.length).toBe(palette.colors.length);

        // Verify that each color's hex code appears in the output
        palette.colors.forEach((color, index) => {
          expect(hexLines[index]).toBe(color.hex);
        });

        // Verify that all hex codes in the output are valid hex format
        hexLines.forEach((hexCode) => {
          expect(hexCode).toMatch(/^#[0-9A-Fa-f]{6}$/);
        });
      }),
      { numRuns: 100 }
    );
  });
});
