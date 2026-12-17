'use client';

import { useState, type FormEvent } from 'react';
import { Send, Loader2, Quote } from 'lucide-react';
import { PdfDropzone } from '@/components/PdfDropzone';
import { PageViewer } from '@/components/PageViewer';
import type {
  Citation,
  ChatResponsePayload,
  ParsedPdfDocument,
} from '@/types/pdf';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
}

export default function HomePage() {
  const [doc, setDoc] = useState<ParsedPdfDocument | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  function handleDocumentLoaded(parsed: ParsedPdfDocument) {
    setDoc(parsed);
    setActivePage(1);
    setActiveCitation(null);
    setMessages([]);
    setChatError(null);
  }

  function handleCitationClick(citation: Citation) {
    if (!doc) return;
    const clampedPage = Math.min(
      Math.max(1, citation.pageNumber),
      doc.pageCount,
    );
    setActivePage(clampedPage);
    setActiveCitation({
      ...citation,
      pageNumber: clampedPage,
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || !doc || isLoading) return;

    setChatError(null);
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, pages: doc.pages }),
      });

      const data = (await res.json()) as ChatResponsePayload & {
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get an answer.');
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer,
          citations: data.citations ?? [],
        },
      ]);

      if (data.citations && data.citations.length > 0) {
        handleCitationClick(data.citations[0]);
      }
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Something went wrong.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          PDF Citation Chat
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Upload a PDF, ask questions, and click citations to highlight source passages by page.
        </p>
      </div>

      <PdfDropzone document={doc} onDocumentLoaded={handleDocumentLoaded} />

      {doc && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <PageViewer
            document={doc}
            activePage={activePage}
            activeCitation={activeCitation}
            onPageChange={setActivePage}
          />

          <section className="flex h-[520px] flex-col rounded-xl border border-neutral-200 bg-white">
            <div className="border-b border-neutral-200 px-4 py-3">
              <h2 className="text-sm font-semibold text-neutral-800">
                Ask about {doc.fileName}
              </h2>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.length === 0 && (
                <p className="text-sm text-neutral-500">
                  Try asking: &ldquo;What are the core overlap hours and what happens on Fridays?&rdquo;
                </p>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg p-3 text-sm ${
                    msg.role === 'user'
                      ? 'ml-8 bg-neutral-900 text-white'
                      : 'mr-4 border border-neutral-200 bg-neutral-50 text-neutral-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.citations.map((citation, cIdx) => {
                        const isSelected =
                          activeCitation?.pageNumber === citation.pageNumber &&
                          activeCitation?.quote === citation.quote;

                        return (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => handleCitationClick(citation)}
                            title={citation.quote}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                              isSelected
                                ? 'border-amber-400 bg-amber-100 text-amber-900'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:border-amber-300 hover:bg-amber-50'
                            }`}
                          >
                            <Quote className="h-3 w-3" />
                            Page {citation.pageNumber}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching document...
                </div>
              )}

              {chatError && (
                <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {chatError}
                </p>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-neutral-200 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about the PDF..."
                disabled={isLoading}
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
                Ask
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}