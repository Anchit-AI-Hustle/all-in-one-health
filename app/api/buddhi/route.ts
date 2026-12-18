import { NextResponse } from "next/server";
import { retrieve, urgent } from "../../lib/buddhiKnowledge";
import { buildRoutineAction } from "../../lib/assistantExecution";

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
  let requestContext: string[] = [];
  try {
    const raw = await readBody(request);
    if (raw === null) {
      return NextResponse.json({ error: "Question too long" }, { status: 413, headers });
    }
    const body = JSON.parse(raw);
    question = typeof body?.question === "string" ? body.question.trim() : "";
    const history = Array.isArray(body?.history) ? body.history.filter((x: unknown) => typeof x === "string").slice(-8) as string[] : [];
    requestContext = history;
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
      answer: "Agar yeh symptoms abhi ho rahe hain ya koi emergency lag rahi hai, toh turant medical help lein. India mein 112 ya apne nazdeeki emergency number par call karein. Agar aap khud ko nuksaan pahunchane ke baare mein soch rahe hain, toh kisi bharosemand insaan se turant baat karein. Is assistant ka intezaar na karein.",
      sources: [],
    }, { headers });
  }


  const conversation = [...requestContext, question].join("\\n");
  const routineIntent = /\\b(set|create|plan|build|organise|organize|schedule|help me with)\\b.{0,50}\\b(daily )?(routine|reminder|habit|schedule)\\b|\\b(daily routine|my routine)\\b|\\b(roz ka routine|daily ka routine)\\b/i.test(conversation);
  if (routineIntent) {
    const wake = conversation.match(/\\b(?:wake(?:\\s+up)?|get\\s+up|uth(?:ta|ti)?|uthne)\\b.{0,24}?(\\d{1,2})(?::([0-5]\\d))?\\s*(am|pm)?/i);
    const bed = conversation.match(/\\b(?:sleep|bed(?:time)?|so(?:ta|ti)?|sone)\\b.{0,24}?(\\d{1,2})(?::([0-5]\\d))?\\s*(am|pm)?/i);
    const normalise = (match: RegExpMatchArray | null) => {
      if (!match) return null;
      let hour = Number(match[1]), minute = Number(match[2] || 0);
      const suffix = (match[3] || "").toLowerCase();
      if (suffix === "pm" && hour < 12) hour += 12;
      if (suffix === "am" && hour === 12) hour = 0;
      if (!suffix && hour >= 1 && hour <= 6) hour += 12;
      if (hour > 23 || minute > 59) return null;
      return String(hour).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
    };
    const wakeTime = normalise(wake), bedTime = normalise(bed);
    if (!wakeTime || !bedTime) {
      return NextResponse.json({
        mode: "clarify",
        answer: "Absolutely. I can help build and save a practical daily routine rather than just send you to another page. What time do you usually wake up and go to bed? You can reply naturally, for example: “I wake at 6:30 am and sleep at 10:30 pm.”",
        sources: [],
      }, { headers });
    }
    const action = buildRoutineAction(wakeTime, bedTime);
    return NextResponse.json({
      mode: "action",
      answer: "Based on your timings, I’ve prepared three optional reminders: movement at " + action.rules.move.time + ", hydration at " + action.rules.water.time + ", and a wind-down routine at " + action.rules.sleep.time + ". Medication and blood-pressure reminders are left off; those should follow your own instructions. Review and save this schedule below.",
      action,
      sources: [{id:"routine",title:"TimesHealth+ daily routine",url:"https://times-health.anchit-tandon.com/",route:"/times-health/lifeengine"}],
    }, { headers });
  }
\n  const hits = retrieve(question);
  if (hits.length === 0) {
    return NextResponse.json({
      mode: "retrieval",
      answer: "Abhi mere paas is sawaal ka exact guide nahi hai. Aap yoga, ghar ka Indian diet plan, running, stress, neend, family care ya daily activity ke baare mein poochh sakte hain. Kisi bhi medical concern ke liye doctor se zaroor milein.",
      sources: [],
    }, { headers });
  }

  return NextResponse.json({
    mode: "retrieval",
    answer: hits.map(({ id, text }) => `${text} [${id}]`).join("\n\n"),
    sources: hits.map(({ id, title, url, route }) => ({ id, title, url, route })),
  }, { headers });
}
