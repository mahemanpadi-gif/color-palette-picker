import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ExportDialog } from './ExportDialog';
import { ExportService } from '../ExportService';
import { Palette, Color } from '../types';

describe('ExportDialog Component', () => {
  let container: HTMLElement;
  let exportService: ExportService;
  let exportDialog: ExportDialog;
  let testPalette: Palette;

  beforeEach(() => {
    // Create a container element
    container = document.createElement('div');
    document.body.appendChild(container);

    // Initialize services
    exportService = new ExportService();
    exportDialog = new ExportDialog(container, exportService);

    // Create a test palette with some colors
    const color1: Color = {
      hex: '#FF5733',
      rgb: { r: 255, g: 87, b: 51 },
      hsl: { h: 11, s: 100, l: 60 }
    };
    const color2: Color = {
      hex: '#33FF57',
      rgb: { r: 51, g: 255, b: 87 },
      hsl: { h: 131, s: 100, l: 60 }
    };
    const color3: Color = {
      hex: '#3357FF',
      rgb: { r: 51, g: 87, b: 255 },
      hsl: { h: 229, s: 100, l: 60 }
    };

    testPalette = {
      id: 'test-palette-1',
      name: 'Test Palette',
      colors: [color1, color2, color3],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  });

  afterEach(() => {
    // Clean up
    exportDialog.destroy();
    document.body.removeChild(container);
  });

  it('should render the export dialog when show() is called', () => {
    exportDialog.show(testPalette);
    
    expect(container.querySelector('.export-dialog-overlay')).toBeTruthy();
    expect(container.querySelector('.export-dialog')).toBeTruthy();
    expect(container.querySelector('.export-dialog-header h2')).toBeTruthy();
  });

  it('should display format selection buttons', () => {
    exportDialog.show(testPalette);
    
    const formatButtons = container.querySelectorAll('.format-button');
    expect(formatButtons.length).toBe(3);
    
    const jsonButton = container.querySelector('[data-format="json"]');
    const cssButton = container.querySelector('[data-format="css"]');
    const hexButton = container.querySelector('[data-format="hex"]');
    
    expect(jsonButton).toBeTruthy();
    expect(cssButton).toBeTruthy();
    expect(hexButton).toBeTruthy();
  });

  it('should have JSON format selected by default', () => {
    exportDialog.show(testPalette);
    
    const jsonButton = container.querySelector('[data-format="json"]');
    expect(jsonButton?.classList.contains('active')).toBe(true);
  });

  it('should display export preview', () => {
    exportDialog.show(testPalette);
    
    const previewContainer = container.querySelector('#export-preview');
    expect(previewContainer).toBeTruthy();
    expect(previewContainer?.textContent).toBeTruthy();
  });

  it('should display JSON preview by default', () => {
    exportDialog.show(testPalette);
    
    const previewContainer = container.querySelector('#export-preview');
    const previewText = previewContainer?.textContent || '';
    
    // Should contain JSON structure
    expect(previewText).toContain('"id"');
    expect(previewText).toContain('"name"');
    expect(previewText).toContain('"colors"');
  });

  it('should update preview when CSS format is selected', () => {
    exportDialog.show(testPalette);
    
    const cssButton = container.querySelector('[data-format="css"]') as HTMLButtonElement;
    cssButton.click();
    
    const previewContainer = container.querySelector('#export-preview');
    const previewText = previewContainer?.textContent || '';
    
    // Should contain CSS structure
    expect(previewText).toContain(':root');
    expect(previewText).toContain('--color-');
    expect(cssButton.classList.contains('active')).toBe(true);
  });

  it('should update preview when Hex List format is selected', () => {
    exportDialog.show(testPalette);
    
    const hexButton = container.querySelector('[data-format="hex"]') as HTMLButtonElement;
    hexButton.click();
    
    const previewContainer = container.querySelector('#export-preview');
    const previewText = previewContainer?.textContent || '';
    
    // Should contain hex codes
    expect(previewText).toContain('#FF5733');
    expect(previewText).toContain('#33FF57');
    expect(previewText).toContain('#3357FF');
    expect(hexButton.classList.contains('active')).toBe(true);
  });

  it('should have download button', () => {
    exportDialog.show(testPalette);
    
    const downloadButton = container.querySelector('#export-download-button');
    expect(downloadButton).toBeTruthy();
    expect(downloadButton?.textContent).toContain('Download');
  });

  it('should have close button', () => {
    exportDialog.show(testPalette);
    
    const closeButton = container.querySelector('#export-close-button');
    expect(closeButton).toBeTruthy();
  });

  it('should close dialog when close button is clicked', () => {
    exportDialog.show(testPalette);
    
    expect(container.querySelector('.export-dialog-overlay')).toBeTruthy();
    
    const closeButton = container.querySelector('#export-close-button') as HTMLButtonElement;
    closeButton.click();
    
    expect(container.querySelector('.export-dialog-overlay')).toBeFalsy();
  });

  it('should close dialog when hide() is called', () => {
    exportDialog.show(testPalette);
    
    expect(container.querySelector('.export-dialog-overlay')).toBeTruthy();
    
    exportDialog.hide();
    
    expect(container.querySelector('.export-dialog-overlay')).toBeFalsy();
  });

  it('should switch between formats correctly', () => {
    exportDialog.show(testPalette);
    
    const jsonButton = container.querySelector('[data-format="json"]') as HTMLButtonElement;
    const cssButton = container.querySelector('[data-format="css"]') as HTMLButtonElement;
    const hexButton = container.querySelector('[data-format="hex"]') as HTMLButtonElement;
    const previewContainer = container.querySelector('#export-preview');
    
    // Start with JSON
    expect(jsonButton.classList.contains('active')).toBe(true);
    let previewText = previewContainer?.textContent || '';
    expect(previewText).toContain('"colors"');
    
    // Switch to CSS
    cssButton.click();
    expect(cssButton.classList.contains('active')).toBe(true);
    expect(jsonButton.classList.contains('active')).toBe(false);
    previewText = previewContainer?.textContent || '';
    expect(previewText).toContain(':root');
    
    // Switch to Hex
    hexButton.click();
    expect(hexButton.classList.contains('active')).toBe(true);
    expect(cssButton.classList.contains('active')).toBe(false);
    previewText = previewContainer?.textContent || '';
    expect(previewText).toContain('#FF5733');
    
    // Switch back to JSON
    jsonButton.click();
    expect(jsonButton.classList.contains('active')).toBe(true);
    expect(hexButton.classList.contains('active')).toBe(false);
    previewText = previewContainer?.textContent || '';
    expect(previewText).toContain('"colors"');
  });

  it('should trigger download when download button is clicked for JSON format', () => {
    exportDialog.show(testPalette);
    
    // Mock the downloadFile method to verify it's called
    let downloadCalled = false;
    let downloadContent = '';
    let downloadFilename = '';
    let downloadMimeType = '';
    
    const originalDownloadFile = exportService.downloadFile;
    exportService.downloadFile = (content: string, filename: string, mimeType: string) => {
      downloadCalled = true;
      downloadContent = content;
      downloadFilename = filename;
      downloadMimeType = mimeType;
    };
    
    const downloadButton = container.querySelector('#export-download-button') as HTMLButtonElement;
    downloadButton.click();
    
    expect(downloadCalled).toBe(true);
    expect(downloadFilename).toBe('test-palette.json');
    expect(downloadMimeType).toBe('application/json');
    expect(downloadContent).toContain('"id"');
    expect(downloadContent).toContain('"name"');
    
    // Restore original method
    exportService.downloadFile = originalDownloadFile;
  });

  it('should trigger download when download button is clicked for CSS format', () => {
    exportDialog.show(testPalette);
    
    // Switch to CSS format
    const cssButton = container.querySelector('[data-format="css"]') as HTMLButtonElement;
    cssButton.click();
    
    // Mock the downloadFile method
    let downloadCalled = false;
    let downloadContent = '';
    let downloadFilename = '';
    let downloadMimeType = '';
    
    const originalDownloadFile = exportService.downloadFile;
    exportService.downloadFile = (content: string, filename: string, mimeType: string) => {
      downloadCalled = true;
      downloadContent = content;
      downloadFilename = filename;
      downloadMimeType = mimeType;
    };
    
    const downloadButton = container.querySelector('#export-download-button') as HTMLButtonElement;
    downloadButton.click();
    
    expect(downloadCalled).toBe(true);
    expect(downloadFilename).toBe('test-palette.css');
    expect(downloadMimeType).toBe('text/css');
    expect(downloadContent).toContain(':root');
    expect(downloadContent).toContain('--color-');
    
    // Restore original method
    exportService.downloadFile = originalDownloadFile;
  });

  it('should trigger download when download button is clicked for Hex List format', () => {
    exportDialog.show(testPalette);
    
    // Switch to Hex format
    const hexButton = container.querySelector('[data-format="hex"]') as HTMLButtonElement;
    hexButton.click();
    
    // Mock the downloadFile method
    let downloadCalled = false;
    let downloadContent = '';
    let downloadFilename = '';
    let downloadMimeType = '';
    
    const originalDownloadFile = exportService.downloadFile;
    exportService.downloadFile = (content: string, filename: string, mimeType: string) => {
      downloadCalled = true;
      downloadContent = content;
      downloadFilename = filename;
      downloadMimeType = mimeType;
    };
    
    const downloadButton = container.querySelector('#export-download-button') as HTMLButtonElement;
    downloadButton.click();
    
    expect(downloadCalled).toBe(true);
    expect(downloadFilename).toBe('test-palette.txt');
    expect(downloadMimeType).toBe('text/plain');
    expect(downloadContent).toContain('#FF5733');
    expect(downloadContent).toContain('#33FF57');
    expect(downloadContent).toContain('#3357FF');
    
    // Restore original method
    exportService.downloadFile = originalDownloadFile;
  });
});
