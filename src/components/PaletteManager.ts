import { Palette, Color } from '../types';
import { PaletteService } from '../PaletteService';
import { ColorSwatch } from './ColorSwatch';

/**
 * PaletteManager component for managing palettes and their colors
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.4, 7.1, 7.2, 7.3, 7.4
 */
export class PaletteManager {
  private container: HTMLElement;
  private paletteService: PaletteService;
  private activePaletteId: string | null = null;
  private copyFormat: 'hex' | 'rgb' | 'hsl' = 'hex';
  private colorSwatches: ColorSwatch[] = [];
  
  // DOM elements
  private paletteTabsContainer!: HTMLElement;
  private paletteContentContainer!: HTMLElement;
  private newPaletteButton!: HTMLButtonElement;
  
  // Drag and drop state
  private draggedElement: HTMLElement | null = null;
  private draggedIndex: number = -1;

  constructor(
    container: HTMLElement,
    paletteService: PaletteService,
    copyFormat: 'hex' | 'rgb' | 'hsl' = 'hex'
  ) {
    this.container = container;
    this.paletteService = paletteService;
    this.copyFormat = copyFormat;
    
    this.render();
    this.attachEventListeners();
    this.loadPalettes();
  }

  /**
   * Sets the copy format preference for color swatches
   */
  setCopyFormat(format: 'hex' | 'rgb' | 'hsl'): void {
    this.copyFormat = format;
    this.colorSwatches.forEach(swatch => swatch.setCopyFormat(format));
  }

  /**
   * Gets the currently active palette ID
   */
  getActivePaletteId(): string | null {
    return this.activePaletteId;
  }

  /**
   * Renders the PaletteManager HTML structure
   * Requirements: 2.1 - Palette list and selector
   */
  private render(): void {
    this.container.innerHTML = `
      <div class="palette-manager">
        <div class="palette-header">
          <h2>Palettes</h2>
          <button id="new-palette-button" class="new-palette-button" title="Create new palette">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
            </svg>
            New Palette
          </button>
        </div>
        
        <div class="palette-tabs" id="palette-tabs"></div>
        
        <div class="palette-content" id="palette-content">
          <div class="empty-state">
            <p>No palette selected. Create a new palette to get started.</p>
          </div>
        </div>
      </div>
    `;
    
    // Cache DOM element references
    this.paletteTabsContainer = this.container.querySelector('#palette-tabs') as HTMLElement;
    this.paletteContentContainer = this.container.querySelector('#palette-content') as HTMLElement;
    this.newPaletteButton = this.container.querySelector('#new-palette-button') as HTMLButtonElement;
  }

  /**
   * Attaches event listeners to interactive elements
   */
  private attachEventListeners(): void {
    // New palette button
    this.newPaletteButton.addEventListener('click', () => this.createNewPalette());
    
    // Listen for color added events from ColorPicker
    this.container.addEventListener('colorAdded', () => {
      this.refreshActivePalette();
    });
  }

  /**
   * Loads all palettes and renders the tabs
   * Requirements: 2.1 - Display palette list
   */
  private loadPalettes(): void {
    const palettes = this.paletteService.getAllPalettes();
    
    // If no palettes exist, create a default one
    if (palettes.length === 0) {
      const defaultPalette = this.paletteService.createPalette('My Palette');
      this.activePaletteId = defaultPalette.id;
    } else if (!this.activePaletteId) {
      // Set first palette as active
      this.activePaletteId = palettes[0].id;
    }
    
    this.renderPaletteTabs();
    this.renderActivePalette();
    this.notifyActivePaletteChange();
  }

  /**
   * Creates a new palette
   * Requirements: 2.1 - Initialize empty palette with default name
   */
  private createNewPalette(): void {
    const palette = this.paletteService.createPalette();
    this.activePaletteId = palette.id;
    this.renderPaletteTabs();
    this.renderActivePalette();
    this.notifyActivePaletteChange();
  }

  /**
   * Renders the palette tabs/selector
   * Requirements: 2.1 - Palette selector/tabs
   */
  private renderPaletteTabs(): void {
    const palettes = this.paletteService.getAllPalettes();
    
    this.paletteTabsContainer.innerHTML = '';
    
    palettes.forEach(palette => {
      const tab = document.createElement('div');
      tab.className = 'palette-tab';
      if (palette.id === this.activePaletteId) {
        tab.classList.add('active');
      }
      
      tab.innerHTML = `
        <span class="palette-name" data-palette-id="${palette.id}">${this.escapeHtml(palette.name)}</span>
        <div class="palette-tab-actions">
          <button class="rename-button" data-palette-id="${palette.id}" title="Rename palette">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
            </svg>
          </button>
          <button class="delete-palette-button" data-palette-id="${palette.id}" title="Delete palette">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
              <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
            </svg>
          </button>
        </div>
      `;
      
      // Click on tab to switch palette
      const nameSpan = tab.querySelector('.palette-name') as HTMLElement;
      nameSpan.addEventListener('click', () => {
        this.switchPalette(palette.id);
      });
      
      // Rename button
      const renameButton = tab.querySelector('.rename-button') as HTMLButtonElement;
      renameButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.renamePalette(palette.id);
      });
      
      // Delete button
      const deleteButton = tab.querySelector('.delete-palette-button') as HTMLButtonElement;
      deleteButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deletePalette(palette.id);
      });
      
      this.paletteTabsContainer.appendChild(tab);
    });
  }

  /**
   * Switches to a different palette
   * Requirements: 2.1 - Palette switching
   */
  private switchPalette(paletteId: string): void {
    this.activePaletteId = paletteId;
    this.renderPaletteTabs();
    this.renderActivePalette();
    this.notifyActivePaletteChange();
  }

  /**
   * Renames a palette
   * Requirements: 2.4 - Palette rename functionality
   */
  private renamePalette(paletteId: string): void {
    const palette = this.paletteService.getPalette(paletteId);
    if (!palette) return;
    
    const newName = prompt('Enter new palette name:', palette.name);
    if (newName && newName.trim()) {
      this.paletteService.updatePalette(paletteId, { name: newName.trim() });
      this.renderPaletteTabs();
    }
  }

  /**
   * Deletes a palette
   * Requirements: 2.5 - Palette delete button
   */
  private deletePalette(paletteId: string): void {
    const palette = this.paletteService.getPalette(paletteId);
    if (!palette) return;
    
    if (confirm(`Are you sure you want to delete "${palette.name}"?`)) {
      this.paletteService.deletePalette(paletteId);
      
      // If we deleted the active palette, switch to another one
      if (this.activePaletteId === paletteId) {
        const palettes = this.paletteService.getAllPalettes();
        this.activePaletteId = palettes.length > 0 ? palettes[0].id : null;
      }
      
      this.renderPaletteTabs();
      this.renderActivePalette();
      this.notifyActivePaletteChange();
    }
  }

  /**
   * Renders the active palette's colors
   * Requirements: 3.4 - Display colors in grid layout (>5 colors)
   */
  private renderActivePalette(): void {
    // Clear existing swatches
    this.colorSwatches.forEach(swatch => swatch.destroy());
    this.colorSwatches = [];
    
    if (!this.activePaletteId) {
      this.paletteContentContainer.innerHTML = `
        <div class="empty-state">
          <p>No palette selected. Create a new palette to get started.</p>
        </div>
      `;
      return;
    }
    
    const palette = this.paletteService.getPalette(this.activePaletteId);
    if (!palette) {
      this.paletteContentContainer.innerHTML = `
        <div class="empty-state">
          <p>Palette not found.</p>
        </div>
      `;
      return;
    }
    
    if (palette.colors.length === 0) {
      this.paletteContentContainer.innerHTML = `
        <div class="empty-state">
          <p>This palette is empty. Use the color picker to add colors.</p>
        </div>
      `;
      return;
    }
    
    // Determine layout class based on color count
    // Requirements: 3.4 - Grid layout for >5 colors
    const layoutClass = palette.colors.length > 5 ? 'color-grid' : 'color-list';
    
    this.paletteContentContainer.innerHTML = `
      <div class="${layoutClass}" id="color-container"></div>
    `;
    
    const colorContainer = this.paletteContentContainer.querySelector('#color-container') as HTMLElement;
    
    // Render each color as a swatch with drag-and-drop support
    palette.colors.forEach((color, index) => {
      const swatchWrapper = document.createElement('div');
      swatchWrapper.className = 'swatch-wrapper';
      swatchWrapper.draggable = true;
      swatchWrapper.dataset.index = index.toString();
      
      // Add drag event listeners
      // Requirements: 7.1 - Enable drag-and-drop functionality
      swatchWrapper.addEventListener('dragstart', (e) => this.onDragStart(e, index));
      swatchWrapper.addEventListener('dragover', (e) => this.onDragOver(e));
      swatchWrapper.addEventListener('drop', (e) => this.onDrop(e, index));
      swatchWrapper.addEventListener('dragend', () => this.onDragEnd());
      swatchWrapper.addEventListener('dragenter', (e) => this.onDragEnter(e));
      swatchWrapper.addEventListener('dragleave', (e) => this.onDragLeave(e));
      
      colorContainer.appendChild(swatchWrapper);
      
      // Create ColorSwatch component
      const swatch = new ColorSwatch(
        swatchWrapper,
        color,
        this.copyFormat,
        () => this.removeColor(index)
      );
      
      this.colorSwatches.push(swatch);
    });
  }

  /**
   * Refreshes the active palette display
   */
  private refreshActivePalette(): void {
    this.renderActivePalette();
  }

  /**
   * Removes a color from the active palette
   * Requirements: 2.3 - Remove color from palette
   */
  private removeColor(index: number): void {
    if (!this.activePaletteId) return;
    
    try {
      this.paletteService.removeColorFromPalette(this.activePaletteId, index);
      this.refreshActivePalette();
    } catch (error) {
      console.error('Failed to remove color:', error);
    }
  }

  /**
   * Handles drag start event
   * Requirements: 7.1 - Drag-and-drop functionality
   */
  private onDragStart(e: DragEvent, index: number): void {
    this.draggedElement = e.target as HTMLElement;
    this.draggedIndex = index;
    
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/html', this.draggedElement.innerHTML);
    }
    
    // Add dragging class for visual feedback
    this.draggedElement.classList.add('dragging');
  }

  /**
   * Handles drag over event
   * Requirements: 7.3 - Visual feedback during drag
   */
  private onDragOver(e: DragEvent): void {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
  }

  /**
   * Handles drag enter event
   * Requirements: 7.3 - Visual feedback indicating drop target
   */
  private onDragEnter(e: DragEvent): void {
    const target = e.currentTarget as HTMLElement;
    if (target !== this.draggedElement && target.classList.contains('swatch-wrapper')) {
      target.classList.add('drag-over');
    }
  }

  /**
   * Handles drag leave event
   * Requirements: 7.3 - Remove visual feedback
   */
  private onDragLeave(e: DragEvent): void {
    const target = e.currentTarget as HTMLElement;
    target.classList.remove('drag-over');
  }

  /**
   * Handles drop event
   * Requirements: 7.2 - Reorder palette and persist change
   */
  private onDrop(e: DragEvent, toIndex: number): void {
    e.preventDefault();
    e.stopPropagation();
    
    const target = e.currentTarget as HTMLElement;
    target.classList.remove('drag-over');
    
    if (!this.activePaletteId || this.draggedIndex === -1 || this.draggedIndex === toIndex) {
      return;
    }
    
    try {
      // Reorder colors in the palette
      this.paletteService.reorderColors(this.activePaletteId, this.draggedIndex, toIndex);
      this.refreshActivePalette();
    } catch (error) {
      console.error('Failed to reorder colors:', error);
    }
  }

  /**
   * Handles drag end event
   * Requirements: 7.4 - Return color to original position if cancelled
   */
  private onDragEnd(): void {
    if (this.draggedElement) {
      this.draggedElement.classList.remove('dragging');
    }
    
    // Remove all drag-over classes
    const allWrappers = this.paletteContentContainer.querySelectorAll('.swatch-wrapper');
    allWrappers.forEach(wrapper => wrapper.classList.remove('drag-over'));
    
    this.draggedElement = null;
    this.draggedIndex = -1;
  }

  /**
   * Notifies other components about active palette change
   */
  private notifyActivePaletteChange(): void {
    this.container.dispatchEvent(new CustomEvent('activePaletteChanged', {
      bubbles: true,
      detail: { paletteId: this.activePaletteId }
    }));
  }

  /**
   * Escapes HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
