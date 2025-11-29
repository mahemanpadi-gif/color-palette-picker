import { Color } from '../types';
import { ContrastUtil } from '../ContrastUtil';

/**
 * ColorSwatch component for displaying a color with interactive features
 * Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3
 */
export class ColorSwatch {
  private container: HTMLElement;
  private color: Color;
  private copyFormat: 'hex' | 'rgb' | 'hsl';
  private onDelete?: () => void;
  private element!: HTMLElement;

  constructor(
    container: HTMLElement,
    color: Color,
    copyFormat: 'hex' | 'rgb' | 'hsl' = 'hex',
    onDelete?: () => void
  ) {
    this.container = container;
    this.color = color;
    this.copyFormat = copyFormat;
    this.onDelete = onDelete;
    
    this.render();
    this.attachEventListeners();
  }

  /**
   * Sets the copy format preference
   */
  setCopyFormat(format: 'hex' | 'rgb' | 'hsl'): void {
    this.copyFormat = format;
  }

  /**
   * Gets the color value in the specified format
   */
  private getColorValue(format: 'hex' | 'rgb' | 'hsl'): string {
    switch (format) {
      case 'hex':
        return this.color.hex;
      case 'rgb':
        return `rgb(${this.color.rgb.r}, ${this.color.rgb.g}, ${this.color.rgb.b})`;
      case 'hsl':
        return `hsl(${this.color.hsl.h}, ${this.color.hsl.s}%, ${this.color.hsl.l}%)`;
    }
  }

  /**
   * Renders the ColorSwatch HTML structure
   * Requirements: 3.1 - Display color as visual swatch with value
   * Requirements: 3.2 - Show color value in multiple formats on hover
   * Requirements: 3.3 - Apply contrast-based text color
   * Requirements: 4.1 - Add copy button
   */
  private render(): void {
    const swatch = document.createElement('div');
    swatch.className = 'color-swatch';
    swatch.style.backgroundColor = this.color.hex;
    
    // Determine text color based on contrast
    const textColor = ContrastUtil.getTextColor(this.color.rgb);
    swatch.style.color = textColor;
    
    // Build swatch content
    swatch.innerHTML = `
      <div class="color-swatch-content">
        <div class="color-value">${this.color.hex}</div>
        <div class="color-actions">
          <button class="copy-button" title="Copy color">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V2z"/>
              <path d="M2 6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1H6a3 3 0 0 1-3-3V6H2z"/>
            </svg>
          </button>
          ${this.onDelete ? `
          <button class="delete-button" title="Delete color">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
              <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
            </svg>
          </button>
          ` : ''}
        </div>
      </div>
      <div class="color-tooltip">
        <div><strong>HEX:</strong> ${this.color.hex}</div>
        <div><strong>RGB:</strong> ${this.getColorValue('rgb')}</div>
        <div><strong>HSL:</strong> ${this.getColorValue('hsl')}</div>
      </div>
      <div class="copy-confirmation">Copied!</div>
    `;
    
    this.container.appendChild(swatch);
    this.element = swatch;
  }

  /**
   * Attaches event listeners to interactive elements
   * Requirements: 4.1 - Copy button functionality
   */
  private attachEventListeners(): void {
    const copyButton = this.element.querySelector('.copy-button') as HTMLButtonElement;
    const deleteButton = this.element.querySelector('.delete-button') as HTMLButtonElement;
    
    if (copyButton) {
      copyButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.copyToClipboard();
      });
    }
    
    if (deleteButton && this.onDelete) {
      deleteButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onDelete!();
      });
    }
  }

  /**
   * Copies the color value to clipboard
   * Requirements: 4.1 - Copy color value to clipboard
   * Requirements: 4.2 - Display confirmation message
   * Requirements: 4.3 - Support format preference
   */
  private async copyToClipboard(): Promise<void> {
    const colorValue = this.getColorValue(this.copyFormat);
    
    try {
      // Try using modern Clipboard API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(colorValue);
        this.showCopyConfirmation();
      } else {
        // Fallback for browsers without Clipboard API
        this.fallbackCopyToClipboard(colorValue);
      }
    } catch (error) {
      // If Clipboard API fails, use fallback
      this.fallbackCopyToClipboard(colorValue);
    }
  }

  /**
   * Fallback method for copying to clipboard using textarea
   * Requirements: 4.1 - Fallback for unsupported browsers
   */
  private fallbackCopyToClipboard(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    
    try {
      document.execCommand('copy');
      this.showCopyConfirmation();
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    } finally {
      document.body.removeChild(textarea);
    }
  }

  /**
   * Shows the copy confirmation message
   * Requirements: 4.2 - Display confirmation message for two seconds
   */
  private showCopyConfirmation(): void {
    const confirmation = this.element.querySelector('.copy-confirmation') as HTMLElement;
    if (confirmation) {
      confirmation.classList.add('show');
      setTimeout(() => {
        confirmation.classList.remove('show');
      }, 2000);
    }
  }

  /**
   * Removes the swatch from the DOM
   */
  destroy(): void {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
