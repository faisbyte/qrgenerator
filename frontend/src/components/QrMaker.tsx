"use client";

import { ArrowRight, Download, Paperclip } from "lucide-react";
import { useState, type DragEvent, type FormEvent } from "react";
import { qrImageUrl, toQrData } from "@/lib/qr";
import { UPLOAD_FAILED, uploadFile } from "@/lib/upload";

type Result = { data: string; fileName?: string };

const FOCUS_RING = "outline-offset-2 outline-accent focus-visible:outline-2";

export function QrMaker() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function submitText(event: FormEvent) {
    event.preventDefault();
    const data = toQrData(text);
    if (!data) return;
    setError(null);
    setResult({ data });
  }

  async function submitFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setResult(null);
    setUploading(file.name);
    try {
      setResult({ data: await uploadFile(file), fileName: file.name });
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : UPLOAD_FAILED);
    } finally {
      setUploading(null);
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    submitFile(event.dataTransfer.files[0]);
  }

  function reset() {
    setText("");
    setResult(null);
    setError(null);
  }

  return (
    <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_440px] lg:gap-20">
      <div className="max-w-xl">
        <h1 className="text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-ink sm:text-5xl">
          Make a QR code from any link or file
        </h1>
        <p className="mt-5 text-lg leading-7 text-ink-2">
          Paste a link or some text, or drop in a PDF, image or any other document. Free, with no
          sign-up and no watermark.
        </p>

        <form onSubmit={submitText} className="mt-10">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex items-center gap-2 rounded-2xl border bg-card p-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 focus-within:border-accent ${
              dragging ? "border-dashed border-accent" : "border-line"
            }`}
          >
            <label
              title="Attach a file"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink outline-offset-2 outline-accent has-[:focus-visible]:outline-2"
            >
              <Paperclip size={18} strokeWidth={1.5} aria-hidden />
              <input
                type="file"
                aria-label="Attach a file"
                className="sr-only"
                disabled={uploading !== null}
                onChange={(event) => {
                  submitFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <input
              type="text"
              aria-label="Link or text"
              placeholder={dragging ? "Drop to upload" : uploading ? uploadingText(uploading) : "Paste a link"}
              value={text}
              onChange={(event) => setText(event.target.value)}
              disabled={uploading !== null}
              autoComplete="off"
              spellCheck={false}
              className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3"
            />
            <button
              type="submit"
              disabled={!text.trim() || uploading !== null}
              className={`${FOCUS_RING} flex h-10 shrink-0 items-center gap-2 rounded-lg bg-ink px-3 text-sm sm:px-4 font-medium text-page transition-[opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100`}
            >
              <span className="sr-only sm:not-sr-only">Make QR code</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </form>

        {error ? (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        ) : (
          <p className="mt-3 text-[13px] leading-5 text-ink-3">
            Files up to 25 MB. They stay on this server so the code keeps working.
          </p>
        )}
      </div>

      <QrLabel result={result} uploading={uploading} onReset={reset} />
    </div>
  );
}

function QrLabel({
  result,
  uploading,
  onReset,
}: {
  result: Result | null;
  uploading: string | null;
  onReset: () => void;
}) {
  const pngUrl = result && qrImageUrl(result.data, "png");
  return (
    <section aria-label="Your QR code" className="w-full max-w-[440px] justify-self-center lg:justify-self-end">
      <div className="relative">
        <TrimMarks />
        <div
          className={`rounded-2xl border p-6 transition-colors duration-300 ${
            result
              ? "border-transparent bg-white text-label-ink shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.06)]"
              : "border-dashed border-ink-3/30 text-ink-3"
          }`}
        >
          <div className="flex aspect-square items-center justify-center">
            {result ? (
              // A plain img: the source is our own API, which Next's image optimizer has no use for.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={result.data}
                src={pngUrl!}
                alt={`QR code for ${result.data}`}
                className="size-full animate-rise [image-rendering:pixelated]"
              />
            ) : (
              <p className="px-8 text-center text-sm">
                {uploading ? uploadingText(uploading) : "Your code prints here"}
              </p>
            )}
          </div>
          <div className="mt-4 border-t border-dashed border-current/15 pt-4 font-mono text-xs leading-4">
            {result?.fileName && <p className="truncate text-label-ink-2">{result.fileName}</p>}
            <p className={`truncate ${result ? "text-label-ink-3" : "opacity-50"}`}>{result ? result.data : "https://"}</p>
          </div>
        </div>
      </div>

      {result && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <a
            href={pngUrl!}
            download="qr-code.png"
            className={`${FOCUS_RING} flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-page transition-transform duration-150 active:scale-[0.97]`}
          >
            <Download size={16} strokeWidth={1.5} aria-hidden />
            Download PNG
          </a>
          <a
            href={qrImageUrl(result.data, "svg")}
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

function uploadingText(fileName: string) {
  return `Uploading ${fileName}...`;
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
