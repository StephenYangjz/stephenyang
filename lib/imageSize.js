import fs from 'node:fs';
import path from 'node:path';

/**
 * Width and height of a JPEG in /public, read from its header at build time.
 *
 * So the plates can be shaped like their photographs without anyone keeping
 * an aspect ratio in the config by hand: swap a picture and the frame
 * follows. Only the start-of-frame marker is needed, which sits in the
 * first few kilobytes, so nothing is decoded.
 *
 * Returns null for anything it cannot read, and callers fall back to 3:2.
 */
export function jpegSize(publicSrc) {
  try {
    const file = path.join(process.cwd(), 'public', publicSrc);
    const buf = fs.readFileSync(file);
    if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      // SOF0–SOF15 carry the dimensions; C4, C8 and CC are other things.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  } catch {
    /* fall through */
  }
  return null;
}
