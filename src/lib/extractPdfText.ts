import type { ParsedPdfDocument, PdfPageText } from '@/types/pdf';

export async function extractPdfText(file: File): Promise<ParsedPdfDocument> {
  const pdfjsLib = await import('pdfjs-dist');

  if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages: PdfPageText[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    pages.push({
      pageNumber: pageNum,
      text: pageText,
    });
  }

  const hasAnyText = pages.some((p) => p.text.length > 0);
  if (!hasAnyText) {
    throw new Error(
      'No extractable text found in this PDF. It may be a scanned image PDF.',
    );
  }

  return {
    fileName: file.name,
    pageCount: pdf.numPages,
    pages,
  };
}