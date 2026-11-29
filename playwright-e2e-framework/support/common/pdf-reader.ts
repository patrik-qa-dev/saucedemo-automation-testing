import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

/**
 * A tiny PDF text reader for the "Generate PDF order" receipt – no extra npm dependency.
 *
 * The receipt is created in the browser. Its page content is stored in zlib-compressed ("FlateDecode")
 * streams, and every text line is a `[<hex> … <hex>] TJ` operator. We unzip the streams and decode
 * the hex strings, so the result is one string per text line, e.g. ['Swag Labs', 'Order Receipt', …].
 */
export function readPdfLines(filePath: string): string[] {
  const buffer = readFileSync(filePath);
  const raw = buffer.toString('latin1');
  const lines: string[] = [];

  const streamStart = /stream\r?\n/g;
  let match: RegExpExecArray | null;
  while ((match = streamStart.exec(raw)) !== null) {
    const start = match.index + match[0].length;
    const end = raw.indexOf('endstream', start);
    if (end === -1) break;

    let content: string;
    try {
      content = inflateSync(buffer.subarray(start, end)).toString('latin1');
    } catch {
      continue; // not a compressed text stream (e.g. a font or an image)
    }

    for (const textOperator of content.matchAll(/\[(.*?)\]\s*TJ/g)) {
      const hexParts = [...(textOperator[1] ?? '').matchAll(/<([0-9a-fA-F]*)>/g)];
      const line = hexParts.map((part) => Buffer.from(part[1] ?? '', 'hex').toString('latin1')).join('');
      if (line.trim()) lines.push(line.trim());
    }
  }
  return lines;
}
