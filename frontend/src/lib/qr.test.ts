import { describe, expect, test } from "vitest";
import { qrImageUrl, toQrData } from "./qr";

describe("toQrData", () => {
  test("adds https:// to a bare domain", () => {
    expect(toQrData("example.com/menu")).toBe("https://example.com/menu");
  });

  test("keeps a link that already has a scheme", () => {
    expect(toQrData("http://example.com")).toBe("http://example.com");
  });

  test("leaves plain text alone", () => {
    expect(toQrData("Table 4, wifi password is hunter2")).toBe("Table 4, wifi password is hunter2");
  });

  test("trims surrounding whitespace", () => {
    expect(toQrData("  https://example.com  ")).toBe("https://example.com");
  });
});

describe("qrImageUrl", () => {
  test("points at the QR endpoint with the data encoded", () => {
    expect(qrImageUrl("https://example.com/?a=1&b=2", "svg")).toBe(
      "/api/qr?data=https%3A%2F%2Fexample.com%2F%3Fa%3D1%26b%3D2&format=svg",
    );
  });
});
