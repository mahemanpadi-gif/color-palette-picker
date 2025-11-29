import { Palette, Color } from './types';
import { StorageService } from './StorageService';

/**
 * PaletteService manages palette operations including CRUD operations and color management.
 * Integrates with StorageService for data persistence.
 */
export class PaletteService {
  private palettes: Palette[] = [];
  private storageService: StorageService;

  constructor(storageService: StorageService) {
    this.storageService = storageService;
    this.loadPalettes();
  }

  /**
   * Loads palettes from storage into memory.
   * Called during initialization.
   */
  private loadPalettes(): void {
    this.palettes = this.storageService.loadPalettes();
  }

  /**
   * Persists current palettes to storage.
   */
  private persist(): void {
    this.storageService.savePalettes(this.palettes);
  }

  /**
   * Generates a unique ID for a new palette.
   * Uses timestamp and random number for uniqueness.
   * 
   * @returns A unique string ID
   */
  private generateId(): string {
    return `palette-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Creates a new palette with an optional name.
   * The palette starts empty with no colors.
   * 
   * @param name - Optional name for the palette (defaults to "Untitled Palette")
   * @returns The newly created palette
   * 
   * Requirements: 2.1 - Initialize empty palette with default name
   */
  createPalette(name?: string): Palette {
    const now = Date.now();
    const palette: Palette = {
      id: this.generateId(),
      name: name || 'Untitled Palette',
      colors: [],
      createdAt: now,
      updatedAt: now
    };

    this.palettes.push(palette);
    this.persist();

    return palette;
  }

  /**
   * Retrieves a palette by its ID.
   * 
   * @param id - The unique identifier of the palette
   * @returns The palette if found, null otherwise
   */
  getPalette(id: string): Palette | null {
    const palette = this.palettes.find(p => p.id === id);
    return palette || null;
  }

  /**
   * Retrieves all palettes.
   * 
   * @returns Array of all palettes
   */
  getAllPalettes(): Palette[] {
    return [...this.palettes];
  }

  /**
   * Updates a palette with partial data.
   * 
   * @param id - The unique identifier of the palette to update
   * @param updates - Partial palette data to merge
   * @returns The updated palette
   * @throws Error if palette is not found
   * 
   * Requirements: 2.4 - Update palette name and persist change
   */
  updatePalette(id: string, updates: Partial<Palette>): Palette {
    const index = this.palettes.findIndex(p => p.id === id);
    
    if (index === -1) {
      throw new Error(`Palette with id ${id} not found`);
    }

    // Merge updates, but preserve id, createdAt, and update updatedAt
    const updatedPalette: Palette = {
      ...this.palettes[index],
      ...updates,
      id: this.palettes[index].id, // Preserve original id
      createdAt: this.palettes[index].createdAt, // Preserve creation time
      updatedAt: Date.now() // Update modification time
    };

    this.palettes[index] = updatedPalette;
    this.persist();

    return updatedPalette;
  }

  /**
   * Deletes a palette by its ID.
   * 
   * @param id - The unique identifier of the palette to delete
   * @returns true if palette was deleted, false if not found
   * 
   * Requirements: 2.5 - Remove palette and all associated colors
   */
  deletePalette(id: string): boolean {
    const index = this.palettes.findIndex(p => p.id === id);
    
    if (index === -1) {
      return false;
    }

    this.palettes.splice(index, 1);
    this.persist();

    return true;
  }

  /**
   * Adds a color to a palette.
   * 
   * @param paletteId - The unique identifier of the palette
   * @param color - The color to add
   * @returns The updated palette
   * @throws Error if palette is not found
   * 
   * Requirements: 2.2 - Append color to palette and display it
   */
  addColorToPalette(paletteId: string, color: Color): Palette {
    const index = this.palettes.findIndex(p => p.id === paletteId);
    
    if (index === -1) {
      throw new Error(`Palette with id ${paletteId} not found`);
    }

    const palette = this.palettes[index];
    palette.colors.push(color);
    palette.updatedAt = Date.now();

    this.persist();

    return palette;
  }

  /**
   * Removes a color from a palette at the specified index.
   * 
   * @param paletteId - The unique identifier of the palette
   * @param colorIndex - The index of the color to remove
   * @returns The updated palette
   * @throws Error if palette is not found or index is invalid
   * 
   * Requirements: 2.3 - Delete color and update display
   */
  removeColorFromPalette(paletteId: string, colorIndex: number): Palette {
    const index = this.palettes.findIndex(p => p.id === paletteId);
    
    if (index === -1) {
      throw new Error(`Palette with id ${paletteId} not found`);
    }

    const palette = this.palettes[index];

    if (colorIndex < 0 || colorIndex >= palette.colors.length) {
      throw new Error(`Invalid color index ${colorIndex}`);
    }

    palette.colors.splice(colorIndex, 1);
    palette.updatedAt = Date.now();

    this.persist();

    return palette;
  }

  /**
   * Reorders colors within a palette by moving a color from one index to another.
   * 
   * @param paletteId - The unique identifier of the palette
   * @param fromIndex - The current index of the color to move
   * @param toIndex - The target index for the color
   * @returns The updated palette
   * @throws Error if palette is not found or indices are invalid
   * 
   * Requirements: 7.2 - Reorder palette and persist change
   */
  reorderColors(paletteId: string, fromIndex: number, toIndex: number): Palette {
    const index = this.palettes.findIndex(p => p.id === paletteId);
    
    if (index === -1) {
      throw new Error(`Palette with id ${paletteId} not found`);
    }

    const palette = this.palettes[index];

    if (fromIndex < 0 || fromIndex >= palette.colors.length) {
      throw new Error(`Invalid fromIndex ${fromIndex}`);
    }

    if (toIndex < 0 || toIndex >= palette.colors.length) {
      throw new Error(`Invalid toIndex ${toIndex}`);
    }

    // Remove the color from the original position
    const [color] = palette.colors.splice(fromIndex, 1);
    
    // Insert it at the new position
    palette.colors.splice(toIndex, 0, color);
    
    palette.updatedAt = Date.now();

    this.persist();

    return palette;
  }
}
