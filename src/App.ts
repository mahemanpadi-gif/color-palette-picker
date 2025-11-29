import { AppState } from './types';
import { StorageService } from './StorageService';
import { PaletteService } from './PaletteService';
import { ExportService } from './ExportService';
import { ColorValidator } from './ColorValidator';
import { ColorConverter } from './ColorConverter';
import { ColorPicker } from './components/ColorPicker';
import { PaletteManager } from './components/PaletteManager';
import { ExportDialog } from './components/ExportDialog';

/**
 * Main application controller that coordinates all components and services
 * Requirements: 6.2 - Load saved palettes on startup
 */
export class App {
  // Services
  private storageService: StorageService;
  private paletteService: PaletteService;
  private exportService: ExportService;
  private colorValidator: ColorValidator;
  private colorConverter: ColorConverter;
  
  // Components
  private colorPicker: ColorPicker | null = null;
  private paletteManager: PaletteManager | null = null;
  private exportDialog: ExportDialog | null = null;
  
  // Application state
  private state: AppState;

  constructor() {
    // Initialize services
    this.storageService = new StorageService();
    this.paletteService = new PaletteService(this.storageService);
    this.exportService = new ExportService();
    this.colorValidator = new ColorValidator();
    this.colorConverter = new ColorConverter();
    
    // Initialize state
    this.state = {
      palettes: [],
      activePaletteId: null,
      copyFormat: 'hex'
    };
    
    // Initialize the application
    this.initialize();
  }

  /**
   * Initializes the application
   * Requirements: 6.2 - Load palettes from local storage
   * Requirements: 6.3 - Handle corrupted data gracefully
   */
  private initialize(): void {
    // Load palettes from storage
    this.loadPalettes();
    
    // Initialize UI components
    this.initializeComponents();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Render initial UI state
    this.renderInitialState();
  }

  /**
   * Loads palettes from local storage
   * Requirements: 6.2 - Load saved palettes on application open
   * Requirements: 6.3 - Handle corrupted data gracefully
   */
  private loadPalettes(): void {
    try {
      // Get all palettes from the service (which loads from storage)
      this.state.palettes = this.paletteService.getAllPalettes();
      
      // Create default palette if none exist
      if (this.state.palettes.length === 0) {
        const defaultPalette = this.paletteService.createPalette('My Palette');
        this.state.palettes = [defaultPalette];
        this.state.activePaletteId = defaultPalette.id;
      } else {
        // Set first palette as active
        this.state.activePaletteId = this.state.palettes[0].id;
      }
    } catch (error) {
      console.error('Error loading palettes:', error);
      // Gracefully handle error by creating a default palette
      const defaultPalette = this.paletteService.createPalette('My Palette');
      this.state.palettes = [defaultPalette];
      this.state.activePaletteId = defaultPalette.id;
    }
  }

  /**
   * Initializes all UI components
   * Requirements: 6.2 - Initialize UI components
   */
  private initializeComponents(): void {
    // Get container elements
    const colorPickerContainer = document.getElementById('color-picker');
    const paletteManagerContainer = document.getElementById('palette-manager');
    const exportDialogContainer = document.getElementById('export-dialog');
    
    if (!colorPickerContainer || !paletteManagerContainer || !exportDialogContainer) {
      throw new Error('Required DOM elements not found');
    }
    
    // Initialize ColorPicker component
    this.colorPicker = new ColorPicker(
      colorPickerContainer,
      this.colorValidator,
      this.colorConverter,
      this.paletteService
    );
    
    // Initialize PaletteManager component
    this.paletteManager = new PaletteManager(
      paletteManagerContainer,
      this.paletteService,
      this.state.copyFormat
    );
    
    // Initialize ExportDialog component
    this.exportDialog = new ExportDialog(
      exportDialogContainer,
      this.exportService
    );
  }

  /**
   * Sets up event listeners for component communication
   * Requirements: 6.2 - Set up event listeners and component communication
   */
  private setupEventListeners(): void {
    // Listen for active palette changes from PaletteManager
    document.addEventListener('activePaletteChanged', ((e: CustomEvent) => {
      this.handleActivePaletteChange(e.detail.paletteId);
    }) as EventListener);
    
    // Listen for color added events
    document.addEventListener('colorAdded', (() => {
      this.handleColorAdded();
    }) as EventListener);
    
    // Set up export button (if it exists in the UI)
    this.setupExportButton();
    
    // Set up format selector (if it exists in the UI)
    this.setupFormatSelector();
  }

  /**
   * Sets up the export button if it exists
   */
  private setupExportButton(): void {
    const exportButton = document.getElementById('export-button');
    if (exportButton) {
      exportButton.addEventListener('click', () => {
        this.handleExport();
      });
    }
  }

  /**
   * Sets up the format selector if it exists
   */
  private setupFormatSelector(): void {
    const formatSelector = document.getElementById('format-selector') as HTMLSelectElement;
    if (formatSelector) {
      formatSelector.addEventListener('change', () => {
        const format = formatSelector.value as 'hex' | 'rgb' | 'hsl';
        this.handleFormatChange(format);
      });
    }
  }

  /**
   * Renders the initial UI state
   * Requirements: 6.2 - Render initial UI state
   */
  private renderInitialState(): void {
    // Set active palette in ColorPicker
    if (this.colorPicker && this.state.activePaletteId) {
      this.colorPicker.setActivePalette(this.state.activePaletteId);
    }
  }

  /**
   * Handles active palette change events
   */
  private handleActivePaletteChange(paletteId: string | null): void {
    this.state.activePaletteId = paletteId;
    
    // Update ColorPicker with new active palette
    if (this.colorPicker) {
      this.colorPicker.setActivePalette(paletteId);
    }
  }

  /**
   * Handles color added events
   */
  private handleColorAdded(): void {
    // Update state
    this.state.palettes = this.paletteService.getAllPalettes();
  }

  /**
   * Handles export button click
   */
  private handleExport(): void {
    if (!this.state.activePaletteId) {
      alert('Please select a palette to export');
      return;
    }
    
    const palette = this.paletteService.getPalette(this.state.activePaletteId);
    if (palette && this.exportDialog) {
      this.exportDialog.show(palette);
    }
  }

  /**
   * Handles copy format change
   */
  private handleFormatChange(format: 'hex' | 'rgb' | 'hsl'): void {
    this.state.copyFormat = format;
    
    // Update PaletteManager with new format
    if (this.paletteManager) {
      this.paletteManager.setCopyFormat(format);
    }
  }

  /**
   * Gets the current application state
   */
  getState(): AppState {
    return { ...this.state };
  }
}
