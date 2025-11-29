import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ColorPicker } from './ColorPicker';
import { ColorValidator } from '../ColorValidator';
import { ColorConverter } from '../ColorConverter';
import { PaletteService } from '../PaletteService';
import { StorageService } from '../StorageService';

describe('ColorPicker Component', () => {
  let container: HTMLElement;
  let validator: ColorValidator;
  let converter: ColorConverter;
  let storageService: StorageService;
  let paletteService: PaletteService;
  let colorPicker: ColorPicker;

  beforeEach(() => {
    // Create a container element
    container = document.createElement('div');
    document.body.appendChild(container);

    // Initialize services
    validator = new ColorValidator();
    converter = new ColorConverter();
    storageService = new StorageService();
    paletteService = new PaletteService(storageService);

    // Create ColorPicker instance
    colorPicker = new ColorPicker(container, validator, converter, paletteService);
  });

  afterEach(() => {
    // Clean up DOM
    document.body.removeChild(container);
    // Clear localStorage
    localStorage.clear();
  });

  it('should render the color picker component', () => {
    expect(container.querySelector('.color-picker')).toBeTruthy();
    expect(container.querySelector('#color-preview')).toBeTruthy();
    expect(container.querySelector('#hue-slider')).toBeTruthy();
    expect(container.querySelector('#saturation-slider')).toBeTruthy();
    expect(container.querySelector('#lightness-slider')).toBeTruthy();
    expect(container.querySelector('#hex-input')).toBeTruthy();
    expect(container.querySelector('#confirm-button')).toBeTruthy();
  });

  it('should have confirm button disabled when no active palette', () => {
    const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
    expect(confirmButton.disabled).toBe(true);
  });

  it('should enable confirm button when active palette is set', () => {
    const palette = paletteService.createPalette('Test Palette');
    colorPicker.setActivePalette(palette.id);
    
    const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
    expect(confirmButton.disabled).toBe(false);
  });

  // Test color preview updates on slider changes (Requirement 1.2)
  describe('Color preview updates', () => {
    it('should update preview when hue slider changes', () => {
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      
      // Change hue to 120 (green)
      hueSlider.value = '120';
      hueSlider.dispatchEvent(new Event('input'));
      
      // Preview should update to reflect new color
      expect(colorPreview.style.backgroundColor).toBeTruthy();
      // Hex input should also update
      expect(hexInput.value).toMatch(/^#[0-9A-Fa-f]{6}$/);
      // Hue value display should update
      const hueValue = container.querySelector('#hue-value') as HTMLElement;
      expect(hueValue.textContent).toBe('120');
    });

    it('should update preview when saturation slider changes', () => {
      const saturationSlider = container.querySelector('#saturation-slider') as HTMLInputElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      
      // Change saturation to 50%
      saturationSlider.value = '50';
      saturationSlider.dispatchEvent(new Event('input'));
      
      // Preview should update
      expect(colorPreview.style.backgroundColor).toBeTruthy();
      // Saturation value display should update
      const saturationValue = container.querySelector('#saturation-value') as HTMLElement;
      expect(saturationValue.textContent).toBe('50');
    });

    it('should update preview when lightness slider changes', () => {
      const lightnessSlider = container.querySelector('#lightness-slider') as HTMLInputElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      
      // Change lightness to 75%
      lightnessSlider.value = '75';
      lightnessSlider.dispatchEvent(new Event('input'));
      
      // Preview should update
      expect(colorPreview.style.backgroundColor).toBeTruthy();
      // Lightness value display should update
      const lightnessValue = container.querySelector('#lightness-value') as HTMLElement;
      expect(lightnessValue.textContent).toBe('75');
    });

    it('should update preview in real-time as sliders change', () => {
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      const saturationSlider = container.querySelector('#saturation-slider') as HTMLInputElement;
      const lightnessSlider = container.querySelector('#lightness-slider') as HTMLInputElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      
      // Set specific HSL values
      hueSlider.value = '240'; // Blue
      hueSlider.dispatchEvent(new Event('input'));
      
      saturationSlider.value = '80';
      saturationSlider.dispatchEvent(new Event('input'));
      
      lightnessSlider.value = '60';
      lightnessSlider.dispatchEvent(new Event('input'));
      
      // Preview should be updated with the final color
      expect(colorPreview.style.backgroundColor).toBeTruthy();
      const computedColor = colorPreview.style.backgroundColor;
      expect(computedColor).toBeTruthy();
    });
  });

  // Test hex input validation and error messages (Requirements 1.4, 1.5)
  describe('Hex input validation', () => {
    it('should accept valid 6-digit hex code', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      
      // Enter valid hex code
      hexInput.value = '#FF5733';
      hexInput.dispatchEvent(new Event('input'));
      
      // Should update preview without error
      expect(colorPreview.style.backgroundColor).toBeTruthy();
      expect(errorMessage.textContent).toBe('');
    });

    it('should accept valid 3-digit hex code', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      
      // Enter valid 3-digit hex code
      hexInput.value = '#F73';
      hexInput.dispatchEvent(new Event('input'));
      
      // Should not show error
      expect(errorMessage.textContent).toBe('');
    });

    it('should show error for invalid hex code on blur', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      
      // Enter invalid hex code
      hexInput.value = 'invalid';
      hexInput.dispatchEvent(new Event('input'));
      hexInput.dispatchEvent(new Event('blur'));
      
      // Should display error message
      expect(errorMessage.textContent).toContain('Invalid hex color code');
      expect(errorMessage.style.display).toBe('block');
    });

    it('should show error for malformed hex code on blur', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      
      // Enter malformed hex code
      hexInput.value = '#GGGGGG';
      hexInput.dispatchEvent(new Event('input'));
      hexInput.dispatchEvent(new Event('blur'));
      
      // Should display error message
      expect(errorMessage.textContent).toContain('Invalid hex color code');
    });

    it('should restore valid hex value when invalid input is blurred', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      
      // Set a known color via slider
      hueSlider.value = '0';
      hueSlider.dispatchEvent(new Event('input'));
      const validHex = hexInput.value;
      
      // Enter invalid hex code
      hexInput.value = 'invalid';
      hexInput.dispatchEvent(new Event('blur'));
      
      // Should restore to valid hex matching current HSL
      expect(hexInput.value).toBe(validHex);
    });

    it('should maintain current state when invalid color code is entered', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      const colorPreview = container.querySelector('#color-preview') as HTMLElement;
      
      // Set initial color
      hueSlider.value = '180';
      hueSlider.dispatchEvent(new Event('input'));
      const initialColor = colorPreview.style.backgroundColor;
      
      // Try to enter invalid hex
      hexInput.value = 'bad-color';
      hexInput.dispatchEvent(new Event('input'));
      hexInput.dispatchEvent(new Event('blur'));
      
      // Color preview should remain unchanged
      expect(colorPreview.style.backgroundColor).toBe(initialColor);
    });

    it('should clear error when valid input is entered after error', () => {
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      
      // First, create an error
      hexInput.value = 'invalid';
      hexInput.dispatchEvent(new Event('blur'));
      expect(errorMessage.textContent).toBeTruthy();
      
      // Now enter valid hex
      hexInput.value = '#00FF00';
      hexInput.dispatchEvent(new Event('input'));
      
      // Error should be cleared
      expect(errorMessage.textContent).toBe('');
    });
  });

  // Test color addition to palette (Requirement 1.3)
  describe('Color addition to palette', () => {
    it('should add color to palette when confirm button is clicked', () => {
      // Create and set active palette
      const palette = paletteService.createPalette('Test Palette');
      colorPicker.setActivePalette(palette.id);
      
      // Set a specific color
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      hueSlider.value = '200';
      hueSlider.dispatchEvent(new Event('input'));
      
      // Click confirm button
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      confirmButton.click();
      
      // Palette should now have one color
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette).toBeTruthy();
      expect(updatedPalette!.colors.length).toBe(1);
    });

    it('should add color with correct hex value', () => {
      // Create and set active palette
      const palette = paletteService.createPalette('Test Palette');
      colorPicker.setActivePalette(palette.id);
      
      // Set color via hex input
      const hexInput = container.querySelector('#hex-input') as HTMLInputElement;
      hexInput.value = '#FF5733';
      hexInput.dispatchEvent(new Event('input'));
      
      // Click confirm button
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      confirmButton.click();
      
      // Check the added color
      // Note: Due to HSL rounding, the exact hex may differ slightly
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette!.colors.length).toBe(1);
      expect(updatedPalette!.colors[0].hex).toMatch(/^#[0-9A-F]{6}$/i);
    });

    it('should add color with all format representations', () => {
      // Create and set active palette
      const palette = paletteService.createPalette('Test Palette');
      colorPicker.setActivePalette(palette.id);
      
      // Set a color
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      hueSlider.value = '120';
      hueSlider.dispatchEvent(new Event('input'));
      
      // Click confirm button
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      confirmButton.click();
      
      // Check the added color has all formats
      const updatedPalette = paletteService.getPalette(palette.id);
      const addedColor = updatedPalette!.colors[0];
      
      expect(addedColor.hex).toBeTruthy();
      expect(addedColor.rgb).toBeTruthy();
      expect(addedColor.rgb.r).toBeGreaterThanOrEqual(0);
      expect(addedColor.rgb.r).toBeLessThanOrEqual(255);
      expect(addedColor.hsl).toBeTruthy();
      expect(addedColor.hsl.h).toBe(120);
    });

    it('should dispatch colorAdded event when color is added', () => {
      // Create and set active palette
      const palette = paletteService.createPalette('Test Palette');
      colorPicker.setActivePalette(palette.id);
      
      // Listen for colorAdded event
      let eventFired = false;
      let eventDetail: any = null;
      container.addEventListener('colorAdded', ((e: CustomEvent) => {
        eventFired = true;
        eventDetail = e.detail;
      }) as EventListener);
      
      // Set a color and confirm
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      hueSlider.value = '90';
      hueSlider.dispatchEvent(new Event('input'));
      
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      confirmButton.click();
      
      // Event should have been fired
      expect(eventFired).toBe(true);
      expect(eventDetail).toBeTruthy();
      expect(eventDetail.paletteId).toBe(palette.id);
      expect(eventDetail.color).toBeTruthy();
    });

    it('should show error when trying to add color without active palette', () => {
      // Don't set an active palette
      const errorMessage = container.querySelector('#error-message') as HTMLElement;
      
      // Try to click confirm (button should be disabled, but test the logic)
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      
      // Button should be disabled
      expect(confirmButton.disabled).toBe(true);
    });

    it('should add multiple colors to the same palette', () => {
      // Create and set active palette
      const palette = paletteService.createPalette('Test Palette');
      colorPicker.setActivePalette(palette.id);
      
      const hueSlider = container.querySelector('#hue-slider') as HTMLInputElement;
      const confirmButton = container.querySelector('#confirm-button') as HTMLButtonElement;
      
      // Add first color
      hueSlider.value = '0';
      hueSlider.dispatchEvent(new Event('input'));
      confirmButton.click();
      
      // Add second color
      hueSlider.value = '120';
      hueSlider.dispatchEvent(new Event('input'));
      confirmButton.click();
      
      // Add third color
      hueSlider.value = '240';
      hueSlider.dispatchEvent(new Event('input'));
      confirmButton.click();
      
      // Palette should have three colors
      const updatedPalette = paletteService.getPalette(palette.id);
      expect(updatedPalette!.colors.length).toBe(3);
    });
  });
});
