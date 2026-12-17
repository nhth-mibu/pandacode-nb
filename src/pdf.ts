export async function openPdf(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).href;
  return pdfjs.getDocument({ data: bytes, enableXfa: false });
}

export async function extractPdfText(bytes: Uint8Array, maxBytes: number): Promise<{ text: string; truncated: boolean }> {
  const task = await openPdf(bytes);
  const budget = new Uint8Array(maxBytes);
  const encoder = new TextEncoder();
  let text = '';
  let used = 0;
  let truncated = false;
  function append(value: string) {
    if (!text) value = value.trimStart();
    const { read, written } = encoder.encodeInto(value, budget.subarray(used));
    text += value.slice(0, read);
    used += written;
    truncated = read < value.length;
  }
  try {
    const document = await task.promise;
    for (let number = 1; number <= document.numPages && !truncated; number++) {
      const page = await document.getPage(number);
      const reader = page.streamTextContent().getReader();
      try {
        while (!truncated) {
          const { value, done } = await reader.read();
          if (done) break;
          for (const item of value.items) {
            if (!('str' in item)) continue;
            append(item.hasEOL ? item.str + '\n' : item.str);
            if (truncated) break;
          }
        }
      } finally {
        if (truncated) await reader.cancel();
        reader.releaseLock();
        page.cleanup();
      }
      if (!truncated && text && number < document.numPages) append('\n\n');
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'PasswordException') throw new Error('Unlock this PDF before attaching it.');
    throw new Error('Could not read this PDF. It may be damaged.');
  } finally {
    await task.destroy();
  }
  if (!text.trim()) throw new Error('This PDF has no readable text. Attach an OCR or text export.');
  return { text: text.trim(), truncated };
}
