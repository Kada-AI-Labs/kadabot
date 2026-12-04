import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { deflateSync, inflateSync } from 'node:zlib';

// No renderer dependency: rasterize Kada's existing rect/ellipse/orthogonal-path SVG.
// --input accepts a pre-rendered, non-interlaced 8-bit RGB/RGBA PNG instead.
const output = new URL('../desktop/windows/', import.meta.url);
const signature = Buffer.from('89504e470d0a1a0a', 'hex');
const sizes = [16, 24, 32, 48, 64, 128, 256];
const crcTable = Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(name, data) {
  const body = Buffer.concat([Buffer.from(name), data]);
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length);
  body.copy(result, 4);
  result.writeUInt32BE(crc32(body), result.length - 4);
  return result;
}

function png(size, pixels) {
  assert.equal(pixels.length, size * size * 4);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) pixels.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

function paeth(a, b, c) {
  const p = a + b - c, da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
  return da <= db && da <= dc ? a : db <= dc ? b : c;
}

function readPng(bytes) {
  assert.ok(bytes.subarray(0, 8).equals(signature), 'Input must be a PNG.');
  let header, ended = false;
  const compressed = [];
  for (let offset = 8; offset < bytes.length;) {
    assert.ok(offset + 12 <= bytes.length, 'Truncated PNG chunk.');
    const length = bytes.readUInt32BE(offset), end = offset + 12 + length;
    assert.ok(end <= bytes.length, 'Truncated PNG data.');
    const name = bytes.toString('ascii', offset + 4, offset + 8), data = bytes.subarray(offset + 8, end - 4);
    assert.equal(crc32(bytes.subarray(offset + 4, end - 4)), bytes.readUInt32BE(end - 4), 'PNG CRC mismatch.');
    if (name === 'IHDR') { assert.equal(length, 13); header = data; }
    if (name === 'IDAT') compressed.push(data);
    if (name === 'IEND') { ended = true; break; }
    offset = end;
  }
  assert.ok(header && ended && compressed.length, 'PNG must contain IHDR, IDAT and IEND.');
  const width = header.readUInt32BE(0), height = header.readUInt32BE(4);
  assert.ok(width === height && width >= 256 && width <= 4096, 'Use a square PNG from 256 to 4096 pixels.');
  assert.ok(header[8] === 8 && [2, 6].includes(header[9]) && header[10] === 0 && header[11] === 0 && header[12] === 0,
    'Use non-interlaced 8-bit RGB or RGBA PNG (no indexed palette).');
  const channels = header[9] === 6 ? 4 : 3, stride = width * channels;
  const raw = inflateSync(Buffer.concat(compressed), { maxOutputLength: (stride + 1) * height });
  assert.equal(raw.length, (stride + 1) * height);
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    assert.ok(filter <= 4, 'Unknown PNG scanline filter.');
    for (let x = 0; x < stride; x++) {
      const index = y * stride + x, left = x >= channels ? pixels[index - channels] : 0;
      const above = y ? pixels[index - stride] : 0, corner = y && x >= channels ? pixels[index - stride - channels] : 0;
      const prediction = [0, left, above, Math.floor((left + above) / 2), paeth(left, above, corner)][filter];
      pixels[index] = (raw[y * (stride + 1) + 1 + x] + prediction) & 255;
    }
  }
  return (x, y) => {
    const index = (Math.min(height - 1, Math.floor(y * height)) * width + Math.min(width - 1, Math.floor(x * width))) * channels;
    const alpha = channels === 4 ? pixels[index + 3] / 255 : 1;
    return [pixels[index] * alpha, pixels[index + 1] * alpha, pixels[index + 2] * alpha, alpha];
  };
}

function attributes(text) {
  return Object.fromEntries([...text.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
}

function color(value) {
  assert.match(value, /^#[0-9a-f]{6}$/i, 'The Kada SVG renderer supports six-digit hex colors.');
  return [1, 3, 5].map(start => parseInt(value.slice(start, start + 2), 16));
}

function polygon(data) {
  const tokens = data.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [], points = [];
  let x = 0, y = 0, command;
  for (let i = 0; i < tokens.length;) {
    if (/^[A-Za-z]$/.test(tokens[i])) command = tokens[i++];
    if (command === 'Z') { assert.equal(i, tokens.length); break; }
    assert.ok(['M', 'L', 'H', 'V'].includes(command), 'SVG path changed: use --input with a rendered PNG for other path commands.');
    const number = () => { const value = Number(tokens[i++]); assert.ok(Number.isFinite(value)); return value; };
    if (command === 'M' || command === 'L') { x = number(); y = number(); command = 'L'; }
    else if (command === 'H') x = number();
    else y = number();
    points.push([x, y]);
  }
  assert.ok(points.length >= 3 && command === 'Z', 'Expected a closed Kada SVG polygon.');
  return points;
}

function inPolygon(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function onStroke(points, x, y, radius) {
  return points.some(([ax, ay], index) => {
    const [bx, by] = points[(index + 1) % points.length], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= radius;
  });
}

function readSvg(source) {
  const gradients = new Map();
  for (const [, text, body] of source.matchAll(/<linearGradient\b([^>]*)>([\s\S]*?)<\/linearGradient>/g)) {
    const a = attributes(text), stops = [...body.matchAll(/<stop\b([^>]*)\/?\s*>/g)].map(([, stop]) => attributes(stop));
    assert.ok(a.x2 === '0' && a.y2 === '1' && stops.length === 2 && (stops[0].offset ?? '0') === '0' && stops[1].offset === '1',
      'SVG gradient changed: provide a rendered PNG with --input.');
    gradients.set(a.id, stops.map(stop => color(stop['stop-color'])));
  }
  const stack = [{ fill: '#000000' }], shapes = [];
  let viewBox;
  for (const [, closing, name, text] of source.replace(/<defs>[\s\S]*?<\/defs>/g, '').matchAll(/<(\/?)([A-Za-z]+)\b([^>]*)>/g)) {
    assert.ok(['svg', 'g', 'rect', 'ellipse', 'path'].includes(name), `Unsupported SVG element: ${name}; use --input.`);
    if (closing) { if (name === 'svg' || name === 'g') stack.pop(); continue; }
    const a = { ...stack.at(-1), ...attributes(text) };
    assert.ok(!a.transform && !a.style, 'SVG transforms/styles need a pre-rendered --input PNG.');
    if (name === 'svg') { viewBox = a.viewBox.split(/\s+/).map(Number); stack.push(a); continue; }
    if (name === 'g') { stack.push(a); continue; }
    let bounds, contains, points;
    if (name === 'path') {
      points = polygon(a.d);
      const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
      bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      contains = (x, y) => inPolygon(points, x, y);
    } else if (name === 'ellipse') {
      const cx = Number(a.cx), cy = Number(a.cy), rx = Number(a.rx), ry = Number(a.ry);
      bounds = [cx - rx, cy - ry, cx + rx, cy + ry];
      contains = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    } else {
      const x = Number(a.x ?? 0), y = Number(a.y ?? 0), width = Number(a.width), height = Number(a.height);
      const rx = Math.min(Number(a.rx ?? 0), width / 2), ry = Math.min(Number(a.ry ?? a.rx ?? 0), height / 2);
      bounds = [x, y, x + width, y + height];
      contains = (px, py) => {
        if (px < x || px > x + width || py < y || py > y + height) return false;
        if (!rx || !ry) return true;
        const dx = px - Math.max(x + rx, Math.min(x + width - rx, px));
        const dy = py - Math.max(y + ry, Math.min(y + height - ry, py));
        return (dx / rx) ** 2 + (dy / ry) ** 2 <= 1;
      };
    }
    const gradientId = /^url\(#([^)]+)\)$/.exec(a.fill)?.[1];
    const gradient = gradientId ? gradients.get(gradientId) : undefined;
    assert.ok(!gradientId || gradient, `Missing SVG gradient: ${gradientId}`);
    const fill = gradient ? undefined : a.fill === 'none' ? undefined : color(a.fill);
    const stroke = a.stroke && a.stroke !== 'none' ? color(a.stroke) : undefined;
    assert.ok(!stroke || points, 'Use --input for strokes on other SVG primitives.');
    shapes.push({ bounds, contains, points, fill, gradient, stroke, radius: Number(a['stroke-width'] ?? 1) / 2, alpha: Number(a.opacity ?? 1) });
  }
  assert.ok(viewBox?.length === 4 && viewBox.every(Number.isFinite) && viewBox[2] > 0 && viewBox[2] === viewBox[3] && shapes.length);
  return (u, v) => {
    const x = viewBox[0] + u * viewBox[2], y = viewBox[1] + v * viewBox[3];
    const result = [0, 0, 0, 0];
    for (const shape of shapes) {
      const [left, top, right, bottom] = shape.bounds;
      if (x < left - shape.radius || x > right + shape.radius || y < top - shape.radius || y > bottom + shape.radius) continue;
      let paint;
      if (shape.contains(x, y)) {
        const t = Math.max(0, Math.min(1, (y - top) / (bottom - top)));
        paint = shape.gradient ? shape.gradient[0].map((value, index) => value + (shape.gradient[1][index] - value) * t) : shape.fill;
      }
      if (shape.stroke && onStroke(shape.points, x, y, shape.radius)) paint = shape.stroke;
      if (!paint) continue;
      const alpha = shape.alpha;
      for (let channel = 0; channel < 3; channel++) result[channel] = paint[channel] * alpha + result[channel] * (1 - alpha);
      result[3] = alpha + result[3] * (1 - alpha);
    }
    return result;
  };
}

function render(size, sample) {
  const pixels = Buffer.alloc(size * size * 4), samples = 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const total = [0, 0, 0, 0];
    for (let sy = 0; sy < samples; sy++) for (let sx = 0; sx < samples; sx++) {
      const point = sample((x + (sx + 0.5) / samples) / size, (y + (sy + 0.5) / samples) / size);
      for (let channel = 0; channel < 4; channel++) total[channel] += point[channel];
    }
    const offset = (y * size + x) * 4;
    for (let channel = 0; channel < 3; channel++) pixels[offset + channel] = total[3] ? Math.round(total[channel] / total[3]) : 0;
    pixels[offset + 3] = Math.round(total[3] * 255 / (samples * samples));
  }
  return png(size, pixels);
}

async function main() {
  const { values } = parseArgs({ options: { input: { type: 'string' }, help: { type: 'boolean' } } });
  if (values.help) { console.log('Usage: node scripts/build-win-icon.mjs [--input=<square-8bit-RGB-or-RGBA.png>]'); return; }
  const sample = values.input ? readPng(await readFile(values.input))
    : readSvg(await readFile(new URL('../docs/brand/kada-icon.svg', import.meta.url), 'utf8'));
  const frames = sizes.map(size => render(size, sample));
  const header = Buffer.alloc(6 + sizes.length * 16);
  header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  frames.forEach((frame, index) => {
    const entry = 6 + index * 16, size = sizes[index];
    assert.equal(frame.readUInt32BE(16), size); assert.equal(frame.readUInt32BE(20), size);
    header[entry] = size === 256 ? 0 : size; header[entry + 1] = header[entry];
    header.writeUInt16LE(1, entry + 4); header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(frame.length, entry + 8); header.writeUInt32LE(offset, entry + 12);
    offset += frame.length;
  });
  const icon = Buffer.concat([header, ...frames]);
  assert.equal(icon.length, offset);
  await mkdir(output, { recursive: true });
  await writeFile(new URL('icon.png', output), frames.at(-1));
  await writeFile(new URL('icon.ico', output), icon);
  console.log(`Generated ${sizes.join('/')}px PNG frames in ${fileURLToPath(new URL('icon.ico', output))}`);
}

main().catch(error => { console.error(`Windows icon generation failed: ${error.message}`); process.exitCode = 1; });
