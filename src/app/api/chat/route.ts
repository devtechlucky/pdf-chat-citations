import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import type { PdfPageText, ChatResponsePayload } from '@/types/pdf';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in .env.local.' },
        { status: 500 },
      );
    }

    const body = (await request.json()) as {
      question?: string;
      pages?: PdfPageText[];
    };

    const question = body.question?.trim();
    const pages = body.pages;

    if (!question) {
      return NextResponse.json(
        { error: 'Please enter a question.' },
        { status: 400 },
      );
    }

    if (!pages || !Array.isArray(pages) || pages.length === 0) {
      return NextResponse.json(
        { error: 'Please upload a PDF document first.' },
        { status: 400 },
      );
    }

    const formattedDocument = pages
      .map((p) => `--- PAGE ${p.pageNumber} ---\n${p.text}`)
      .join('\n\n');

    const prompt = `You are a helpful document assistant. Answer the user's question using ONLY the provided PDF text.
Rules:
1. Be concise, accurate, and grounded strictly in the document.
2. If the answer is not in the document, say that you could not find that information in the provided PDF and return an empty citations array.
3. For every fact in your answer, include a supporting citation with the exact pageNumber and a short verbatim quote copied directly from that page so it can be highlighted.

PDF DOCUMENT:
${formattedDocument}

USER QUESTION:
${question}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Direct answer to the user question based strictly on the PDF.',
            },
            citations: {
              type: Type.ARRAY,
              description: 'Verbatim quotes from the PDF supporting the answer.',
              items: {
                type: Type.OBJECT,
                properties: {
                  pageNumber: {
                    type: Type.INTEGER,
                    description: 'The 1-based page number where the quote appears.',
                  },
                  quote: {
                    type: Type.STRING,
                    description: 'Exact short verbatim snippet from that page.',
                  },
                },
                required: ['pageNumber', 'quote'],
              },
            },
          },
          required: ['answer', 'citations'],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: 'The model returned an empty response.' },
        { status: 502 },
      );
    }

    const parsed = JSON.parse(rawText) as ChatResponsePayload;
    return NextResponse.json(parsed);
  } catch (err) {
    console.error('Gemini API route error:', err);
    const message =
      err instanceof Error ? err.message : 'Failed to generate an answer.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}