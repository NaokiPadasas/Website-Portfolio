import { useState, useEffect, useRef, useCallback } from "react";
import emailjs from "@emailjs/browser";
import "./Contact.css";

// ── Replace these with your EmailJS credentials ──
const EMAILJS_SERVICE_ID  = "service_zp7gr8p";
const EMAILJS_TEMPLATE_ID = "template_y2s5zl6";
const EMAILJS_PUBLIC_KEY  = "BdamURcDX6zCRhQjb";

const COMMANDS: Record<string, () => { type: string; text?: string; action?: { label: string; fn: () => void } }[]> = {
  help: () => [
    { type: "cyan", text: "Available commands:" },
    { type: "muted", text: "  whoami            — who is this guy" },
    { type: "muted", text: "  status            — availability" },
    { type: "muted", text: "  contact --email   — get email address" },
    { type: "muted", text: "  connect --github  — open GitHub profile" },
    { type: "muted", text: "  send --message    — send a message" },
    { type: "muted", text: "  clear             — clear terminal" },
  ],
  whoami: () => [
    { type: "out bold", text: "Naoki Padasas" },
    { type: "muted", text: "Mobile App Developer" },
    { type: "muted", text: "React Native · TypeScript · Firebase · Expo" },
  ],
  status: () => [
    { type: "success", text: "● Available for opportunities" },
    { type: "muted", text: "Open to freelance, collaborations & full-time roles" },
  ],
  "contact --email": () => [
    { type: "action", text: "padasasnaoki@gmail.com", action: { label: "Copy", fn: () => navigator.clipboard.writeText("padasasnaoki@gmail.com") } },
  ],
  "connect --github": () => [
    { type: "action", text: "github.com/NaokiPadasas", action: { label: "Open ↗", fn: () => window.open("https://github.com/NaokiPadasas", "_blank") } },
  ],
  "send --message": () => [
    { type: "form" },
  ],
};

type LineItem =
  | { kind: "text"; cls: string; text: string }
  | { kind: "action"; text: string; label: string; fn: () => void }
  | { kind: "form" }
  | { kind: "gap" };

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<LineItem[]>([
    { kind: "text", cls: "ct-muted", text: 'Type a command or click a hint below. Try: help' },
    { kind: "gap" },
  ]);
  const [input, setInput] = useState("");
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formMsg, setFormMsg] = useState("");
  const [formVisible, setFormVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines, formVisible]);

  const runCmd = useCallback((cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    setInput("");

    if (trimmed === "clear") {
      setLines([{ kind: "text", cls: "ct-muted", text: 'Terminal cleared. Type help to start.' }, { kind: "gap" }]);
      setFormVisible(false);
      setSent(false);
      return;
    }

    const newLines: LineItem[] = [{ kind: "text", cls: "ct-cmd", text: "$ " + cmd }];
    const handler = COMMANDS[trimmed];

    if (handler) {
      handler().forEach((l) => {
        if (l.type === "form") {
          newLines.push({ kind: "form" });
        } else if (l.type === "action" && l.action) {
          newLines.push({ kind: "action", text: l.text!, label: l.action.label, fn: l.action.fn });
        } else {
          const cls =
            l.type === "cyan" ? "ct-cyan" :
            l.type === "muted" ? "ct-muted" :
            l.type === "success" ? "ct-success" :
            l.type === "err" ? "ct-err" :
            l.type === "out bold" ? "ct-out ct-bold" :
            "ct-out";
          newLines.push({ kind: "text", cls, text: l.text! });
        }
      });
    } else {
      newLines.push({ kind: "text", cls: "ct-err", text: `command not found: ${cmd} — try "help"` });
    }

    newLines.push({ kind: "gap" });
    setLines((prev) => [...prev, ...newLines]);

    if (trimmed === "send --message") setFormVisible(true);
  }, []);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && input.trim()) runCmd(input);
  };

  const handleSend = async () => {
    if (!formMsg.trim() || !formName.trim() || !formEmail.trim()) return;
    setSending(true);
    try {
await emailjs.send(
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
  {
    name: formName,
    email: formEmail,
    message: formMsg,
  },
  EMAILJS_PUBLIC_KEY
);
      setFormVisible(false);
      setSent(true);
      setLines((prev) => [
        ...prev,
        { kind: "text", cls: "ct-success", text: `✓ Message sent by ${formName}! Will get back to you within 24hrs.` },
        { kind: "gap" },
      ]);
      setFormName("");
      setFormEmail("");
      setFormMsg("");
    } catch {
      setLines((prev) => [
        ...prev,
        { kind: "text", cls: "ct-err", text: "✗ Failed to send. Please try again." },
        { kind: "gap" },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* ── Contact Section ── */}
      <section id="contact" className="ct-section">
        <p className="ct-eyebrow">06 // CONTACT &lt;/&gt;</p>
        <h2 className="ct-heading">
          Let's build <span className="ct-accent">something</span> together.
        </h2>
        <p className="ct-sub">
          Open to freelance, collaborations, and full-time roles.
        </p>
        <button className="ct-cta" onClick={() => setOpen(true)}>
          Let's get in touch ↗
        </button>
      </section>

      {/* ── Footer ── */}
      <footer className="ct-footer">
        <p className="ct-footer-copy">Copyright © 2026 Naoki Padasas</p>
        <div className="ct-footer-socials">
          <a href="https://www.facebook.com/share/1BfRWrDLhS/" className="ct-social-btn" aria-label="Facebook" target="_blank" rel="noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
          </a>
          <a href="https://www.instagram.com/imnottnaoki?igsh=ODhzNTFiejN2N20=" className="ct-social-btn" aria-label="Instagram" target="_blank" rel="noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href="https://mail.google.com/mail/?view=cm&fs=1&to=padasasnaoki@gmail.com&su=Portfolio%20Inquiry" className="ct-social-btn" aria-label="Gmail" target="_blank" rel="noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M2 7l10 7 10-7" />
            </svg>
          </a>
          <a href="https://github.com/NaokiPadasas" className="ct-social-btn" aria-label="GitHub" target="_blank" rel="noreferrer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1C5.9 1 1 5.9 1 12c0 4.9 3.2 9 7.6 10.4.6.1.8-.3.8-.6v-2.2c-3.1.7-3.8-1.5-3.8-1.5-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.8 2 .8 2 1.2.8 3 .6 3.7.4.1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.2-5.2-5.3 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.5.1-3.1 0 0 .9-.3 3 .9.9-.2 1.8-.3 2.7-.3.9 0 1.8.1 2.7.3 2.1-1.2 3-.9 3-.9.6 1.6.2 2.8.1 3.1.7.8 1.1 1.8 1.1 3 0 4.1-2.7 5-5.2 5.3.4.3.8.9.8 1.9v2.8c0 .3.2.7.8.6C19.8 21 23 16.9 23 12 23 5.9 18.1 1 12 1z" />
            </svg>
          </a>
        </div>
      </footer>

      {/* ── Terminal Modal ── */}
      {open && (
        <div className="ct-overlay" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="ct-modal">

            {/* Title bar */}
            <div className="ct-tbar">
              <span className="ct-dot ct-dot-r" />
              <span className="ct-dot ct-dot-y" />
              <span className="ct-dot ct-dot-g" onClick={() => setOpen(false)} title="Close" />
              <span className="ct-ttitle">naoki@portfolio ~ contact</span>
            </div>

            {/* Output */}
            <div className="ct-output" ref={outputRef}>
              {lines.map((line, i) => {
                if (line.kind === "gap") return <div key={i} className="ct-gap" />;
                if (line.kind === "action") return (
                  <div key={i} className="ct-action-row">
                    <span className="ct-cyan">{line.text}</span>
                    <button className="ct-abtn" onClick={() => {
                      line.fn();
                      const btn = document.getElementById(`abtn-${i}`);
                      if (btn && line.label === "Copy") { btn.textContent = "Copied!"; setTimeout(() => { if (btn) btn.textContent = "Copy"; }, 1500); }
                    }} id={`abtn-${i}`}>{line.label}</button>
                  </div>
                );
                if (line.kind === "form") return null;
                return <div key={i} className={`ct-line ${line.cls}`}>{line.text}</div>;
              })}

              {/* Message form */}
              {formVisible && !sent && (
                <div className="ct-form">
                  <input
                    className="ct-field"
                    type="text"
                    placeholder="Your name..."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                  <input
                    className="ct-field"
                    type="email"
                    placeholder="Your email..."
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                  />
                  <textarea
                    className="ct-textarea"
                    placeholder="Your message here..."
                    value={formMsg}
                    onChange={(e) => setFormMsg(e.target.value)}
                    rows={4}
                    autoFocus
                  />
                  <button
                    className="ct-send"
                    onClick={handleSend}
                    disabled={sending || !formName.trim() || !formEmail.trim() || !formMsg.trim()}
                  >
                    {sending ? "Sending..." : "Send ↗"}
                  </button>
                </div>
              )}
            </div>

            {/* Hint chips */}
            <div className="ct-hints">
              {["help", "whoami", "status", "contact --email", "connect --github", "send --message", "clear"].map((h) => (
                <button key={h} className="ct-hint" onClick={() => runCmd(h)}>{h}</button>
              ))}
            </div>

            {/* Input row */}
            <div className="ct-input-row">
              <span className="ct-prompt">$</span>
              <input
                ref={inputRef}
                className="ct-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="type a command..."
                autoComplete="off"
                spellCheck={false}
              />
            </div>

          </div>
        </div>
      )}
    </>
  );
}