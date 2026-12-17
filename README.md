# PDF Citation Chat

An AI-powered PDF question-and-answering web application built with **Next.js**, **TypeScript**, and the **Gemini API** (`gemini-3.5-flash-lite`), featuring clickable page citations, highlighted quotes, and smooth auto-scrolling.

## Live Demo

- **Deployed App:** https://pdf-chat-citations.vercel.app/
- **Repository:** https://github.com/devtechlucky/pdf-chat-citations

## Key Features

- **Drag-and-Drop PDF Upload & Validation (`src/components/PdfDropzone.tsx`):** Supports uploading PDFs with file-type, size, and empty/non-text PDF checks.
- **Client-Side Page Extraction (`src/lib/extractPdfText.ts`):** Uses `pdfjs-dist` to extract page-indexed text directly in the browser.
- **Grounded Gemini Q&A Route (`src/app/api/chat/route.ts`):** Sends extracted page context to `gemini-3.5-flash-lite` using structured JSON output (`answer` plus `citations` containing `pageNumber` and `quote`), omitting citations when a question is outside the document.
- **Interactive Citation Viewer (`src/app/page.tsx`, `src/components/PageViewer.tsx`):** Renders clickable `Page X` badges, clamps page navigation safely, highlights matching quotes in yellow, and scrolls smoothly to the cited passage.

## Tech Stack

- **Framework:** Next.js (App Router, Turbopack), React, TypeScript
- **PDF Parsing:** `pdfjs-dist`
- **AI / LLM:** Google Gemini API (`gemini-3.5-flash-lite`)
- **Package Manager & Hosting:** `pnpm`, Vercel

## Local Development

1. **Install dependencies:**
   ```bash
   pnpm install