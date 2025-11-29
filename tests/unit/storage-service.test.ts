import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StorageService } from '../../src/StorageService';
import { Palette } from '../../src/types';

describe('StorageService', () => {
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

  describe('savePalettes', () => {
    it('should save palettes to localStorage', () => {
      const palettes: Palette[] = [
        {
          id: '1',
          name: 'Test Palette',
          colors: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];

      storageService.savePalettes(palettes);

      const stored = localStorage.getItem(STORAGE_KEY);
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored!)).toEqual(palettes);
    });

    it('should save empty array', () => {
      storageService.savePalettes([]);

      const stored = localStorage.getItem(STORAGE_KEY);
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored!)).toEqual([]);
    });
  });

  describe('loadPalettes', () => {
    it('should load palettes from localStorage', () => {
      const palettes: Palette[] = [
        {
          id: '1',
          name: 'Test Palette',
          colors: [],
          createdAt: 1234567890,
          updatedAt: 1234567890,
        },
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));

      const loaded = storageService.loadPalettes();
      expect(loaded).toEqual(palettes);
    });

    it('should return empty array when no data exists', () => {
      const loaded = storageService.loadPalettes();
      expect(loaded).toEqual([]);
    });

    it('should return empty array for corrupted JSON', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid json {{{');

      const loaded = storageService.loadPalettes();
      expect(loaded).toEqual([]);
    });

    it('should return empty array for non-array data', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'an array' }));

      const loaded = storageService.loadPalettes();
      expect(loaded).toEqual([]);
    });

    it('should return empty array for invalid palette structure', () => {
      const invalidPalettes = [
        {
          id: '1',
          // missing name, colors, createdAt, updatedAt
        },
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidPalettes));

      const loaded = storageService.loadPalettes();
      expect(loaded).toEqual([]);
    });
  });

  describe('clearAllData', () => {
    it('should remove all palette data from localStorage', () => {
      const palettes: Palette[] = [
        {
          id: '1',
          name: 'Test Palette',
          colors: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));
      expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

      storageService.clearAllData();

      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('should not throw error when clearing empty storage', () => {
      expect(() => storageService.clearAllData()).not.toThrow();
    });
  });

  describe('isStorageAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(storageService.isStorageAvailable()).toBe(true);
    });
  });
});
