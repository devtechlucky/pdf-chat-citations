'use client';

import { useEffect, useRef } from 'react';
import type { Citation, ParsedPdfDocument } from '@/types/pdf';

interface PageViewerProps {
  document: ParsedPdfDocument;
  activePage: number;
  activeCitation: Citation | null;
  onPageChange: (page: number) => void;
}

function renderHighlightedText(
  text: string,
  quote: string | undefined,
  markRef: React.RefObject<HTMLElement | null>,
) {
  if (!quote || !quote.trim()) return text;

  const normalizedQuote = quote.replace(/\s+/g, ' ').trim();
  const lowerText = text.toLowerCase();
  const lowerQuote = normalizedQuote.toLowerCase();
  const matchIndex = lowerText.indexOf(lowerQuote);

  if (matchIndex === -1) return text;

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + normalizedQuote.length);
  const after = text.slice(matchIndex + normalizedQuote.length);

  return (
    <>
      {before}
      <mark
        ref={markRef}
        className="rounded bg-amber-200 px-1 py-0.5 font-medium text-neutral-900"
      >
        {match}
      </mark>
      {after}
    </>
  );
}

export function PageViewer({
  document,
  activePage,
  activeCitation,
  onPageChange,
}: PageViewerProps) {
  const markRef = useRef<HTMLElement | null>(null);

  const pageData = document.pages.find((p) => p.pageNumber === activePage);
  const highlightQuote =
    activeCitation && activeCitation.pageNumber === activePage
      ? activeCitation.quote
      : undefined;

  useEffect(() => {
    if (!highlightQuote) return;

    const frame = requestAnimationFrame(() => {
      markRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [activePage, highlightQuote]);

  return (
    <section className="flex h-[520px] flex-col rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
        <h2 className="text-sm font-semibold text-neutral-800">
          Page {activePage} of {document.pageCount}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activePage <= 1}
            onClick={() => onPageChange(activePage - 1)}
            className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={activePage >= document.pageCount}
            onClick={() => onPageChange(activePage + 1)}
            className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 text-sm leading-relaxed text-neutral-700">
        {pageData?.text ? (
          <p className="whitespace-pre-wrap">
            {renderHighlightedText(pageData.text, highlightQuote, markRef)}
          </p>
        ) : (
          <p className="text-neutral-400">No text on page {activePage}.</p>
        )}
      </div>
    </section>
  );
}