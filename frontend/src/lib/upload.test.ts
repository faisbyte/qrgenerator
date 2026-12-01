import { afterEach, expect, test, vi } from "vitest";
import { stubFetch } from "@/test/stubFetch";
import { uploadFile } from "./upload";

afterEach(() => vi.unstubAllGlobals());


test("posts the file and returns the link to it", async () => {
  const fetch = stubFetch(201, { url: "https://qr.example.com/f/abc/menu.pdf" });
  const file = new File(["%PDF"], "menu.pdf", { type: "application/pdf" });

  const link = await uploadFile(file);

  expect(link).toBe("https://qr.example.com/f/abc/menu.pdf");
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe("/api/files");
  expect(init.method).toBe("POST");
  expect((init.body as FormData).get("file")).toBe(file);
});

test("throws the server's message when the upload is refused", async () => {
  stubFetch(413, { detail: "Files can be up to 25 MB." });

  await expect(uploadFile(new File(["x"], "big.zip"))).rejects.toThrow("Files can be up to 25 MB.");
});

test("throws a generic message when the server gives no detail", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Bad gateway", { status: 502 })));

  await expect(uploadFile(new File(["x"], "a.txt"))).rejects.toThrow("Upload failed. Try again.");
});
