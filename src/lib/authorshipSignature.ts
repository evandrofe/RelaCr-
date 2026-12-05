/**
 * Invisible Authorship Signature & Digital Watermark
 * Proprietary authorship fingerprint for Versão Alternativa.
 * Completely invisible in UI/print; embedded in DOM metadata, runtime symbols,
 * exported HTML reports, and Excel workbook properties for provenance verification.
 */

export interface AuthorshipDescriptor {
  readonly brand: string;
  readonly product: string;
  readonly signatureId: string;
  readonly checksum: string;
  readonly encodedPayload: string;
}

const BRAND_NAME = 'Versão Alternativa';
const PRODUCT_NAME = 'Relatório de Impulsionamento Meta Ads';
const SIGNATURE_VERSION = 'VA-SIG-1';

// Deterministic FNV-1a 64-bit-like hex digest (two 32-bit lanes) for provenance verification
function computeSignatureDigest(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0').toUpperCase();
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0').toUpperCase();
  return `${p1}-${p2}`;
}

// Encodes ASCII text into invisible zero-width Unicode characters (steganographic watermark)
const ZW_ZERO = '\u200B'; // Zero-width space -> bit 0
const ZW_ONE = '\u200C';  // Zero-width non-joiner -> bit 1
const ZW_SEP = '\u200D';  // Zero-width joiner -> byte boundary
const ZW_GUARD = '\uFEFF'; // BOM guard marker

export function encodeZeroWidthSignature(payload: string): string {
  const bytes: string[] = [];
  for (let i = 0; i < payload.length; i++) {
    const bin = payload.charCodeAt(i).toString(2).padStart(8, '0');
    let encodedByte = '';
    for (let b = 0; b < 8; b++) {
      encodedByte += bin[b] === '1' ? ZW_ONE : ZW_ZERO;
    }
    bytes.push(encodedByte);
  }
  return `${ZW_GUARD}${bytes.join(ZW_SEP)}${ZW_GUARD}`;
}

export function decodeZeroWidthSignature(text: string): string | null {
  const start = text.indexOf(ZW_GUARD);
  if (start === -1) return null;
  const end = text.indexOf(ZW_GUARD, start + 1);
  if (end === -1) return null;

  const body = text.slice(start + 1, end);
  if (!body) return null;

  const chunks = body.split(ZW_SEP);
  let out = '';
  for (const chunk of chunks) {
    if (chunk.length !== 8) return null;
    let bits = '';
    for (let i = 0; i < 8; i++) {
      if (chunk[i] === ZW_ONE) bits += '1';
      else if (chunk[i] === ZW_ZERO) bits += '0';
      else return null;
    }
    out += String.fromCharCode(parseInt(bits, 2));
  }
  return out;
}

function encodeBase64Safe(raw: string): string {
  try {
    if (typeof btoa === 'function') {
      return btoa(unescape(encodeURIComponent(raw)));
    }
  } catch {
    // Fallback below
  }
  // Node / non-DOM fallback
  const g = globalThis as unknown as { Buffer?: { from: (s: string, enc: string) => { toString: (enc: string) => string } } };
  if (g.Buffer) {
    return g.Buffer.from(raw, 'utf8').toString('base64');
  }
  return raw;
}

const CANONICAL_SEED = `${SIGNATURE_VERSION}|${BRAND_NAME}|${PRODUCT_NAME}|6d30b9da-c10a-4c34-a544-2b6b087f42b0`;
const CHECKSUM = computeSignatureDigest(CANONICAL_SEED);
const SIGNATURE_ID = `${SIGNATURE_VERSION}-${CHECKSUM}`;
const RAW_TOKEN_JSON = JSON.stringify({
  v: 1,
  owner: BRAND_NAME,
  app: PRODUCT_NAME,
  sig: SIGNATURE_ID,
});

export const AUTHORSHIP_DESCRIPTOR: AuthorshipDescriptor = Object.freeze({
  brand: BRAND_NAME,
  product: PRODUCT_NAME,
  signatureId: SIGNATURE_ID,
  checksum: CHECKSUM,
  encodedPayload: encodeBase64Safe(RAW_TOKEN_JSON),
});

export const AUTHORSHIP_ZW_WATERMARK = encodeZeroWidthSignature(SIGNATURE_ID);

const SIGNATURE_SYMBOL = Symbol.for('va.authorship.signature');

/**
 * Attaches the invisible authorship signature to the runtime DOM & global symbol table.
 * Completely invisible to end users and zero impact on layout or print output.
 */
export function attachRuntimeAuthorshipSignature(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  try {
    // 1. Non-enumerable frozen runtime symbol (survives bundling & inspection via Symbol.for)
    if (!Object.prototype.hasOwnProperty.call(window, SIGNATURE_SYMBOL)) {
      Object.defineProperty(window, SIGNATURE_SYMBOL, {
        value: Object.freeze({
          ...AUTHORSHIP_DESCRIPTOR,
          verify: () => computeSignatureDigest(CANONICAL_SEED) === CHECKSUM,
        }),
        writable: false,
        enumerable: false,
        configurable: false,
      });
    }

    // 2. Invisible head metadata tags
    const upsertMeta = (name: string, content: string) => {
      let tag = document.head.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMeta('author', AUTHORSHIP_DESCRIPTOR.brand);
    upsertMeta('copyright', `© ${AUTHORSHIP_DESCRIPTOR.brand}`);
    upsertMeta('va-signature', AUTHORSHIP_DESCRIPTOR.signatureId);
    upsertMeta('va-provenance', AUTHORSHIP_DESCRIPTOR.encodedPayload);

    // 3. Invisible HTML comment node with encoded fingerprint + zero-width watermark
    const markerAttr = 'data-va-sig';
    if (!document.documentElement.hasAttribute(markerAttr)) {
      document.documentElement.setAttribute(markerAttr, AUTHORSHIP_DESCRIPTOR.signatureId);
      const comment = document.createComment(
        ` ${AUTHORSHIP_DESCRIPTOR.brand} | ${AUTHORSHIP_DESCRIPTOR.signatureId} ${AUTHORSHIP_ZW_WATERMARK} `
      );
      document.head.appendChild(comment);
    }
  } catch {
    // Fail silently to never disrupt application rendering
  }
}

/**
 * Returns invisible HTML head metadata + steganographic comment for standalone exported web reports.
 */
export function getExportHtmlAuthorshipHead(reportContext: string): string {
  const exportDigest = computeSignatureDigest(`${CANONICAL_SEED}|${reportContext}`);
  const exportId = `${AUTHORSHIP_DESCRIPTOR.signatureId}.${exportDigest.slice(0, 8)}`;
  const zw = encodeZeroWidthSignature(exportId);
  return [
    `<meta name="author" content="${AUTHORSHIP_DESCRIPTOR.brand}">`,
    `<meta name="copyright" content="© ${AUTHORSHIP_DESCRIPTOR.brand}">`,
    `<meta name="va-signature" content="${exportId}">`,
    `<meta name="va-provenance" content="${AUTHORSHIP_DESCRIPTOR.encodedPayload}">`,
    `<!-- ${AUTHORSHIP_DESCRIPTOR.brand} | ${exportId} ${zw} -->`,
  ].join('\n  ');
}

/**
 * Returns an invisible steganographic span (zero visual footprint) for exported HTML bodies.
 */
export function getExportHtmlInvisibleMarker(reportContext: string): string {
  const exportDigest = computeSignatureDigest(`${CANONICAL_SEED}|${reportContext}`);
  const zw = encodeZeroWidthSignature(`${AUTHORSHIP_DESCRIPTOR.signatureId}.${exportDigest.slice(0, 8)}`);
  return `<span aria-hidden="true" data-va-sig="${AUTHORSHIP_DESCRIPTOR.signatureId}" style="position:absolute;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;user-select:none;">${zw}</span>`;
}

/**
 * Applies invisible authorship properties to an ExcelJS workbook's internal metadata (docProps/core.xml).
 */
export function applyExcelAuthorshipMetadata(
  wb: {
    creator?: string;
    lastModifiedBy?: string;
    company?: string;
    subject?: string;
    keywords?: string;
    description?: string;
  },
  reportContext: string
): void {
  const exportDigest = computeSignatureDigest(`${CANONICAL_SEED}|${reportContext}`);
  const exportId = `${AUTHORSHIP_DESCRIPTOR.signatureId}.${exportDigest.slice(0, 8)}`;
  wb.creator = AUTHORSHIP_DESCRIPTOR.brand;
  wb.lastModifiedBy = AUTHORSHIP_DESCRIPTOR.brand;
  wb.company = AUTHORSHIP_DESCRIPTOR.brand;
  wb.subject = `${AUTHORSHIP_DESCRIPTOR.product} • ${reportContext}`;
  wb.keywords = `${AUTHORSHIP_DESCRIPTOR.brand}, ${exportId}`;
  wb.description = `Documento gerado originalmente por ${AUTHORSHIP_DESCRIPTOR.brand} [${exportId}]`;
}
