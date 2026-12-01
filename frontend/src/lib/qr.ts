export type QrFormat = "png" | "svg";

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const BARE_DOMAIN = /^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]\S*)?$/;

/** Turn what the user typed into what goes in the QR code. "example.com" becomes a real link. */
export function toQrData(input: string): string {
  const text = input.trim();
  if (!HAS_SCHEME.test(text) && BARE_DOMAIN.test(text)) {
    return `https://${text}`;
  }
  return text;
}

export function qrImageUrl(data: string, format: QrFormat): string {
  return `/api/qr?${new URLSearchParams({ data, format })}`;
}
