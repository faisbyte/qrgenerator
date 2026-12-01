"use client";

import { ArrowRight, Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { qrImageUrl, toQrData } from "@/lib/qr";

const FOCUS_RING = "outline-offset-2 outline-accent focus-visible:outline-2";

export function QrMaker() {
  const [text, setText] = useState("");
  const [data, setData] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = toQrData(text);
    if (value) setData(value);
  }

  function reset() {
    setText("");
    setData(null);
  }

  return (
    <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_440px] lg:gap-20">
      <div className="max-w-xl">
        <h1 className="text-balance text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-ink sm:text-5xl">
          Make a QR code from any link
        </h1>
        <p className="mt-5 text-lg leading-7 text-ink-2">
          Paste a link or some text and get a code you can print. Free, with no sign-up and no
          watermark.
        </p>

        <form onSubmit={submit} className="mt-10">
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-card p-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 focus-within:border-accent">
            <input
              type="text"
              aria-label="Link or text"
              placeholder="Paste a link"
              value={text}
              onChange={(event) => setText(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="h-10 min-w-0 flex-1 bg-transparent pl-2 text-[15px] text-ink outline-none placeholder:text-ink-3"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className={`${FOCUS_RING} flex h-10 shrink-0 items-center gap-2 rounded-lg bg-ink px-3 text-sm font-medium text-page transition-[opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 sm:px-4`}
            >
              <span className="sr-only sm:not-sr-only">Make QR code</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </form>

        <p className="mt-3 text-[13px] leading-5 text-ink-3">
          Your link goes straight into the code, so it never expires and never redirects through us.
        </p>
      </div>

      <QrLabel data={data} onReset={reset} />
    </div>
  );
}

function QrLabel({ data, onReset }: { data: string | null; onReset: () => void }) {
  return (
    <section aria-label="Your QR code" className="w-full max-w-[440px] justify-self-center lg:justify-self-end">
      <div className="relative">
        <TrimMarks />
        <div
          className={`rounded-2xl border p-6 transition-colors duration-300 ${
            data
              ? "border-transparent bg-white text-label-ink shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.06)]"
              : "border-dashed border-ink-3/30 text-ink-3"
          }`}
        >
          <div className="flex aspect-square items-center justify-center">
            {data ? (
              // A plain img: the source is our own API, which Next's image optimizer has no use for.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={data}
                src={qrImageUrl(data, "png")}
                alt={`QR code for ${data}`}
                className="size-full animate-rise [image-rendering:pixelated]"
              />
            ) : (
              <p className="px-8 text-center text-sm">Your code prints here</p>
            )}
          </div>
          <p
            className={`mt-4 truncate border-t border-dashed border-current/15 pt-4 font-mono text-xs leading-4 ${
              data ? "text-label-ink-3" : "opacity-50"
            }`}
          >
            {data ?? "https://"}
          </p>
        </div>
      </div>

      {data && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <a
            href={qrImageUrl(data, "png")}
            download="qr-code.png"
            className={`${FOCUS_RING} flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-page transition-transform duration-150 active:scale-[0.97]`}
          >
            <Download size={16} strokeWidth={1.5} aria-hidden />
            Download PNG
          </a>
          <a
            href={qrImageUrl(data, "svg")}
            download="qr-code.svg"
            className={`${FOCUS_RING} flex h-10 items-center gap-2 rounded-lg border border-line bg-raised px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-card`}
          >
            Download SVG
          </a>
          <button
            type="button"
            onClick={onReset}
            className={`${FOCUS_RING} ml-auto h-10 px-2 text-sm text-ink-2 transition-colors duration-150 hover:text-ink`}
          >
            Make another
          </button>
        </div>
      )}
    </section>
  );
}

/** Printer's crop marks at the label's corners. */
function TrimMarks() {
  const corner = "absolute size-3 border-ink-3/60";
  return (
    <div aria-hidden className="pointer-events-none absolute -inset-4">
      <span className={`${corner} top-0 left-0 border-t border-l`} />
      <span className={`${corner} top-0 right-0 border-t border-r`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} right-0 bottom-0 border-r border-b`} />
    </div>
  );
}
