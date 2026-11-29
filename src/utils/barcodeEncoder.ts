// Spec-compliant Code128B, EAN-13, and UPC-A bit-pattern encoders (pure client-side)

const CODE128_PATTERNS = [
  '11011001100', '11001101100', '11001100110', '10010011000', '10010001100',
  '10001001100', '10011001000', '10011000100', '10001100100', '11001001000',
  '11001000100', '11000100100', '10110011100', '10011011100', '10011001110',
  '10111001100', '10011101100', '10011100110', '11001110010', '11001011100',
  '11001001110', '11011100100', '11001110100', '11101101110', '11101001100',
  '11100101100', '11100100110', '11101100100', '11100110100', '11100110010',
  '11011011000', '11011000110', '11000110110', '10100011000', '10001011000',
  '10001000110', '10110001000', '10001101000', '10001100010', '11010001000',
  '11000101000', '11000100010', '10110111000', '10110001110', '10001101110',
  '10111011000', '10111000110', '10001110110', '11101110110', '11010001110',
  '11000101110', '11011101000', '11011100010', '11011101110', '11101011000',
  '11101000110', '11100010110', '11101101000', '11101100010', '11100011010',
  '11101111010', '11001000010', '11110001010', '10100110000', '10100001100',
  '10010110000', '10010000110', '10000101100', '10000100110', '10110010000',
  '10110000100', '10011010000', '10011000010', '10000110100', '10000110010',
  '11000010010', '11001010000', '11110111010', '11000010100', '10001111010',
  '10100111100', '10010111100', '10010011110', '10111100100', '10011110100',
  '10011110010', '11110100100', '11110010100', '11110010010', '11011011110',
  '11011110110', '11110110110', '10101111000', '10100011110', '10001011110',
  '10111101000', '10111100010', '11110101000', '11110100010', '10111011110',
  '10111101110', '11101011110', '11110101110', '11010000100', '11010010000',
  '11010011100', '1100011101011',
];

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const EAN13_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPCA';

export interface EncodedBarcode {
  bits: string;
  displayText: string;
}

export function encodeCode128B(input: string): EncodedBarcode {
  if (!input) throw new Error('Enter at least 1 ASCII character for Code 128.');
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code < 32 || code > 126) {
      throw new Error('Code 128B supports printable ASCII characters (space through ~).');
    }
  }
  const startCode = 104; // Start B
  let checksum = startCode;
  const parts = [CODE128_PATTERNS[startCode]];
  for (let i = 0; i < input.length; i++) {
    const val = input.charCodeAt(i) - 32;
    checksum += val * (i + 1);
    parts.push(CODE128_PATTERNS[val]);
  }
  const checkVal = checksum % 103;
  parts.push(CODE128_PATTERNS[checkVal]);
  parts.push(CODE128_PATTERNS[106]); // Stop
  return { bits: parts.join(''), displayText: input };
}

function calcEanUpcCheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = Number(digits12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeEan13(raw: string): EncodedBarcode {
  const clean = raw.replace(/\s+/g, '');
  if (!/^\d{12,13}$/.test(clean)) {
    throw new Error('EAN-13 requires 12 digits (check digit auto-added) or 13 digits.');
  }
  const expected = calcEanUpcCheckDigit(clean.slice(0, 12));
  if (clean.length === 13 && Number(clean[12]) !== expected) {
    throw new Error(`Invalid EAN-13 check digit. Expected ${expected} as the 13th digit.`);
  }
  const full = clean.length === 12 ? `${clean}${expected}` : clean;
  const parity = EAN13_PARITY[Number(full[0])];
  let bits = '101'; // Left guard
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i]);
    bits += parity[i - 1] === 'L' ? EAN_L[d] : EAN_G[d];
  }
  bits += '01010'; // Center guard
  for (let i = 7; i <= 12; i++) {
    bits += EAN_R[Number(full[i])];
  }
  bits += '101'; // Right guard
  return { bits, displayText: full };
}

export function encodeUpcA(raw: string): EncodedBarcode {
  const clean = raw.replace(/\s+/g, '');
  if (!/^\d{11,12}$/.test(clean)) {
    throw new Error('UPC-A requires 11 digits (check digit auto-added) or 12 digits.');
  }
  // UPC-A is equivalent to EAN-13 with leading '0'
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    const d = Number(clean[i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  const expected = (10 - (sum % 10)) % 10;
  if (clean.length === 12 && Number(clean[11]) !== expected) {
    throw new Error(`Invalid UPC-A check digit. Expected ${expected} as the 12th digit.`);
  }
  const full = clean.length === 11 ? `${clean}${expected}` : clean;
  let bits = '101';
  for (let i = 0; i < 6; i++) {
    bits += EAN_L[Number(full[i])];
  }
  bits += '01010';
  for (let i = 6; i < 12; i++) {
    bits += EAN_R[Number(full[i])];
  }
  bits += '101';
  return { bits, displayText: full };
}

export function encodeBarcode(format: BarcodeFormat, value: string): EncodedBarcode {
  if (format === 'EAN13') return encodeEan13(value);
  if (format === 'UPCA') return encodeUpcA(value);
  return encodeCode128B(value);
}
