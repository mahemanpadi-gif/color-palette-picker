import { Palette } from './types';

/**
 * Service for exporting palettes in various formats
 */
export class ExportService {
  /**
   * Export a palette as JSON format
   * @param palette - The palette to export
   * @returns JSON string representation of the palette
   */
  exportAsJson(palette: Palette): string {
    return JSON.stringify(palette, null, 2);
  }

  /**
   * Export a palette as CSS custom properties
   * @param palette - The palette to export
   * @returns CSS string with custom properties for each color
   */
  exportAsCss(palette: Palette): string {
    const cssLines: string[] = [':root {'];
    
    palette.colors.forEach((color, index) => {
      const varName = `--color-${index + 1}`;
      cssLines.push(`  ${varName}: ${color.hex};`);
    });
    
    cssLines.push('}');
    return cssLines.join('\n');
  }

  /**
   * Export a palette as a plain text list of hexadecimal color codes
   * @param palette - The palette to export
   * @returns Plain text string with one hex code per line
   */
  exportAsHexList(palette: Palette): string {
    return palette.colors.map(color => color.hex).join('\n');
  }

  /**
   * Trigger a file download in the browser
   * @param content - The content to download
   * @param filename - The name of the file to download
   * @param mimeType - The MIME type of the file
   */
  downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
