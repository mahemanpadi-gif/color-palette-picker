import { Palette } from '../types';
import { ExportService } from '../ExportService';

/**
 * ExportDialog component for exporting palettes in various formats
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */
export class ExportDialog {
  private container: HTMLElement;
  private exportService: ExportService;
  private dialog: HTMLElement | null = null;
  private currentPalette: Palette | null = null;
  private currentFormat: 'json' | 'css' | 'hex' = 'json';
  
  // DOM elements
  private formatButtons!: NodeListOf<HTMLButtonElement>;
  private previewContainer!: HTMLElement;
  private downloadButton!: HTMLButtonElement;
  private closeButton!: HTMLButtonElement;

  constructor(container: HTMLElement, exportService: ExportService) {
    this.container = container;
    this.exportService = exportService;
  }

  /**
   * Shows the export dialog for a given palette
   * Requirements: 5.1 - Provide format options
   */
  show(palette: Palette): void {
    this.currentPalette = palette;
    this.currentFormat = 'json';
    this.render();
    this.attachEventListeners();
    this.updatePreview();
  }

  /**
   * Hides and removes the export dialog
   */
  hide(): void {
    if (this.dialog) {
      this.dialog.remove();
      this.dialog = null;
    }
  }

  /**
   * Renders the ExportDialog HTML structure
   * Requirements: 5.1 - Format selection buttons (JSON, CSS, Hex List)
   */
  private render(): void {
    // Create modal overlay
    const modalHtml = `
      <div class="export-dialog-overlay">
        <div class="export-dialog">
          <div class="export-dialog-header">
            <h2>Export Palette</h2>
            <button class="close-button" id="export-close-button" title="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
              </svg>
            </button>
          </div>
          
          <div class="export-dialog-body">
            <div class="format-selection">
              <h3>Select Format</h3>
              <div class="format-buttons">
                <button class="format-button active" data-format="json">
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M5 4a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm-.5 2.5A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zM5 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1H5z"/>
                    <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2zm10-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/>
                  </svg>
                  JSON
                </button>
                <button class="format-button" data-format="css">
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8l3.147-3.146zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8l-3.147-3.146z"/>
                  </svg>
                  CSS
                </button>
                <button class="format-button" data-format="hex">
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15h9.286zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1zM.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8H.8z"/>
                  </svg>
                  Hex List
                </button>
              </div>
            </div>
            
            <div class="export-preview">
              <h3>Preview</h3>
              <pre class="preview-content" id="export-preview"></pre>
            </div>
          </div>
          
          <div class="export-dialog-footer">
            <button class="download-button" id="export-download-button">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
              </svg>
              Download
            </button>
          </div>
        </div>
      </div>
    `;
    
    // Insert into container
    this.container.insertAdjacentHTML('beforeend', modalHtml);
    this.dialog = this.container.querySelector('.export-dialog-overlay') as HTMLElement;
    
    // Cache DOM element references
    this.formatButtons = this.dialog.querySelectorAll('.format-button');
    this.previewContainer = this.dialog.querySelector('#export-preview') as HTMLElement;
    this.downloadButton = this.dialog.querySelector('#export-download-button') as HTMLButtonElement;
    this.closeButton = this.dialog.querySelector('#export-close-button') as HTMLButtonElement;
  }

  /**
   * Attaches event listeners to interactive elements
   */
  private attachEventListeners(): void {
    // Format selection buttons
    this.formatButtons.forEach(button => {
      button.addEventListener('click', () => {
        const format = button.dataset.format as 'json' | 'css' | 'hex';
        this.selectFormat(format);
      });
    });
    
    // Download button
    this.downloadButton.addEventListener('click', () => this.downloadExport());
    
    // Close button
    this.closeButton.addEventListener('click', () => this.hide());
    
    // Close on overlay click
    this.dialog?.addEventListener('click', (e) => {
      if (e.target === this.dialog) {
        this.hide();
      }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', this.handleEscapeKey);
  }

  /**
   * Handles Escape key press to close dialog
   */
  private handleEscapeKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.dialog) {
      this.hide();
    }
  };

  /**
   * Selects a format and updates the preview
   * Requirements: 5.1 - Format selection
   */
  private selectFormat(format: 'json' | 'css' | 'hex'): void {
    this.currentFormat = format;
    
    // Update button states
    this.formatButtons.forEach(button => {
      if (button.dataset.format === format) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });
    
    // Update preview
    this.updatePreview();
  }

  /**
   * Updates the export preview based on selected format
   * Requirements: 5.2, 5.3, 5.4 - Display export preview
   */
  private updatePreview(): void {
    if (!this.currentPalette) return;
    
    try {
      let content = '';
      
      switch (this.currentFormat) {
        case 'json':
          content = this.exportService.exportAsJson(this.currentPalette);
          break;
        case 'css':
          content = this.exportService.exportAsCss(this.currentPalette);
          break;
        case 'hex':
          content = this.exportService.exportAsHexList(this.currentPalette);
          break;
      }
      
      this.previewContainer.textContent = content;
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Failed to generate export');
    }
  }

  /**
   * Triggers download of the exported palette
   * Requirements: 5.5 - Trigger file download with appropriate filename
   */
  private downloadExport(): void {
    if (!this.currentPalette) return;
    
    try {
      let content = '';
      let filename = '';
      let mimeType = '';
      
      const safeName = this.sanitizeFilename(this.currentPalette.name);
      
      switch (this.currentFormat) {
        case 'json':
          content = this.exportService.exportAsJson(this.currentPalette);
          filename = `${safeName}.json`;
          mimeType = 'application/json';
          break;
        case 'css':
          content = this.exportService.exportAsCss(this.currentPalette);
          filename = `${safeName}.css`;
          mimeType = 'text/css';
          break;
        case 'hex':
          content = this.exportService.exportAsHexList(this.currentPalette);
          filename = `${safeName}.txt`;
          mimeType = 'text/plain';
          break;
      }
      
      this.exportService.downloadFile(content, filename, mimeType);
      
      // Close dialog after successful download
      setTimeout(() => this.hide(), 500);
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Failed to download export');
    }
  }

  /**
   * Sanitizes filename to remove invalid characters
   */
  private sanitizeFilename(name: string): string {
    return name
      .replace(/[^a-z0-9]/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'palette';
  }

  /**
   * Shows an error message in the dialog
   */
  private showError(message: string): void {
    this.previewContainer.textContent = `Error: ${message}`;
    this.previewContainer.style.color = '#e74c3c';
  }

  /**
   * Cleanup method to remove event listeners
   */
  destroy(): void {
    document.removeEventListener('keydown', this.handleEscapeKey);
    this.hide();
  }
}
