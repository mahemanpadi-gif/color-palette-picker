import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { PaletteService } from '../../src/PaletteService';
import { StorageService } from '../../src/StorageService';

describe('Palette Properties', () => {
  let paletteService: PaletteService;
  let storageService: StorageService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    storageService = new StorageService();
    paletteService = new PaletteService(storageService);
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  /**
   * Feature: color-palette-picker, Property 4: New palettes start empty
   * Validates: Requirements 2.1
   * 
   * For any palette creation operation, the resulting palette should have 
   * zero colors and a default name.
   */
  it('Property 4: New palettes start empty', () => {
    // Generator for optional palette names (including undefined, empty, and various strings)
    const paletteNameArbitrary = fc.option(
      fc.string({ minLength: 0, maxLength: 100 }),
      { nil: undefined }
    );

    fc.assert(
      fc.property(paletteNameArbitrary, (name) => {
        // Create a new palette with the generated name
        const palette = paletteService.createPalette(name ?? undefined);

        // The palette should have zero colors
        expect(palette.colors).toEqual([]);
        expect(palette.colors.length).toBe(0);

        // The palette should have a name (either provided or default)
        expect(palette.name).toBeDefined();
        expect(typeof palette.name).toBe('string');
        expect(palette.name.length).toBeGreaterThan(0);

        // If a name was provided and not empty, it should be used
        if (name && name.length > 0) {
          expect(palette.name).toBe(name);
        } else {
          // Otherwise, it should have the default name
          expect(palette.name).toBe('Untitled Palette');
        }

        // The palette should have required metadata
        expect(palette.id).toBeDefined();
        expect(typeof palette.id).toBe('string');
        expect(palette.createdAt).toBeDefined();
        expect(typeof palette.createdAt).toBe('number');
        expect(palette.updatedAt).toBeDefined();
        expect(typeof palette.updatedAt).toBe('number');
        expect(palette.createdAt).toBe(palette.updatedAt);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 5: Adding colors increases palette size
   * Validates: Requirements 1.3, 2.2
   * 
   * For any palette and any valid color, adding the color to the palette should 
   * increase the palette's color count by one and include that color in the palette.
   */
  it('Property 5: Adding colors increases palette size', () => {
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
      .map(hex => `#${hex}`);

    // Generator for valid Color objects
    const colorArbitrary = fc.record({
      hex: hexArbitrary,
      rgb: rgbArbitrary,
      hsl: hslArbitrary
    });

    // Generator for initial palette size (0 to 20 colors)
    const initialSizeArbitrary = fc.integer({ min: 0, max: 20 });

    fc.assert(
      fc.property(initialSizeArbitrary, colorArbitrary, (initialSize, newColor) => {
        // Create a new palette
        const palette = paletteService.createPalette('Test Palette');
        
        // Add initial colors to establish a starting size
        const initialColors = [];
        for (let i = 0; i < initialSize; i++) {
          const color = {
            hex: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
            rgb: { r: i * 10 % 256, g: i * 20 % 256, b: i * 30 % 256 },
            hsl: { h: i * 15 % 361, s: 50, l: 50 }
          };
          paletteService.addColorToPalette(palette.id, color);
          initialColors.push(color);
        }

        // Get the palette to verify initial state
        const paletteBeforeAdd = paletteService.getPalette(palette.id);
        expect(paletteBeforeAdd).not.toBeNull();
        const initialColorCount = paletteBeforeAdd!.colors.length;
        expect(initialColorCount).toBe(initialSize);

        // Add the new color
        const updatedPalette = paletteService.addColorToPalette(palette.id, newColor);

        // Verify the palette size increased by one
        expect(updatedPalette.colors.length).toBe(initialColorCount + 1);

        // Verify the new color is included in the palette
        const addedColor = updatedPalette.colors[updatedPalette.colors.length - 1];
        expect(addedColor.hex).toBe(newColor.hex);
        expect(addedColor.rgb).toEqual(newColor.rgb);
        expect(addedColor.hsl).toEqual(newColor.hsl);

        // Verify all previous colors are still present
        for (let i = 0; i < initialSize; i++) {
          expect(updatedPalette.colors[i]).toEqual(initialColors[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 6: Removing colors decreases palette size
   * Validates: Requirements 2.3
   * 
   * For any palette with at least one color, removing a color at a valid index 
   * should decrease the palette's color count by one and exclude that specific color.
   */
  it('Property 6: Removing colors decreases palette size', () => {
    // Generator for initial palette size (1 to 20 colors, must have at least 1)
    const initialSizeArbitrary = fc.integer({ min: 1, max: 20 });

    fc.assert(
      fc.property(initialSizeArbitrary, (initialSize) => {
        // Create a new palette
        const palette = paletteService.createPalette('Test Palette');
        
        // Add colors to establish a starting size
        const initialColors = [];
        for (let i = 0; i < initialSize; i++) {
          const color = {
            hex: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
            rgb: { r: i * 10 % 256, g: i * 20 % 256, b: i * 30 % 256 },
            hsl: { h: i * 15 % 361, s: 50, l: 50 }
          };
          paletteService.addColorToPalette(palette.id, color);
          initialColors.push(color);
        }

        // Get the palette to verify initial state
        const paletteBeforeRemove = paletteService.getPalette(palette.id);
        expect(paletteBeforeRemove).not.toBeNull();
        const initialColorCount = paletteBeforeRemove!.colors.length;
        expect(initialColorCount).toBe(initialSize);

        // Choose a random valid index to remove
        const indexToRemove = Math.floor(Math.random() * initialSize);
        const colorToRemove = paletteBeforeRemove!.colors[indexToRemove];

        // Remove the color at the chosen index
        const updatedPalette = paletteService.removeColorFromPalette(palette.id, indexToRemove);

        // Verify the palette size decreased by one
        expect(updatedPalette.colors.length).toBe(initialColorCount - 1);

        // Verify the removed color is no longer in the palette
        const removedColorStillExists = updatedPalette.colors.some(color => 
          color.hex === colorToRemove.hex &&
          color.rgb.r === colorToRemove.rgb.r &&
          color.rgb.g === colorToRemove.rgb.g &&
          color.rgb.b === colorToRemove.rgb.b
        );
        expect(removedColorStillExists).toBe(false);

        // Verify the remaining colors are in the correct order
        // Colors before the removed index should remain unchanged
        for (let i = 0; i < indexToRemove; i++) {
          expect(updatedPalette.colors[i]).toEqual(initialColors[i]);
        }
        // Colors after the removed index should shift down by one
        for (let i = indexToRemove; i < updatedPalette.colors.length; i++) {
          expect(updatedPalette.colors[i]).toEqual(initialColors[i + 1]);
        }
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 7: Renaming updates palette name
   * Validates: Requirements 2.4
   * 
   * For any palette and any valid name string, renaming the palette should 
   * update its name property to the new value.
   */
  it('Property 7: Renaming updates palette name', () => {
    // Generator for initial palette names
    const initialNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });
    
    // Generator for new palette names (non-empty strings)
    const newNameArbitrary = fc.string({ minLength: 1, maxLength: 100 });

    fc.assert(
      fc.property(initialNameArbitrary, newNameArbitrary, (initialName, newName) => {
        // Create a new palette with the initial name
        const palette = paletteService.createPalette(initialName);
        
        // Verify initial state
        expect(palette.name).toBe(initialName);
        const originalId = palette.id;
        const originalCreatedAt = palette.createdAt;
        const originalUpdatedAt = palette.updatedAt;

        // Rename the palette
        const updatedPalette = paletteService.updatePalette(palette.id, { name: newName });

        // Verify the name was updated
        expect(updatedPalette.name).toBe(newName);

        // Verify the palette ID remains unchanged
        expect(updatedPalette.id).toBe(originalId);

        // Verify createdAt remains unchanged
        expect(updatedPalette.createdAt).toBe(originalCreatedAt);

        // Verify updatedAt was updated (should be greater than or equal to original)
        expect(updatedPalette.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt);

        // Verify the change persisted by retrieving the palette again
        const retrievedPalette = paletteService.getPalette(palette.id);
        expect(retrievedPalette).not.toBeNull();
        expect(retrievedPalette!.name).toBe(newName);

        // Verify colors array remains unchanged (should still be empty)
        expect(updatedPalette.colors).toEqual(palette.colors);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 8: Deleting removes palette completely
   * Validates: Requirements 2.5
   * 
   * For any collection of palettes and any valid palette ID, deleting that palette 
   * should result in a collection that does not contain that palette ID.
   */
  it('Property 8: Deleting removes palette completely', () => {
    // Generator for number of palettes to create (1 to 10)
    const numPalettesArbitrary = fc.integer({ min: 1, max: 10 });

    fc.assert(
      fc.property(numPalettesArbitrary, (numPalettes) => {
        // Clear any existing palettes from previous iterations
        const existingPalettes = paletteService.getAllPalettes();
        existingPalettes.forEach(p => paletteService.deletePalette(p.id));
        
        // Create multiple palettes
        const createdPalettes = [];
        for (let i = 0; i < numPalettes; i++) {
          const palette = paletteService.createPalette(`Palette ${i}`);
          createdPalettes.push(palette);
        }

        // Verify all palettes exist
        const allPalettesBeforeDelete = paletteService.getAllPalettes();
        expect(allPalettesBeforeDelete.length).toBe(numPalettes);

        // Choose a random palette to delete
        const indexToDelete = Math.floor(Math.random() * numPalettes);
        const paletteToDelete = createdPalettes[indexToDelete];

        // Verify the palette exists before deletion
        const paletteBeforeDelete = paletteService.getPalette(paletteToDelete.id);
        expect(paletteBeforeDelete).not.toBeNull();
        expect(paletteBeforeDelete!.id).toBe(paletteToDelete.id);

        // Delete the palette
        const deleteResult = paletteService.deletePalette(paletteToDelete.id);

        // Verify deletion was successful
        expect(deleteResult).toBe(true);

        // Verify the palette no longer exists
        const paletteAfterDelete = paletteService.getPalette(paletteToDelete.id);
        expect(paletteAfterDelete).toBeNull();

        // Verify the collection size decreased by one
        const allPalettesAfterDelete = paletteService.getAllPalettes();
        expect(allPalettesAfterDelete.length).toBe(numPalettes - 1);

        // Verify the deleted palette ID is not in the collection
        const deletedPaletteStillExists = allPalettesAfterDelete.some(p => p.id === paletteToDelete.id);
        expect(deletedPaletteStillExists).toBe(false);

        // Verify all other palettes still exist
        for (let i = 0; i < numPalettes; i++) {
          if (i !== indexToDelete) {
            const palette = paletteService.getPalette(createdPalettes[i].id);
            expect(palette).not.toBeNull();
            expect(palette!.id).toBe(createdPalettes[i].id);
            expect(palette!.name).toBe(createdPalettes[i].name);
          }
        }

        // Verify attempting to delete the same palette again returns false
        const secondDeleteResult = paletteService.deletePalette(paletteToDelete.id);
        expect(secondDeleteResult).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: color-palette-picker, Property 18: Reordering preserves all colors
   * Validates: Requirements 7.2
   * 
   * For any palette and any valid reorder operation (moving a color from index A to index B), 
   * the resulting palette should contain exactly the same colors in the new order, 
   * with the moved color at the target position.
   */
  it('Property 18: Reordering preserves all colors', () => {
    // Generator for initial palette size (2 to 20 colors, need at least 2 to reorder)
    const initialSizeArbitrary = fc.integer({ min: 2, max: 20 });

    fc.assert(
      fc.property(initialSizeArbitrary, (initialSize) => {
        // Create a new palette
        const palette = paletteService.createPalette('Test Palette');
        
        // Add colors to establish a starting size
        const initialColors = [];
        for (let i = 0; i < initialSize; i++) {
          const color = {
            hex: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
            rgb: { r: i * 10 % 256, g: i * 20 % 256, b: i * 30 % 256 },
            hsl: { h: i * 15 % 361, s: 50, l: 50 }
          };
          paletteService.addColorToPalette(palette.id, color);
          initialColors.push(color);
        }

        // Get the palette to verify initial state
        const paletteBeforeReorder = paletteService.getPalette(palette.id);
        expect(paletteBeforeReorder).not.toBeNull();
        const initialColorCount = paletteBeforeReorder!.colors.length;
        expect(initialColorCount).toBe(initialSize);

        // Choose random valid indices for reordering
        const fromIndex = Math.floor(Math.random() * initialSize);
        const toIndex = Math.floor(Math.random() * initialSize);

        // Store the color that will be moved
        const colorToMove = paletteBeforeReorder!.colors[fromIndex];

        // Reorder the colors
        const updatedPalette = paletteService.reorderColors(palette.id, fromIndex, toIndex);

        // Verify the palette size remains unchanged
        expect(updatedPalette.colors.length).toBe(initialColorCount);

        // Verify the moved color is at the target position
        expect(updatedPalette.colors[toIndex]).toEqual(colorToMove);

        // Verify all colors are still present (no colors lost or duplicated)
        for (const originalColor of initialColors) {
          const colorExists = updatedPalette.colors.some(color =>
            color.hex === originalColor.hex &&
            color.rgb.r === originalColor.rgb.r &&
            color.rgb.g === originalColor.rgb.g &&
            color.rgb.b === originalColor.rgb.b &&
            color.hsl.h === originalColor.hsl.h &&
            color.hsl.s === originalColor.hsl.s &&
            color.hsl.l === originalColor.hsl.l
          );
          expect(colorExists).toBe(true);
        }

        // Verify no duplicate colors were introduced
        const uniqueColors = new Set(updatedPalette.colors.map(c => c.hex));
        expect(uniqueColors.size).toBe(initialSize);

        // Verify the order is correct based on the reorder operation
        if (fromIndex !== toIndex) {
          // Build expected order
          const expectedOrder = [...initialColors];
          const [movedColor] = expectedOrder.splice(fromIndex, 1);
          expectedOrder.splice(toIndex, 0, movedColor);

          // Verify the actual order matches expected
          for (let i = 0; i < expectedOrder.length; i++) {
            expect(updatedPalette.colors[i]).toEqual(expectedOrder[i]);
          }
        } else {
          // If fromIndex === toIndex, order should be unchanged
          for (let i = 0; i < initialColors.length; i++) {
            expect(updatedPalette.colors[i]).toEqual(initialColors[i]);
          }
        }
      }),
      { numRuns: 100 }
    );
  });
});
