import { useRef, useEffect } from 'react';

// ─── Pure Canvas Barcode Renderer (Code 128-like) ─────────────────────────────
// No external dependencies - renders barcode directly via canvas

const CODE128_PATTERNS = {
  '0': '11011001100', '1': '11001101100', '2': '11001100110',
  '3': '10010011000', '4': '10010001100', '5': '10001001100',
  '6': '10011001000', '7': '10011000100', '8': '10001100100',
  '9': '11001001000', 'A': '11110101110', 'B': '11010000100',
  'C': '11010010000', 'D': '11010011100', 'E': '11000101000',
  'F': '11001010000', 'G': '11110100010', 'H': '11000100010',
  'I': '10100110000', 'J': '10100001100', 'K': '10010110000',
  'L': '10010000110', 'M': '10000101100', 'N': '10000100110',
  'O': '10110010000', 'P': '10110000100', 'Q': '10011010000',
  'R': '10011000010', 'S': '10000110100', 'T': '10000110010',
  'U': '11010010000', 'V': '11000010010', 'W': '11001000010',
  'X': '11110001010', 'Y': '10100111100', 'Z': '10001011110',
  '-': '10100011110', ' ': '11000010010',
  START: '11010000100',
  STOP: '1100011101011',
};

function textToBarPattern(text) {
  let pattern = CODE128_PATTERNS.START;
  for (const char of text.toUpperCase()) {
    pattern += (CODE128_PATTERNS[char] || CODE128_PATTERNS['0']);
  }
  pattern += CODE128_PATTERNS.STOP;
  return pattern;
}

export default function BarcodeCanvas({ value, width = 220, height = 70, color = '#0F172A', background = '#FFFFFF', showText = true, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    const pattern = textToBarPattern(value);
    const barHeight = showText ? height - 22 : height - 8;
    const totalBars = pattern.length;
    const barWidth = Math.max((width - 20) / totalBars, 1);
    const startX = (width - totalBars * barWidth) / 2;

    // Draw bars
    ctx.fillStyle = color;
    for (let i = 0; i < totalBars; i++) {
      if (pattern[i] === '1') {
        ctx.fillRect(startX + i * barWidth, 4, barWidth, barHeight);
      }
    }

    // Draw text
    if (showText) {
      ctx.fillStyle = color;
      ctx.font = `600 11px 'Inter', 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(value, width / 2, height - 3);
    }
  }, [value, width, height, color, background, showText]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        borderRadius: 8,
        display: 'block',
      }}
    />
  );
}
