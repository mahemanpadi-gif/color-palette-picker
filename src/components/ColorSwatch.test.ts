import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ColorSwatch } from './ColorSwatch';
import { Color } from '../types';

describe('ColorSwatch', () => {
  let container: HTMLElement;
  let testColor: Color;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    
    testColor = {
      hex: '#FF5733',
      rgb: { r: 255, g: 87, b: 51 },
      hsl: { h: 11, s: 100, l: 60 }
    };
  });

  it('should display color value in hex format', () => {
    new ColorSwatch(container, testColor);
    
    const colorValue = container.querySelector('.color-value');
    expect(colorValue?.textContent).toBe('#FF5733');
  });

  it('should apply background color to swatch', () => {
    new ColorSwatch(container, testColor);
    
    const swatch = container.querySelector('.color-swatch') as HTMLElement;
    expect(swatch.style.backgroundColor).toBe('rgb(255, 87, 51)');
  });

  it('should display tooltip with all color formats on hover', () => {
    new ColorSwatch(container, testColor);
    
    const tooltip = container.querySelector('.color-tooltip');
    expect(tooltip?.textContent).toContain('#FF5733');
    expect(tooltip?.textContent).toContain('rgb(255, 87, 51)');
    expect(tooltip?.textContent).toContain('hsl(11, 100%, 60%)');
  });

  it('should apply contrast-based text color', () => {
    // Light color should have black text
    const lightColor: Color = {
      hex: '#FFFFFF',
      rgb: { r: 255, g: 255, b: 255 },
      hsl: { h: 0, s: 0, l: 100 }
    };
    
    new ColorSwatch(container, lightColor);
    const swatch = container.querySelector('.color-swatch') as HTMLElement;
    expect(swatch.style.color).toBe('black');
  });

  it('should show copy button', () => {
    new ColorSwatch(container, testColor);
    
    const copyButton = container.querySelector('.copy-button');
    expect(copyButton).toBeTruthy();
  });

  it('should show delete button when onDelete callback provided', () => {
    const onDelete = vi.fn();
    new ColorSwatch(container, testColor, 'hex', onDelete);
    
    const deleteButton = container.querySelector('.delete-button');
    expect(deleteButton).toBeTruthy();
  });

  it('should not show delete button when no onDelete callback', () => {
    new ColorSwatch(container, testColor);
    
    const deleteButton = container.querySelector('.delete-button');
    expect(deleteButton).toBeFalsy();
  });

  it('should call onDelete when delete button clicked', () => {
    const onDelete = vi.fn();
    new ColorSwatch(container, testColor, 'hex', onDelete);
    
    const deleteButton = container.querySelector('.delete-button') as HTMLButtonElement;
    deleteButton.click();
    
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  // Copy functionality tests (Requirements: 4.1)
  it('should copy hex format to clipboard when copy button clicked', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock
      }
    });

    new ColorSwatch(container, testColor, 'hex');
    
    const copyButton = container.querySelector('.copy-button') as HTMLButtonElement;
    copyButton.click();
    
    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    expect(writeTextMock).toHaveBeenCalledWith('#FF5733');
  });

  it('should copy rgb format to clipboard when format is rgb', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock
      }
    });

    const swatch = new ColorSwatch(container, testColor, 'rgb');
    
    const copyButton = container.querySelector('.copy-button') as HTMLButtonElement;
    copyButton.click();
    
    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    expect(writeTextMock).toHaveBeenCalledWith('rgb(255, 87, 51)');
  });

  it('should copy hsl format to clipboard when format is hsl', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock
      }
    });

    new ColorSwatch(container, testColor, 'hsl');
    
    const copyButton = container.querySelector('.copy-button') as HTMLButtonElement;
    copyButton.click();
    
    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    expect(writeTextMock).toHaveBeenCalledWith('hsl(11, 100%, 60%)');
  });

  it('should show copy confirmation message after copying', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock
      }
    });

    new ColorSwatch(container, testColor, 'hex');
    
    const copyButton = container.querySelector('.copy-button') as HTMLButtonElement;
    copyButton.click();
    
    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    const confirmation = container.querySelector('.copy-confirmation') as HTMLElement;
    expect(confirmation.classList.contains('show')).toBe(true);
  });

  it('should use fallback copy method when clipboard API unavailable', () => {
    // Remove clipboard API
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      writable: true,
      configurable: true
    });

    // Mock execCommand since it doesn't exist in jsdom
    (document as any).execCommand = vi.fn().mockReturnValue(true);
    const execCommandMock = vi.spyOn(document as any, 'execCommand');

    new ColorSwatch(container, testColor, 'hex');
    
    const copyButton = container.querySelector('.copy-button') as HTMLButtonElement;
    copyButton.click();
    
    expect(execCommandMock).toHaveBeenCalledWith('copy');
    
    // Restore
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      writable: true,
      configurable: true
    });
    delete (document as any).execCommand;
  });

  // Contrast calculation tests (Requirements: 3.3)
  it('should apply white text color for dark backgrounds', () => {
    const darkColor: Color = {
      hex: '#000000',
      rgb: { r: 0, g: 0, b: 0 },
      hsl: { h: 0, s: 0, l: 0 }
    };
    
    new ColorSwatch(container, darkColor);
    const swatch = container.querySelector('.color-swatch') as HTMLElement;
    expect(swatch.style.color).toBe('white');
  });

  it('should apply black text color for light backgrounds', () => {
    const lightColor: Color = {
      hex: '#FFFFFF',
      rgb: { r: 255, g: 255, b: 255 },
      hsl: { h: 0, s: 0, l: 100 }
    };
    
    new ColorSwatch(container, lightColor);
    const swatch = container.querySelector('.color-swatch') as HTMLElement;
    expect(swatch.style.color).toBe('black');
  });

  it('should apply appropriate text color for medium brightness colors', () => {
    const mediumColor: Color = {
      hex: '#808080',
      rgb: { r: 128, g: 128, b: 128 },
      hsl: { h: 0, s: 0, l: 50 }
    };
    
    new ColorSwatch(container, mediumColor);
    const swatch = container.querySelector('.color-swatch') as HTMLElement;
    // Medium gray (#808080) should have black text for better contrast (per WCAG calculations)
    expect(swatch.style.color).toBe('black');
  });
});
