import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PaletteManager } from './PaletteManager';
import { PaletteService } from '../PaletteService';
import { StorageService } from '../StorageService';
import { Color } from '../types';

describe('PaletteManager Component', () => {
  let container: HTMLElement;
  let storageService: StorageService;
  let paletteService: PaletteService;
  let paletteManager: PaletteManager;

  beforeEach(() => {
    // Create a container element
    container = document.createElement('div');
    document.body.appendChild(container);

    // Initialize services
    storageService = new StorageService();
    paletteService = new PaletteService(storageService);

    // Create PaletteManager instance
    paletteManager = new PaletteManager(container, paletteService);
  });

  afterEach(() => {
    // Clean up DOM
    document.body.removeChild(container);
    // Clear localStorage
    localStorage.clear();
  });

  it('should render the palette manager component', () => {
    expect(container.querySelector('.palette-manager')).toBeTruthy();
    expect(container.querySelector('#new-palette-button')).toBeTruthy();
    expect(container.querySelector('#palette-tabs')).toBeTruthy();
    expect(container.querySelector('#palette-content')).toBeTruthy();
  });

  // Test palette creation and initialization (Requirement 2.1)
  describe('Palette creation and initialization', () => {
    it('should create a default palette on initialization when no palettes exist', () => {
      const palettes = paletteService.getAllPalettes();
      expect(palettes.length).toBe(1);
      expect(palettes[0].name).toBe('My Palette');
      expect(palettes[0].colors.length).toBe(0);
    });

    it('should create a new palette when new palette button is clicked', () => {
      const initialCount = paletteService.getAllPalettes().length;
      
      const newPaletteButton = container.querySelector('#new-palette-button') as HTMLButtonElement;
      newPaletteButton.click();
      
      const palettes = paletteService.getAllPalettes();
      expect(palettes.length).toBe(initialCount + 1);
    });

    it('should set newly created palette as active', () => {
      const newPaletteButton = container.querySelector('#new-palette-button') as HTMLButtonElement;
      newPaletteButton.click();
      
      const palettes = paletteService.getAllPalettes();
      const lastPalette = palettes[palettes.length - 1];
      
      expect(paletteManager.getActivePaletteId()).toBe(lastPalette.id);
    });

    it('should render new palette tab after creation', () => {
      const initialTabCount = container.querySelectorAll('.palette-tab').length;
      
      const newPaletteButton = container.querySelector('#new-palette-button') as HTMLButtonElement;
      newPaletteButton.click();
      
      const tabs = container.querySelectorAll('.palette-tab');
      expect(tabs.length).toBe(initialTabCount + 1);
    });

    it('should initialize new palette with default name "Untitled Palette"', () => {
      const newPaletteButton = container.querySelector('#new-palette-button') as HTMLButtonElement;
      newPaletteButton.click();
      
      const palettes = paletteService.getAllPalettes();
      const lastPalette = palettes[palettes.length - 1];
      
      expect(lastPalette.name).toBe('Untitled Palette');
    });

    it('should initialize new palette with empty colors array', () => {
      const newPaletteButton = container.querySelector('#new-palette-button') as HTMLButtonElement;
      newPaletteButton.click();
      
      const palettes = paletteService.getAllPalettes();
      const lastPalette = palettes[palettes.length - 1];
      
      expect(lastPalette.colors).toEqual([]);
    });
  });

  // Test palette switching (Requirement 2.1)
  describe('Palette switching', () => {
    it('should switch active palette when clicking on a palette tab', () => {
      // Create multiple palettes
      const palette1 = paletteService.createPalette('Palette 1');
      const palette2 = paletteService.createPalette('Palette 2');
      
      // Re-create PaletteManager to render new palettes
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Get the palette tabs
      const tabs = container.querySelectorAll('.palette-name');
      const firstTab = tabs[0] as HTMLElement;
      const firstPaletteId = firstTab.getAttribute('data-palette-id');
      
      // Click on the first palette tab
      firstTab.click();
      
      // Should switch to the clicked palette
      expect(paletteManager.getActivePaletteId()).toBe(firstPaletteId);
    });

    it('should update active class on palette tabs when switching', () => {
      // Create multiple palettes
      paletteService.createPalette('Palette 1');
      paletteService.createPalette('Palette 2');
      
      // Re-create PaletteManager to render new palettes
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Click on the second palette tab
      const tabs = container.querySelectorAll('.palette-name');
      const secondTab = tabs[1] as HTMLElement;
      secondTab.click();
      
      // Check that the second tab's parent has active class
      const tabElements = container.querySelectorAll('.palette-tab');
      expect(tabElements[1].classList.contains('active')).toBe(true);
    });

    it('should render different palette content when switching', () => {
      // Create two palettes with different colors
      const palette1 = paletteService.createPalette('Palette 1');
      const palette2 = paletteService.createPalette('Palette 2');
      
      const color1: Color = {
        hex: '#FF0000',
        rgb: { r: 255, g: 0, b: 0 },
        hsl: { h: 0, s: 100, l: 50 }
      };
      
      const color2: Color = {
        hex: '#00FF00',
        rgb: { r: 0, g: 255, b: 0 },
        hsl: { h: 120, s: 100, l: 50 }
      };
      
      paletteService.addColorToPalette(palette1.id, color1);
      paletteService.addColorToPalette(palette2.id, color2);
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Switch to palette1 and verify
      let tabs = container.querySelectorAll('.palette-name');
      let palette1Tab: HTMLElement | null = null;
      let palette2Tab: HTMLElement | null = null;
      
      tabs.forEach(tab => {
        const paletteId = (tab as HTMLElement).getAttribute('data-palette-id');
        if (paletteId === palette1.id) palette1Tab = tab as HTMLElement;
        if (paletteId === palette2.id) palette2Tab = tab as HTMLElement;
      });
      
      palette1Tab!.click();
      
      // Should show red color
      let colorValues = container.querySelectorAll('.color-value');
      expect(colorValues.length).toBeGreaterThan(0);
      expect(colorValues[0].textContent).toBe('#FF0000');
      
      // Re-query tabs after first click (they may have been re-rendered)
      tabs = container.querySelectorAll('.palette-name');
      palette2Tab = null;
      tabs.forEach(tab => {
        const paletteId = (tab as HTMLElement).getAttribute('data-palette-id');
        if (paletteId === palette2.id) palette2Tab = tab as HTMLElement;
      });
      
      // Switch to palette2
      palette2Tab!.click();
      
      // Should show green color
      colorValues = container.querySelectorAll('.color-value');
      expect(colorValues.length).toBeGreaterThan(0);
      expect(colorValues[0].textContent).toBe('#00FF00');
    });

    it('should dispatch activePaletteChanged event when switching palettes', () => {
      // Create multiple palettes
      const palette1 = paletteService.createPalette('Palette 1');
      paletteService.createPalette('Palette 2');
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Listen for event
      let eventFired = false;
      let eventDetail: any = null;
      container.addEventListener('activePaletteChanged', ((e: CustomEvent) => {
        eventFired = true;
        eventDetail = e.detail;
      }) as EventListener);
      
      // Click on first palette tab
      const tabs = container.querySelectorAll('.palette-name');
      const firstTab = tabs[0] as HTMLElement;
      const expectedPaletteId = firstTab.getAttribute('data-palette-id');
      firstTab.click();
      
      expect(eventFired).toBe(true);
      expect(eventDetail.paletteId).toBe(expectedPaletteId);
    });
  });

  // Test palette renaming (Requirement 2.4)
  describe('Palette renaming', () => {
    it('should show rename prompt when rename button is clicked', () => {
      const promptSpy = vi.spyOn(window, 'prompt').mockReturnValue('New Name');
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      expect(promptSpy).toHaveBeenCalled();
      promptSpy.mockRestore();
    });

    it('should update palette name when valid name is entered', () => {
      const palette = paletteService.getAllPalettes()[0];
      const promptSpy = vi.spyOn(window, 'prompt').mockReturnValue('New Palette Name');
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette?.name).toBe('New Palette Name');
      
      promptSpy.mockRestore();
    });

    it('should update palette tab display after renaming', () => {
      vi.spyOn(window, 'prompt').mockReturnValue('Renamed Palette');
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      const paletteNameElement = container.querySelector('.palette-name') as HTMLElement;
      expect(paletteNameElement.textContent).toBe('Renamed Palette');
      
      vi.restoreAllMocks();
    });

    it('should not update palette name when prompt is cancelled', () => {
      const palette = paletteService.getAllPalettes()[0];
      const originalName = palette.name;
      
      vi.spyOn(window, 'prompt').mockReturnValue(null);
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette?.name).toBe(originalName);
      
      vi.restoreAllMocks();
    });

    it('should not update palette name when empty string is entered', () => {
      const palette = paletteService.getAllPalettes()[0];
      const originalName = palette.name;
      
      vi.spyOn(window, 'prompt').mockReturnValue('   ');
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette?.name).toBe(originalName);
      
      vi.restoreAllMocks();
    });

    it('should trim whitespace from palette name', () => {
      const palette = paletteService.getAllPalettes()[0];
      vi.spyOn(window, 'prompt').mockReturnValue('  Trimmed Name  ');
      
      const renameButton = container.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.click();
      
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette?.name).toBe('Trimmed Name');
      
      vi.restoreAllMocks();
    });
  });

  // Test palette deletion (Requirement 2.5)
  describe('Palette deletion', () => {
    it('should show confirmation dialog when delete button is clicked', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
      
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      expect(confirmSpy).toHaveBeenCalled();
      confirmSpy.mockRestore();
    });

    it('should delete palette when deletion is confirmed', () => {
      const palette = paletteService.getAllPalettes()[0];
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      const deletedPalette = paletteService.getPalette(palette.id);
      expect(deletedPalette).toBeNull();
      
      vi.restoreAllMocks();
    });

    it('should not delete palette when deletion is cancelled', () => {
      const palette = paletteService.getAllPalettes()[0];
      vi.spyOn(window, 'confirm').mockReturnValue(false);
      
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      const stillExistingPalette = paletteService.getPalette(palette.id);
      expect(stillExistingPalette).toBeTruthy();
      
      vi.restoreAllMocks();
    });

    it('should remove palette tab from display after deletion', () => {
      // Create a second palette so we have multiple tabs
      paletteService.createPalette('Second Palette');
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      const initialTabCount = container.querySelectorAll('.palette-tab').length;
      
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      const finalTabCount = container.querySelectorAll('.palette-tab').length;
      expect(finalTabCount).toBe(initialTabCount - 1);
      
      vi.restoreAllMocks();
    });

    it('should switch to another palette when active palette is deleted', () => {
      // Create multiple palettes
      paletteService.createPalette('Palette 1');
      paletteService.createPalette('Palette 2');
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Make sure first palette is active
      const tabs = container.querySelectorAll('.palette-name');
      const firstTab = tabs[0] as HTMLElement;
      const firstPaletteId = firstTab.getAttribute('data-palette-id');
      firstTab.click();
      
      expect(paletteManager.getActivePaletteId()).toBe(firstPaletteId);
      
      // Delete the active palette
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      // Active palette should now be different
      expect(paletteManager.getActivePaletteId()).not.toBe(firstPaletteId);
      expect(paletteManager.getActivePaletteId()).toBeTruthy();
      
      vi.restoreAllMocks();
    });

    it('should set active palette to null when last palette is deleted', () => {
      // Only one palette exists by default
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      const deleteButton = container.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.click();
      
      expect(paletteManager.getActivePaletteId()).toBeNull();
      
      vi.restoreAllMocks();
    });
  });

  // Test grid layout for >5 colors (Requirement 3.4)
  describe('Grid layout for >5 colors', () => {
    it('should use list layout when palette has 5 or fewer colors', () => {
      const palette = paletteService.getAllPalettes()[0];
      
      // Add 5 colors
      for (let i = 0; i < 5; i++) {
        const color: Color = {
          hex: `#${i}${i}${i}${i}${i}${i}`,
          rgb: { r: i * 50, g: i * 50, b: i * 50 },
          hsl: { h: 0, s: 0, l: i * 20 }
        };
        paletteService.addColorToPalette(palette.id, color);
      }
      
      // Re-create PaletteManager to render colors
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      const colorContainer = container.querySelector('#color-container');
      expect(colorContainer?.classList.contains('color-list')).toBe(true);
      expect(colorContainer?.classList.contains('color-grid')).toBe(false);
    });

    it('should use grid layout when palette has more than 5 colors', () => {
      const palette = paletteService.getAllPalettes()[0];
      
      // Add 6 colors
      for (let i = 0; i < 6; i++) {
        const color: Color = {
          hex: `#${i.toString(16)}${i.toString(16)}${i.toString(16)}${i.toString(16)}${i.toString(16)}${i.toString(16)}`,
          rgb: { r: i * 40, g: i * 40, b: i * 40 },
          hsl: { h: 0, s: 0, l: i * 15 }
        };
        paletteService.addColorToPalette(palette.id, color);
      }
      
      // Re-create PaletteManager to render colors
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      const colorContainer = container.querySelector('#color-container');
      expect(colorContainer?.classList.contains('color-grid')).toBe(true);
      expect(colorContainer?.classList.contains('color-list')).toBe(false);
    });

    it('should switch from list to grid layout when 6th color is added', () => {
      const palette = paletteService.getAllPalettes()[0];
      
      // Add 5 colors first
      for (let i = 0; i < 5; i++) {
        const color: Color = {
          hex: `#${i}${i}${i}${i}${i}${i}`,
          rgb: { r: i * 50, g: i * 50, b: i * 50 },
          hsl: { h: 0, s: 0, l: i * 20 }
        };
        paletteService.addColorToPalette(palette.id, color);
      }
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Should be list layout
      let colorContainer = container.querySelector('#color-container');
      expect(colorContainer?.classList.contains('color-list')).toBe(true);
      
      // Add 6th color
      const color6: Color = {
        hex: '#AAAAAA',
        rgb: { r: 170, g: 170, b: 170 },
        hsl: { h: 0, s: 0, l: 67 }
      };
      paletteService.addColorToPalette(palette.id, color6);
      
      // Re-create PaletteManager to see updated layout
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      // Should now be grid layout
      colorContainer = container.querySelector('#color-container');
      expect(colorContainer?.classList.contains('color-grid')).toBe(true);
    });

    it('should display all colors in grid layout', () => {
      const palette = paletteService.getAllPalettes()[0];
      
      // Add 10 colors
      for (let i = 0; i < 10; i++) {
        const color: Color = {
          hex: `#${i.toString(16).repeat(6)}`,
          rgb: { r: i * 25, g: i * 25, b: i * 25 },
          hsl: { h: 0, s: 0, l: i * 10 }
        };
        paletteService.addColorToPalette(palette.id, color);
      }
      
      // Re-create PaletteManager
      container.innerHTML = '';
      paletteManager = new PaletteManager(container, paletteService);
      
      const swatchWrappers = container.querySelectorAll('.swatch-wrapper');
      expect(swatchWrappers.length).toBe(10);
    });

    it('should show empty state message when palette has no colors', () => {
      const emptyState = container.querySelector('.empty-state');
      expect(emptyState).toBeTruthy();
      expect(emptyState?.textContent).toContain('empty');
    });
  });
});
