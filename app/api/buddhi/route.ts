import { NextResponse } from "next/server";
import { retrieve, urgent } from "../../lib/buddhiKnowledge";

const MAX_BODY_BYTES = 6000;
const MAX_QUESTION_LENGTH = 1000;
const headers = { "Cache-Control": "no-store" };

async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let received = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return body + decoder.decode();

      received += value.byteLength;
      if (received > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  let question: string;
  try {
    const raw = await readBody(request);
    if (raw === null) {
      return NextResponse.json({ error: "Question too long" }, { status: 413, headers });
    }
    const body = JSON.parse(raw);
    question = typeof body?.question === "string" ? body.question.trim() : "";
  } catch {
    return NextResponse.json({ error: "Unable to process your question." }, { status: 400, headers });
  }

  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return NextResponse.json(
      { error: "Enter a question of up to 1000 characters." },
      { status: 400, headers },
    );
  }

  if (urgent(question)) {
    return NextResponse.json({
      mode: "urgent",
      answer: "If these symptoms are happening now or someone is in immediate danger, seek urgent medical help. In India call 112 or your local emergency number. If you may hurt yourself, contact a trusted person and seek immediate support. Do not wait for this assistant.",
      sources: [],
    }, { headers });
  }

  const hits = retrieve(question);
  if (hits.length === 0) {
    return NextResponse.json({
      mode: "retrieval",
      answer: "I do not have enough relevant evidence to answer that. Try a question about running, yoga, meals, family care, stress or daily activity. For medical concerns, consult a qualified clinician.",
      sources: [],
    }, { headers });
  }

  return NextResponse.json({
    mode: "retrieval",
    answer: hits.map(({ id, text }) => `${text} [${id}]`).join("\n\n"),
    sources: hits.map(({ id, title, url, route }) => ({ id, title, url, route })),
  }, { headers });
}
