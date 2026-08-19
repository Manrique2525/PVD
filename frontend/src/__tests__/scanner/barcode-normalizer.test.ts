import { describe, it, expect } from 'vitest'
import { normalizeBarcode, isValidBarcodeLength } from '@/scanner/barcode-normalizer'

describe('normalizeBarcode', () => {
  it('trims whitespace', () => {
    expect(normalizeBarcode('  7501020526013  ')).toBe('7501020526013')
  })

  it('trims leading and trailing spaces', () => {
    expect(normalizeBarcode('  ABC123  ')).toBe('ABC123')
  })

  it('preserves leading zeros', () => {
    expect(normalizeBarcode('0012345678901')).toBe('0012345678901')
  })

  it('does not convert to number', () => {
    const result = normalizeBarcode('7501020526013')
    expect(typeof result).toBe('string')
    expect(result).toBe('7501020526013')
  })

  it('handles empty string', () => {
    expect(normalizeBarcode('')).toBe('')
  })

  it('handles string with only spaces', () => {
    expect(normalizeBarcode('   ')).toBe('')
  })

  it('handles mixed whitespace characters', () => {
    expect(normalizeBarcode(' \t 7501020526013 \n ')).toBe('7501020526013')
  })

  it('preserves internal characters', () => {
    expect(normalizeBarcode('ABC-123')).toBe('ABC-123')
  })

  it('handles EAN-13 format', () => {
    expect(normalizeBarcode('7501020526013')).toBe('7501020526013')
  })

  it('handles UPC-A format', () => {
    expect(normalizeBarcode('012345678905')).toBe('012345678905')
  })

  it('handles EAN-8 format', () => {
    expect(normalizeBarcode('97802011')).toBe('97802011')
  })

  it('handles Code 128 format', () => {
    expect(normalizeBarcode('PROD-001')).toBe('PROD-001')
  })
})

describe('isValidBarcodeLength', () => {
  it('accepts minimum length (4)', () => {
    expect(isValidBarcodeLength('1234')).toBe(true)
  })

  it('accepts maximum length (30)', () => {
    expect(isValidBarcodeLength('1'.repeat(30))).toBe(true)
  })

  it('rejects too short (< 4)', () => {
    expect(isValidBarcodeLength('123')).toBe(false)
    expect(isValidBarcodeLength('')).toBe(false)
  })

  it('rejects too long (> 30)', () => {
    expect(isValidBarcodeLength('1'.repeat(31))).toBe(false)
  })

  it('accepts typical EAN-13 length', () => {
    expect(isValidBarcodeLength('7501020526013')).toBe(true)
  })

  it('accepts typical UPC-A length', () => {
    expect(isValidBarcodeLength('012345678905')).toBe(true)
  })

  it('accepts typical Code 128 length', () => {
    expect(isValidBarcodeLength('ABC-DEF-123')).toBe(true)
  })
})
