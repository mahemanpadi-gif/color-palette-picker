import { describe, it, expect, beforeEach } from 'vitest';
import { App } from './App';

/**
 * Tests for the App class
 * Verifies application initialization and coordination
 */
describe('App', () => {
  beforeEach(() => {
    // Set up DOM structure required by the App
    document.body.innerHTML = `
      <div id="app">
        <div id="color-picker"></div>
        <div id="palette-manager"></div>
        <div id="export-dialog"></div>
      </div>
    `;
    
    // Clear localStorage before each test
    localStorage.clear();
  });

  it('should initialize without errors', () => {
    expect(() => new App()).not.toThrow();
  });

  it('should create default palette if none exist', () => {
    const app = new App();
    const state = app.getState();
    
    expect(state.palettes).toHaveLength(1);
    expect(state.palettes[0].name).toBe('My Palette');
    expect(state.palettes[0].colors).toHaveLength(0);
  });

  it('should set first palette as active', () => {
    const app = new App();
    const state = app.getState();
    
    expect(state.activePaletteId).toBe(state.palettes[0].id);
  });

  it('should initialize with hex as default copy format', () => {
    const app = new App();
    const state = app.getState();
    
    expect(state.copyFormat).toBe('hex');
  });

  it('should load existing palettes from storage', () => {
    // Pre-populate localStorage with a palette
    const existingPalette = {
      id: 'test-palette-1',
      name: 'Test Palette',
      colors: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    localStorage.setItem('color-palette-picker-palettes', JSON.stringify([existingPalette]));
    
    const app = new App();
    const state = app.getState();
    
    expect(state.palettes).toHaveLength(1);
    expect(state.palettes[0].name).toBe('Test Palette');
  });

  it('should handle corrupted storage data gracefully', () => {
    // Set corrupted data in localStorage
    localStorage.setItem('color-palette-picker-palettes', 'invalid json {{{');
    
    // Should not throw and should create default palette
    const app = new App();
    const state = app.getState();
    
    expect(state.palettes).toHaveLength(1);
    expect(state.palettes[0].name).toBe('My Palette');
  });

  it('should throw error if required DOM elements are missing', () => {
    document.body.innerHTML = '<div id="app"></div>';
    
    expect(() => new App()).toThrow('Required DOM elements not found');
  });
});
