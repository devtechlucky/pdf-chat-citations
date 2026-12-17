export interface PdfPageText {
  pageNumber: number;
  text: string;
}

export interface ParsedPdfDocument {
  fileName: string;
  pageCount: number;
  pages: PdfPageText[];
}

export interface Citation {
  pageNumber: number;
  quote: string;
}

export interface ChatResponsePayload {
  answer: string;
  citations: Citation[];
}