export const UPLOAD_FAILED = "Upload failed. Try again.";

/** Upload a file to the backend and return the public link that the QR code should point to. */
export async function uploadFile(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/files", { method: "POST", body });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = json?.detail;
    throw new Error(typeof detail === "string" ? detail : UPLOAD_FAILED);
  }
  return json.url;
}
