import { describe, it, expect } from 'vitest';
import { ColorConverter } from '../../src/ColorConverter';

describe('ColorConverter', () => {
  const converter = new ColorConverter();

  describe('hexToRgb', () => {
    it('should convert #FF0000 to rgb(255, 0, 0)', () => {
      const result = converter.hexToRgb('#FF0000');
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should convert #00FF00 to rgb(0, 255, 0)', () => {
      const result = converter.hexToRgb('#00FF00');
      expect(result).toEqual({ r: 0, g: 255, b: 0 });
    });

    it('should convert #0000FF to rgb(0, 0, 255)', () => {
      const result = converter.hexToRgb('#0000FF');
      expect(result).toEqual({ r: 0, g: 0, b: 255 });
    });

    it('should convert black #000000 to rgb(0, 0, 0)', () => {
      const result = converter.hexToRgb('#000000');
      expect(result).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should convert white #FFFFFF to rgb(255, 255, 255)', () => {
      const result = converter.hexToRgb('#FFFFFF');
      expect(result).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('should convert gray #808080 to rgb(128, 128, 128)', () => {
      const result = converter.hexToRgb('#808080');
      expect(result).toEqual({ r: 128, g: 128, b: 128 });
    });

    it('should handle 3-digit hex codes', () => {
      const result = converter.hexToRgb('#F00');
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should handle hex codes without # prefix', () => {
      const result = converter.hexToRgb('FF0000');
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert rgb(255, 0, 0) to #FF0000', () => {
      const result = converter.rgbToHex({ r: 255, g: 0, b: 0 });
      expect(result).toBe('#FF0000');
    });

    it('should convert rgb(0, 255, 0) to #00FF00', () => {
      const result = converter.rgbToHex({ r: 0, g: 255, b: 0 });
      expect(result).toBe('#00FF00');
    });

    it('should convert rgb(0, 0, 255) to #0000FF', () => {
      const result = converter.rgbToHex({ r: 0, g: 0, b: 255 });
      expect(result).toBe('#0000FF');
    });

    it('should convert black rgb(0, 0, 0) to #000000', () => {
      const result = converter.rgbToHex({ r: 0, g: 0, b: 0 });
      expect(result).toBe('#000000');
    });

    it('should convert white rgb(255, 255, 255) to #FFFFFF', () => {
      const result = converter.rgbToHex({ r: 255, g: 255, b: 255 });
      expect(result).toBe('#FFFFFF');
    });

    it('should convert gray rgb(128, 128, 128) to #808080', () => {
      const result = converter.rgbToHex({ r: 128, g: 128, b: 128 });
      expect(result).toBe('#808080');
    });
  });

  describe('rgbToHsl', () => {
    it('should convert red rgb(255, 0, 0) to hsl(0, 100, 50)', () => {
      const result = converter.rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(result).toEqual({ h: 0, s: 100, l: 50 });
    });

    it('should convert green rgb(0, 255, 0) to hsl(120, 100, 50)', () => {
      const result = converter.rgbToHsl({ r: 0, g: 255, b: 0 });
      expect(result).toEqual({ h: 120, s: 100, l: 50 });
    });

    it('should convert blue rgb(0, 0, 255) to hsl(240, 100, 50)', () => {
      const result = converter.rgbToHsl({ r: 0, g: 0, b: 255 });
      expect(result).toEqual({ h: 240, s: 100, l: 50 });
    });

    it('should convert black rgb(0, 0, 0) to hsl(0, 0, 0)', () => {
      const result = converter.rgbToHsl({ r: 0, g: 0, b: 0 });
      expect(result).toEqual({ h: 0, s: 0, l: 0 });
    });

    it('should convert white rgb(255, 255, 255) to hsl(0, 0, 100)', () => {
      const result = converter.rgbToHsl({ r: 255, g: 255, b: 255 });
      expect(result).toEqual({ h: 0, s: 0, l: 100 });
    });

    it('should convert gray rgb(128, 128, 128) to hsl(0, 0, 50)', () => {
      const result = converter.rgbToHsl({ r: 128, g: 128, b: 128 });
      expect(result).toEqual({ h: 0, s: 0, l: 50 });
    });
  });

  describe('hslToRgb', () => {
    it('should convert hsl(0, 100, 50) to red rgb(255, 0, 0)', () => {
      const result = converter.hslToRgb({ h: 0, s: 100, l: 50 });
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should convert hsl(120, 100, 50) to green rgb(0, 255, 0)', () => {
      const result = converter.hslToRgb({ h: 120, s: 100, l: 50 });
      expect(result).toEqual({ r: 0, g: 255, b: 0 });
    });

    it('should convert hsl(240, 100, 50) to blue rgb(0, 0, 255)', () => {
      const result = converter.hslToRgb({ h: 240, s: 100, l: 50 });
      expect(result).toEqual({ r: 0, g: 0, b: 255 });
    });

    it('should convert black hsl(0, 0, 0) to rgb(0, 0, 0)', () => {
      const result = converter.hslToRgb({ h: 0, s: 0, l: 0 });
      expect(result).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should convert white hsl(0, 0, 100) to rgb(255, 255, 255)', () => {
      const result = converter.hslToRgb({ h: 0, s: 0, l: 100 });
      expect(result).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('should convert gray hsl(0, 0, 50) to rgb(128, 128, 128)', () => {
      const result = converter.hslToRgb({ h: 0, s: 0, l: 50 });
      expect(result).toEqual({ r: 128, g: 128, b: 128 });
    });
  });

  describe('hexToHsl', () => {
    it('should convert #FF0000 to hsl(0, 100, 50)', () => {
      const result = converter.hexToHsl('#FF0000');
      expect(result).toEqual({ h: 0, s: 100, l: 50 });
    });

    it('should convert black #000000 to hsl(0, 0, 0)', () => {
      const result = converter.hexToHsl('#000000');
      expect(result).toEqual({ h: 0, s: 0, l: 0 });
    });

    it('should convert white #FFFFFF to hsl(0, 0, 100)', () => {
      const result = converter.hexToHsl('#FFFFFF');
      expect(result).toEqual({ h: 0, s: 0, l: 100 });
    });

    it('should convert gray #808080 to hsl(0, 0, 50)', () => {
      const result = converter.hexToHsl('#808080');
      expect(result).toEqual({ h: 0, s: 0, l: 50 });
    });
  });

  describe('hslToHex', () => {
    it('should convert hsl(0, 100, 50) to #FF0000', () => {
      const result = converter.hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert black hsl(0, 0, 0) to #000000', () => {
      const result = converter.hslToHex({ h: 0, s: 0, l: 0 });
      expect(result).toBe('#000000');
    });

    it('should convert white hsl(0, 0, 100) to #FFFFFF', () => {
      const result = converter.hslToHex({ h: 0, s: 0, l: 100 });
      expect(result).toBe('#FFFFFF');
    });

    it('should convert gray hsl(0, 0, 50) to #808080', () => {
      const result = converter.hslToHex({ h: 0, s: 0, l: 50 });
      expect(result).toBe('#808080');
    });
  });
});
