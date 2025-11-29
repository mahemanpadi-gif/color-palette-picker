import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { StorageService } from '../../src/StorageService';
import { Palette, Color, RGB, HSL } from '../../src/types';

describe('Storage Properties', () => {
  let storageService: StorageService;
  const STORAGE_KEY = 'color-palette-picker-palettes';

  beforeEach(() => {
    storageService = new StorageService();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  /**
   * Feature: color-palette-picker, Property 15: Storage round-trip preserves palettes
   * Validates: Requirements 6.1, 6.2
   * 
   * For any collection of palettes, saving to local storage and then loading 
   * should produce an equivalent collection with the same palettes, colors, and metadata.
   */
  it('Property 15: Storage round-trip preserves palettes', () => {
    // Generator for RGB values
    const rgbArbitrary = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    // Generator for HSL values
    const hslArbitrary = fc.record({
      h: fc.integer({ min: 0, max: 360 }),
      s: fc.integer({ min: 0, max: 100 }),
      l: fc.integer({ min: 0, max: 100 })
    });

    // Generator for hex color codes
    const hexArbitrary = fc.hexaString({ minLength: 6, maxLength: 6 })
      .map(hex => `#${hex.toUpperCase()}`);

    // Generator for Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for Palette objects
    const paletteArbitrary = fc.record({
      id: fc.uuid(),
      name: fc.string({ minLength: 1, maxLength: 50 }),
      colors: fc.array(colorArbitrary, { minLength: 0, maxLength: 20 }),
      createdAt: fc.integer({ min: 0, max: Date.now() }),
      updatedAt: fc.integer({ min: 0, max: Date.now() })
    });

    // Generator for array of palettes
    const palettesArbitrary = fc.array(paletteArbitrary, { minLength: 0, maxLength: 10 });

    fc.assert(
      fc.property(palettesArbitrary, (palettes) => {
        // Save the palettes to storage
        storageService.savePalettes(palettes);

        // Load the palettes back from storage
        const loadedPalettes = storageService.loadPalettes();

        // The loaded palettes should be equivalent to the original palettes
        expect(loadedPalettes).toEqual(palettes);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 16: Corrupted storage data handled gracefully
   * Validates: Requirements 6.3
   * 
   * For any corrupted or invalid local storage data, loading should return 
   * an empty palette collection without throwing errors.
   */
  it('Property 16: Corrupted storage data handled gracefully', () => {
    // Generator for various types of corrupted data
    const corruptedDataArbitrary = fc.oneof(
      // Invalid JSON strings
      fc.string().filter(s => {
        try {
          JSON.parse(s);
          return false; // Valid JSON, skip it
        } catch {
          return true; // Invalid JSON, use it
        }
      }),
      // Non-array JSON values
      fc.oneof(
        fc.constant('null'),
        fc.constant('true'),
        fc.constant('false'),
        fc.integer().map(n => JSON.stringify(n)),
        fc.string().map(s => JSON.stringify(s)),
        fc.object().map(obj => JSON.stringify(obj))
      ),
      // Arrays with invalid palette structures
      fc.array(fc.oneof(
        fc.constant(null),
        fc.constant(undefined),
        fc.integer(),
        fc.string(),
        fc.boolean(),
        // Objects missing required fields
        fc.record({
          id: fc.option(fc.uuid(), { nil: undefined }),
          name: fc.option(fc.string(), { nil: undefined })
        }),
        // Objects with wrong types
        fc.record({
          id: fc.integer(),
          name: fc.integer(),
          colors: fc.string(),
          createdAt: fc.string(),
          updatedAt: fc.string()
        })
      )).map(arr => JSON.stringify(arr)),
      // Empty string
      fc.constant(''),
      // Malformed JSON
      fc.constant('{invalid json}'),
      fc.constant('[1, 2, 3,]'),
      fc.constant('{"unclosed": '),
      // Partially valid structures
      fc.constant('[{"id": "123"}]'),
      fc.constant('[{"id": "123", "name": "test"}]')
    );

    fc.assert(
      fc.property(corruptedDataArbitrary, (corruptedData) => {
        // Set corrupted data in localStorage
        localStorage.setItem('color-palette-picker-palettes', corruptedData);

        // Loading should not throw an error
        let result: Palette[];
        expect(() => {
          result = storageService.loadPalettes();
        }).not.toThrow();

        // Result should be an empty array
        result = storageService.loadPalettes();
        expect(result).toEqual([]);
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(0);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 17: Clear data removes all storage
   * Validates: Requirements 6.4
   * 
   * For any application state, clearing data should result in empty local storage 
   * with no palette data remaining.
   */
  it('Property 17: Clear data removes all storage', () => {
    // Generator for RGB values
    const rgbArbitrary = fc.record({
      r: fc.integer({ min: 0, max: 255 }),
      g: fc.integer({ min: 0, max: 255 }),
      b: fc.integer({ min: 0, max: 255 })
    });

    // Generator for HSL values
    const hslArbitrary = fc.record({
      h: fc.integer({ min: 0, max: 360 }),
      s: fc.integer({ min: 0, max: 100 }),
      l: fc.integer({ min: 0, max: 100 })
    });

    // Generator for hex color codes
    const hexArbitrary = fc.hexaString({ minLength: 6, maxLength: 6 })
      .map(hex => `#${hex.toUpperCase()}`);

    // Generator for Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for Palette objects
    const paletteArbitrary = fc.record({
      id: fc.uuid(),
      name: fc.string({ minLength: 1, maxLength: 50 }),
      colors: fc.array(colorArbitrary, { minLength: 0, maxLength: 20 }),
      createdAt: fc.integer({ min: 0, max: Date.now() }),
      updatedAt: fc.integer({ min: 0, max: Date.now() })
    });

    // Generator for array of palettes
    const palettesArbitrary = fc.array(paletteArbitrary, { minLength: 0, maxLength: 10 });

    fc.assert(
      fc.property(palettesArbitrary, (palettes) => {
        // Save some palettes to storage first
        storageService.savePalettes(palettes);

        // Verify data was saved
        const savedData = localStorage.getItem('color-palette-picker-palettes');
        if (palettes.length > 0) {
          expect(savedData).not.toBeNull();
        }

        // Clear all data
        storageService.clearAllData();

        // Verify storage is now empty
        const clearedData = localStorage.getItem('color-palette-picker-palettes');
        expect(clearedData).toBeNull();

        // Verify loading returns empty array
        const loadedPalettes = storageService.loadPalettes();
        expect(loadedPalettes).toEqual([]);
        expect(Array.isArray(loadedPalettes)).toBe(true);
        expect(loadedPalettes.length).toBe(0);
      }),
      { numRuns: 100 }
    );
  });
});
