import { ColorValidator } from '../ColorValidator';
import { ColorConverter } from '../ColorConverter';
import { PaletteService } from '../PaletteService';
import type { HSL, Color } from '../types';

/**
 * ColorPicker component for selecting colors using HSL controls
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */
export class ColorPicker {
  private container: HTMLElement;
  private validator: ColorValidator;
  private converter: ColorConverter;
  private paletteService: PaletteService;
  private activePaletteId: string | null = null;
  
  // Current HSL values
  private currentHsl: HSL = { h: 0, s: 100, l: 50 };
  
  // DOM elements
  private hueSlider!: HTMLInputElement;
  private saturationSlider!: HTMLInputElement;
  private lightnessSlider!: HTMLInputElement;
  private hexInput!: HTMLInputElement;
  private colorPreview!: HTMLElement;
  private errorMessage!: HTMLElement;
  private confirmButton!: HTMLButtonElement;
  private hueValue!: HTMLElement;
  private saturationValue!: HTMLElement;
  private lightnessValue!: HTMLElement;

  constructor(
    container: HTMLElement,
    validator: ColorValidator,
    converter: ColorConverter,
    paletteService: PaletteService
  ) {
    this.container = container;
    this.validator = validator;
    this.converter = converter;
    this.paletteService = paletteService;
    
    this.render();
    this.attachEventListeners();
    this.updatePreview();
  }

  /**
   * Sets the active palette ID for adding colors
   */
  setActivePalette(paletteId: string | null): void {
    this.activePaletteId = paletteId;
    this.confirmButton.disabled = paletteId === null;
  }

  /**
   * Renders the ColorPicker HTML structure
   * Requirements: 1.1 - Display color selection tool with HSL controls
   */
  private render(): void {
    this.container.innerHTML = `
      <div class="color-picker">
        <h2>Color Picker</h2>
        
        <div class="color-preview-container">
          <div class="color-preview" id="color-preview"></div>
        </div>
        
        <div class="color-controls">
          <div class="control-group">
            <label for="hue-slider">
              Hue: <span id="hue-value">0</span>°
            </label>
            <input 
              type="range" 
              id="hue-slider" 
              min="0" 
              max="360" 
              value="0"
              class="slider hue-slider"
            />
          </div>
          
          <div class="control-group">
            <label for="saturation-slider">
              Saturation: <span id="saturation-value">100</span>%
            </label>
            <input 
              type="range" 
              id="saturation-slider" 
              min="0" 
              max="100" 
              value="100"
              class="slider saturation-slider"
            />
          </div>
          
          <div class="control-group">
            <label for="lightness-slider">
              Lightness: <span id="lightness-value">50</span>%
            </label>
            <input 
              type="range" 
              id="lightness-slider" 
              min="0" 
              max="100" 
              value="50"
              class="slider lightness-slider"
            />
          </div>
        </div>
        
        <div class="hex-input-group">
          <label for="hex-input">Hex Color Code:</label>
          <input 
            type="text" 
            id="hex-input" 
            placeholder="#FF5733"
            maxlength="7"
            class="hex-input"
          />
          <div class="error-message" id="error-message"></div>
        </div>
        
        <button id="confirm-button" class="confirm-button" disabled>
          Add to Palette
        </button>
      </div>
    `;
    
    // Cache DOM element references
    this.hueSlider = this.container.querySelector('#hue-slider') as HTMLInputElement;
    this.saturationSlider = this.container.querySelector('#saturation-slider') as HTMLInputElement;
    this.lightnessSlider = this.container.querySelector('#lightness-slider') as HTMLInputElement;
    this.hexInput = this.container.querySelector('#hex-input') as HTMLInputElement;
    this.colorPreview = this.container.querySelector('#color-preview') as HTMLElement;
    this.errorMessage = this.container.querySelector('#error-message') as HTMLElement;
    this.confirmButton = this.container.querySelector('#confirm-button') as HTMLButtonElement;
    this.hueValue = this.container.querySelector('#hue-value') as HTMLElement;
    this.saturationValue = this.container.querySelector('#saturation-value') as HTMLElement;
    this.lightnessValue = this.container.querySelector('#lightness-value') as HTMLElement;
  }

  /**
   * Attaches event listeners to interactive elements
   * Requirements: 1.2 - Update preview in real-time
   * Requirements: 1.4, 1.5 - Validate hex input
   * Requirements: 1.3 - Add color to palette
   */
  private attachEventListeners(): void {
    // HSL slider events - update preview in real-time
    this.hueSlider.addEventListener('input', () => this.onHslChange());
    this.saturationSlider.addEventListener('input', () => this.onHslChange());
    this.lightnessSlider.addEventListener('input', () => this.onHslChange());
    
    // Hex input events - validate and update
    this.hexInput.addEventListener('input', () => this.onHexInput());
    this.hexInput.addEventListener('blur', () => this.onHexBlur());
    
    // Confirm button - add color to palette
    this.confirmButton.addEventListener('click', () => this.onConfirm());
  }

  /**
   * Handles HSL slider changes
   * Requirements: 1.2 - Update preview in real-time
   */
  private onHslChange(): void {
    this.currentHsl = {
      h: parseInt(this.hueSlider.value),
      s: parseInt(this.saturationSlider.value),
      l: parseInt(this.lightnessSlider.value)
    };
    
    // Update value displays
    this.hueValue.textContent = this.currentHsl.h.toString();
    this.saturationValue.textContent = this.currentHsl.s.toString();
    this.lightnessValue.textContent = this.currentHsl.l.toString();
    
    // Update hex input to match
    const hex = this.converter.hslToHex(this.currentHsl);
    this.hexInput.value = hex;
    
    // Clear any error messages
    this.clearError();
    
    // Update preview
    this.updatePreview();
  }

  /**
   * Handles hex input changes
   * Requirements: 1.4, 1.5 - Validate hex input
   */
  private onHexInput(): void {
    const hexValue = this.hexInput.value.trim();
    
    // Clear error while typing
    this.clearError();
    
    // Only validate and update if it looks like a complete hex code
    if (hexValue.length >= 4) {
      if (this.validator.isValidHex(hexValue)) {
        try {
          // Update HSL sliders to match hex input
          const hsl = this.converter.hexToHsl(hexValue);
          this.currentHsl = hsl;
          
          // Update sliders
          this.hueSlider.value = hsl.h.toString();
          this.saturationSlider.value = hsl.s.toString();
          this.lightnessSlider.value = hsl.l.toString();
          
          // Update value displays
          this.hueValue.textContent = hsl.h.toString();
          this.saturationValue.textContent = hsl.s.toString();
          this.lightnessValue.textContent = hsl.l.toString();
          
          // Update preview
          this.updatePreview();
        } catch (error) {
          // Conversion error - will be handled on blur
        }
      }
    }
  }

  /**
   * Handles hex input blur (when user leaves the field)
   * Requirements: 1.5 - Display error for invalid input
   */
  private onHexBlur(): void {
    const hexValue = this.hexInput.value.trim();
    
    if (hexValue && !this.validator.isValidHex(hexValue)) {
      this.showError('Invalid hex color code. Use format: #RGB or #RRGGBB');
      // Restore the hex input to match current HSL
      this.hexInput.value = this.converter.hslToHex(this.currentHsl);
    }
  }

  /**
   * Handles confirm button click
   * Requirements: 1.3 - Add color to current palette
   */
  private onConfirm(): void {
    if (!this.activePaletteId) {
      this.showError('No active palette selected');
      return;
    }
    
    try {
      // Create color object with all formats
      const hex = this.converter.hslToHex(this.currentHsl);
      const rgb = this.converter.hslToRgb(this.currentHsl);
      
      const color: Color = {
        hex,
        rgb,
        hsl: this.currentHsl
      };
      
      // Add to palette
      this.paletteService.addColorToPalette(this.activePaletteId, color);
      
      // Clear error and show success (could dispatch event for UI feedback)
      this.clearError();
      
      // Dispatch custom event to notify other components
      this.container.dispatchEvent(new CustomEvent('colorAdded', {
        bubbles: true,
        detail: { color, paletteId: this.activePaletteId }
      }));
      
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Failed to add color');
    }
  }

  /**
   * Updates the color preview display
   * Requirements: 1.2 - Update preview in real-time
   */
  private updatePreview(): void {
    const hex = this.converter.hslToHex(this.currentHsl);
    this.colorPreview.style.backgroundColor = hex;
  }

  /**
   * Shows an error message
   * Requirements: 1.5 - Display error message
   */
  private showError(message: string): void {
    this.errorMessage.textContent = message;
    this.errorMessage.style.display = 'block';
  }

  /**
   * Clears the error message
   * Requirements: 1.5 - Maintain current state
   */
  private clearError(): void {
    this.errorMessage.textContent = '';
    this.errorMessage.style.display = 'none';
  }
}
