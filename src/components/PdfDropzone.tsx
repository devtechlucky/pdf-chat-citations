'use client';

import { useRef, useState } from 'react';
import { FileText, UploadCloud, AlertCircle, CheckCircle2 } from 'lucide-react';
import { extractPdfText } from '@/lib/extractPdfText';
import type { ParsedPdfDocument } from '@/types/pdf';

interface PdfDropzoneProps {
  document: ParsedPdfDocument | null;
  onDocumentLoaded: (doc: ParsedPdfDocument) => void;
}

const MAX_FILE_SIZE_MB = 15;

export function PdfDropzone({ document, onDocumentLoaded }: PdfDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a valid PDF file (.pdf).');
      return;
    }

    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_FILE_SIZE_MB) {
      setError(`File is too large. Please keep PDFs under ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    try {
      setIsParsing(true);
      const parsed = await extractPdfText(file);
      onDocumentLoaded(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read that PDF. Please try another file.',
      );
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const droppedFile = e.dataTransfer.files?.[0];
          void handleFile(droppedFile);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? 'border-blue-500 bg-blue-50/70'
            : 'border-neutral-300 bg-white hover:border-neutral-400 hover:bg-neutral-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <UploadCloud className="h-9 w-9 text-neutral-600" />
        <p className="mt-3 text-sm font-medium text-neutral-900">
          {isParsing
            ? 'Extracting text from PDF...'
            : 'Drag and drop a PDF here, or click to browse'}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Text-based PDFs up to {MAX_FILE_SIZE_MB} MB
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {document && !isParsing && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <FileText className="h-4 w-4 shrink-0 text-emerald-700" />
            <span className="truncate font-medium">{document.fileName}</span>
          </div>
          <span className="ml-3 shrink-0 text-xs font-medium text-emerald-700">
            {document.pageCount} {document.pageCount === 1 ? 'page' : 'pages'} ready
          </span>
        </div>
      )}
    </div>
  );
}