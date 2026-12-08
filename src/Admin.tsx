import React, { useState } from "react";
import { INVITATION } from "./invitation";

const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
type Prefix = (typeof PREFIXES)[number];

/**
 * Name as it appears on the invitation and after "Dear" in the message.
 * "Dear" is a message style, not a title, so it never becomes part of the name.
 */
export function buildDisplayName(prefix: Prefix, rawName: string): string {
  const name = rawName.trim().replace(/\s+/g, " ");
  switch (prefix) {
    case "Family":
      return `${name} and Family`;
    case "Dear":
      return name;
    default:
      return `${prefix} ${name}`;
  }
}

export function buildLink(displayName: string): string {
  return `${window.location.origin}/${encodeURIComponent(displayName)}`;
}

export function buildMessage(displayName: string, link: string): string {
  const { groom, bride } = INVITATION.couple;
  return [
    `Dear ${displayName} ❤️`,
    "",
    "With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.",
    "",
    "Please view our wedding invitation and all the event details through the link below 🌐:",
    "",
    link,
    "",
    "Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.",
    "",
    "With love,",
    `❤️ ${groom} & ${bride}`,
  ].join("\n");
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for plain-http previews (e.g. testing on a phone over the LAN)
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  if (!ok) throw new Error("Copy failed");
}

interface Generated {
  displayName: string;
  link: string;
  message: string;
}

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);

  const showToast = (text: string, error = false) => {
    setToast({ text, error });
    window.setTimeout(() => setToast(null), 2000);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    const displayName = buildDisplayName(prefix, guestName);
    const link = buildLink(displayName);
    setGenerated({ displayName, link, message: buildMessage(displayName, link) });
  };

  // Editing the inputs invalidates the last result, so a copy never sends a stale link.
  const updatePrefix = (value: Prefix) => {
    setPrefix(value);
    setGenerated(null);
  };
  const updateName = (value: string) => {
    setGuestName(value);
    setGenerated(null);
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await copyText(text);
      showToast(label);
    } catch {
      showToast("Could not copy. Please select and copy manually.", true);
    }
  };

  const fieldClass =
    "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition-all";
  const copyButtonClass =
    "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="h-[100dvh] overflow-y-auto bg-slate-50 py-10 px-4 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
            {INVITATION.couple.groom} &amp; {INVITATION.couple.bride}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">Invitation Link Generator</h1>
        </header>

        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label htmlFor="prefix" className="text-sm font-semibold text-slate-600">Select Prefix</label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => updatePrefix(e.target.value as Prefix)}
                className={fieldClass}
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label htmlFor="guest-name" className="text-sm font-semibold text-slate-600">Guest Name</label>
              <input
                id="guest-name"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => updateName(e.target.value)}
                className={`${fieldClass} placeholder:text-slate-400`}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!guestName.trim()}
            className="w-full bg-amber-700 hover:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors shadow-sm active:scale-[0.99]"
          >
            Generate Link
          </button>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && handleCopy(generated.link, "Link copied!")}
              className={`${copyButtonClass} bg-white border-slate-200 text-slate-700 hover:bg-slate-50`}
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && handleCopy(generated.message, "Message copied!")}
              className={`${copyButtonClass} bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700`}
            >
              Copy Full Message
            </button>
          </div>
        </form>

        {generated && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-600">Invitation link</h2>
              <a
                href={generated.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block break-all rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-amber-800 underline decoration-amber-300 underline-offset-4"
              >
                {generated.link}
              </a>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-600">On the invitation</h2>
              <p className="mt-2 text-slate-700">
                We cordially invite <strong>{generated.displayName}</strong> to celebrate our special day with us.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-600">WhatsApp message preview</h2>
              <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-4 text-sm leading-relaxed text-slate-800 font-sans">
                {generated.message}
              </pre>
            </div>
          </section>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-lg ${toast.error ? "bg-red-600" : "bg-slate-900"}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
