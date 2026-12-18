"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, RotateCcw, Send, Sparkles, X } from "lucide-react";
import s from "./disha.module.css";
import { executeAssistantAction, type AssistantAction } from "./lib/assistantExecution";

type Source = { id: string; title: string; url: string; route: string };
type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: string;
  sources?: Source[];
  action?: AssistantAction;
  actionStatus?: string;
  actionBusy?: boolean;
};

const STARTERS = [
  "Half marathon training",
  "Ghar ka Indian diet plan",
  "Stress & neend ke liye",
  "Maa-baap ki family care"
] as const;

const WELCOME: Message = {
  id: "welcome",
  role: "assistant",
  text: "Namaste! Main Disha hoon — aapki sehat ki guiding light, har din.\n\nYoga, ghar ka diet plan, running, stress ya maa-baap ki family care — jo bhi sawaal ho, neeche poochhein ya ek topic chunein."
};

export default function Disha() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (open) {
      box.current?.focus();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      trigger.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, open]);

  useEffect(() => () => abort.current?.abort(), []);

  function close() {
    abort.current?.abort();
    restoreFocus.current = true;
    setBusy(false);
    setOpen(false);
  }

  function resetChat() {
    abort.current?.abort();
    setBusy(false);
    setError("");
    setQuestion("");
    setMessages([WELCOME]);
    box.current?.focus();
  }

  async function executeAction(messageId: string, action: AssistantAction) {
    setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, actionBusy: true, actionStatus: undefined } : m));
    try {
      const result = await executeAssistantAction(action);
      setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, actionBusy: false, actionStatus: result } : m));
    } catch (e) {
      setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, actionBusy: false, actionStatus: e instanceof Error ? e.message : "I could not save this routine. Please try again." } : m));
    }
  }

  async function ask(q: string) {
    const clean = q.trim();
    if (!clean || busy) return;
    setQuestion("");
    setBusy(true);
    setError("");
    setMessages((prev) => [...prev, { id: "u-" + Date.now(), role: "user", text: clean }]);

    const controller = new AbortController();
    abort.current = controller;
    try {
      const res = await fetch("/api/disha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, history: messages.filter((m) => m.role === "user").slice(-8).map((m) => m.text) }),
        signal: controller.signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unavailable");
      setMessages((prev) => [
        ...prev,
        {
          id: "a-" + Date.now(),
          role: "assistant",
          text: data.answer,
          mode: data.mode,
          sources: Array.isArray(data.sources) ? data.sources : []
        }
      ]);
    } catch {
      if (!controller.signal.aborted) {
        setError("Disha abhi connect nahi ho paa rahi hai. Thodi der baad try karein ya services explore karein.");
      }
    } finally {
      if (abort.current === controller) setBusy(false);
    }
  }

  if (path?.includes("/case-study") || path?.includes("/deck")) return null;

  return (
    <aside className={s.dock} data-disha-assistant data-buddhi-assistant>
      {open ? (
        <section
          className={s.window}
          aria-label="Disha health assistant"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <header className={s.header}>
            <div className={s.headerBrand}>
              <span className={s.avatar} aria-hidden="true">
                <Sparkles size={19} />
              </span>
              <div className={s.headerTitle}>
                <strong>
                  Disha <span className={s.liveDot} aria-hidden="true" />
                </strong>
                <span>Aapki sehat ki guiding light, har din</span>
              </div>
            </div>
            <div className={s.headerActions}>
              {messages.length > 1 && (
                <button
                  type="button"
                  className={s.iconBtn}
                  onClick={resetChat}
                  aria-label="New conversation"
                  title="Naya sawaal shuru karein"
                >
                  <RotateCcw size={16} />
                </button>
              )}
              <button
                type="button"
                className={s.iconBtn}
                onClick={close}
                aria-label="Close Disha"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className={s.messages} aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user"
                    ? s.bubbleUser
                    : msg.mode === "urgent"
                      ? s.bubbleUrgent
                      : s.bubbleAssistant
                }
              >
                <p>{msg.text}</p>
                {msg.action && (
                  <div className={s.actionCard}>
                    <strong>{msg.action.label}</strong>
                    <ul>
                      {(["move","water","sleep"] as const).map((kind)=>(
                        <li key={kind}>{({move:"Movement",water:"Hydration",sleep:"Wind-down"}[kind])} · {msg.action!.rules[kind].time}</li>
                      ))}
                    </ul>
                    {msg.actionStatus ? <p role="status">{msg.actionStatus}</p> : <button type="button" disabled={!!msg.actionBusy} onClick={()=>void executeAction(msg.id,msg.action!)}>{msg.actionBusy?"Saving…":"Save my routine"}</button>}
                  </div>
                )}
                {msg.action && (
                  <div className={s.actionCard}>
                    <strong>{msg.action.label}</strong>
                    <ul>
                      {(["move", "water", "sleep"] as const).map((kind) => (
                        <li key={kind}>{({ move: "Movement", water: "Hydration", sleep: "Wind-down" }[kind])} · {msg.action!.rules[kind].time}</li>
                      ))}
                    </ul>
                    {msg.actionStatus ? <p role="status">{msg.actionStatus}</p> : (
                      <button type="button" disabled={!!msg.actionBusy} onClick={() => void executeAction(msg.id, msg.action!)}>
                        {msg.actionBusy ? "Saving…" : "Save my routine"}
                      </button>
                    )}
                  </div>
                )}
                {msg.sources && msg.sources.length > 0 && (
                  <div className={s.sources}>
                    <span className={s.sourcesLabel}>Verified sources · Open directly</span>
                    {msg.sources.map((src) => (
                      <div key={src.id} className={s.sourceCard}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={s.sourceLink}
                        >
                          {src.title} <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                        <a href={src.route} className={s.featurePill}>
                          Open feature
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && !busy && (
              <div className={s.chips} role="group" aria-label="Suggested topics">
                {STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={s.chip}
                    disabled={busy}
                    onClick={() => void ask(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {busy && (
              <div className={s.typing}>
                <span className={s.dots} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Disha dhoondh rahi hai…</span>
              </div>
            )}

            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <div ref={endRef} />
          </div>

          <div className={s.composerWrap}>
            <form
              className={s.composer}
              onSubmit={(e) => {
                e.preventDefault();
                void ask(question);
              }}
            >
              <label htmlFor="disha-question" className={s.srOnly}>
                Ask Disha
              </label>
              <textarea
                ref={box}
                id="disha-question"
                className={s.input}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void ask(question);
                  }
                }}
                maxLength={1000}
                rows={1}
                placeholder="Disha se poochhein… (diet, run, neend)"
              />
              <button
                type="submit"
                className={s.sendBtn}
                disabled={busy || !question.trim()}
                aria-label="Send message to Disha"
              >
                <Send size={17} />
              </button>
            </form>
            <p className={s.disclaimer}>
              General wellness guidance only · Medical diagnosis nahi · Chat history save nahi hoti
            </p>
          </div>
        </section>
      ) : (
        <button
          ref={trigger}
          type="button"
          className={s.launcher}
          onClick={() => setOpen(true)}
          aria-label="Open Disha assistant"
          title="Disha — Aapki sehat ki guiding light, har din"
        >
          <span className={s.launcherOrb} aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <span className={s.launcherCopy}>
            <span>Disha</span>
            <small>Sehat guide</small>
          </span>
        </button>
      )}
    </aside>
  );
}

