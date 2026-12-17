import { call } from './bridge';
import type { PromptDocument } from './attachments';
import { extractPdfText } from './pdf';

type DocumentContent = Omit<PromptDocument, 'kind' | 'id'>;
const MAX_INLINE_TEXT = 32 * 1024;
const MAX_PDF_BYTES = 64 * 1024 * 1024; // Same as the native document reader.

async function pdfDocument(path: string, name: string, bytes: ArrayBuffer): Promise<DocumentContent> {
  // PDF.js transfers the buffer to its worker during extraction.
  const size = bytes.byteLength;
  const content = await extractPdfText(new Uint8Array(bytes), MAX_INLINE_TEXT);
  return { path, name, size, ...content, method: 'pdf' };
}

export async function readDocumentPath(path: string, localPdf: boolean): Promise<DocumentContent> {
  if (!localPdf) return call<DocumentContent>('read_document', { path });
  const bytes = await call<ArrayBuffer>('read_prompt_pdf', { path });
  return pdfDocument(path, path.split(/[\\/]/).pop() || path, bytes);
}

export async function readDocumentFile(file: File, pdf: boolean): Promise<DocumentContent> {
  if (pdf) {
    if (file.size > MAX_PDF_BYTES) throw new Error('This PDF is larger than 64 MB.');
    const name = file.name || 'Pasted PDF.pdf';
    return pdfDocument(name, name, await file.arrayBuffer());
  }
  // A UTF-8 character is at most four bytes. A pasted binary can be gigabytes.
  const text = (await file.slice(0, (MAX_INLINE_TEXT + 1) * 4).text()).slice(0, MAX_INLINE_TEXT + 1);
  const binary = text.includes('\0') || (text.match(/\uFFFD/g)?.length ?? 0) > text.length * 0.01;
  if (!text.trim() || binary) throw new Error(`${file.name} is not a text document. Attach it with the picker instead.`);
  return { path: file.name, name: file.name, size: file.size, text: text.slice(0, MAX_INLINE_TEXT), truncated: text.length > MAX_INLINE_TEXT, method: 'text' };
}
