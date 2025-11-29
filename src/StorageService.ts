import { Palette } from './types';

/**
 * StorageService manages data persistence using browser local storage.
 * Handles serialization, deserialization, and error recovery for palette data.
 */
export class StorageService {
  private readonly STORAGE_KEY = 'color-palette-picker-palettes';

  /**
   * Saves palettes to local storage.
   * Serializes the palette array to JSON and stores it.
   * 
   * @param palettes - Array of palettes to save
   * @throws Error if local storage is unavailable or quota is exceeded
   * 
   * Requirements: 6.1 - Save palette data immediately
   */
  savePalettes(palettes: Palette[]): void {
    try {
      const serialized = JSON.stringify(palettes);
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } catch (error) {
      if (error instanceof Error) {
        // Handle quota exceeded error
        if (error.name === 'QuotaExceededError') {
          throw new Error('Local storage quota exceeded. Please free up space or delete some palettes.');
        }
        // Handle other storage errors
        throw new Error(`Failed to save palettes: ${error.message}`);
      }
      throw new Error('Failed to save palettes: Unknown error');
    }
  }

  /**
   * Loads palettes from local storage.
   * Deserializes JSON data and validates the structure.
   * 
   * @returns Array of palettes, or empty array if no data exists or data is corrupted
   * 
   * Requirements: 6.2 - Load saved palettes on application open
   * Requirements: 6.3 - Handle corrupted data gracefully
   */
  loadPalettes(): Palette[] {
    try {
      const serialized = localStorage.getItem(this.STORAGE_KEY);
      
      // No data exists yet
      if (serialized === null) {
        return [];
      }

      // Parse the JSON data
      const parsed = JSON.parse(serialized);

      // Validate that parsed data is an array
      if (!Array.isArray(parsed)) {
        console.error('Corrupted storage data: Expected array, got', typeof parsed);
        return [];
      }

      // Validate each palette has required properties
      const isValid = parsed.every(palette => 
        palette &&
        typeof palette === 'object' &&
        typeof palette.id === 'string' &&
        typeof palette.name === 'string' &&
        Array.isArray(palette.colors) &&
        typeof palette.createdAt === 'number' &&
        typeof palette.updatedAt === 'number'
      );

      if (!isValid) {
        console.error('Corrupted storage data: Invalid palette structure');
        return [];
      }

      return parsed as Palette[];
    } catch (error) {
      // Handle JSON parse errors or other exceptions
      if (error instanceof SyntaxError) {
        console.error('Corrupted storage data: Invalid JSON', error);
      } else if (error instanceof Error) {
        console.error('Failed to load palettes:', error.message);
      } else {
        console.error('Failed to load palettes: Unknown error');
      }
      
      // Return empty array on any error (graceful degradation)
      return [];
    }
  }

  /**
   * Clears all palette data from local storage.
   * 
   * Requirements: 6.4 - Remove all palette data when user clears application data
   */
  clearAllData(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to clear data: ${error.message}`);
      }
      throw new Error('Failed to clear data: Unknown error');
    }
  }

  /**
   * Checks if local storage is available in the current environment.
   * 
   * @returns true if local storage is available, false otherwise
   */
  isStorageAvailable(): boolean {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }
}
