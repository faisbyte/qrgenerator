import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { stubFetch } from "@/test/stubFetch";
import { QrMaker } from "./QrMaker";

afterEach(() => vi.unstubAllGlobals());

const pdf = () => new File(["%PDF"], "menu.pdf", { type: "application/pdf" });

test("the make button is disabled until something is entered", async () => {
  render(<QrMaker />);

  expect(screen.getByRole("button", { name: "Make QR code" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText("Link or text"), "a");
  expect(screen.getByRole("button", { name: "Make QR code" })).toBeEnabled();
});

test("a typed link becomes a QR code for that link", async () => {
  render(<QrMaker />);

  await userEvent.type(screen.getByLabelText("Link or text"), "example.com/menu{Enter}");

  const image = screen.getByRole("img", { name: "QR code for https://example.com/menu" });
  expect(image).toHaveAttribute("src", "/api/qr?data=https%3A%2F%2Fexample.com%2Fmenu&format=png");
});

test("the result offers PNG and SVG downloads", async () => {
  render(<QrMaker />);

  await userEvent.type(screen.getByLabelText("Link or text"), "https://example.com{Enter}");

  const png = screen.getByRole("link", { name: "Download PNG" });
  const svg = screen.getByRole("link", { name: "Download SVG" });
  expect(png).toHaveAttribute("href", "/api/qr?data=https%3A%2F%2Fexample.com&format=png");
  expect(png).toHaveAttribute("download", "qr-code.png");
  expect(svg).toHaveAttribute("href", "/api/qr?data=https%3A%2F%2Fexample.com&format=svg");
  expect(svg).toHaveAttribute("download", "qr-code.svg");
});

test("an attached file is uploaded and its link becomes the QR code", async () => {
  stubFetch(201, { url: "https://qr.example.com/f/abc/menu.pdf" });
  render(<QrMaker />);

  await userEvent.upload(screen.getByLabelText("Attach a file"), pdf());

  const image = await screen.findByRole("img", { name: "QR code for https://qr.example.com/f/abc/menu.pdf" });
  expect(image).toBeInTheDocument();
  expect(screen.getByText("menu.pdf")).toBeInTheDocument();
});

test("a file dropped on the field is uploaded", async () => {
  const fetch = stubFetch(201, { url: "https://qr.example.com/f/abc/menu.pdf" });
  render(<QrMaker />);

  fireEvent.drop(screen.getByLabelText("Link or text"), { dataTransfer: { files: [pdf()] } });

  await screen.findByRole("img", { name: "QR code for https://qr.example.com/f/abc/menu.pdf" });
  expect(fetch).toHaveBeenCalledOnce();
});

test("a refused upload shows the reason", async () => {
  stubFetch(413, { detail: "Files can be up to 25 MB." });
  render(<QrMaker />);

  await userEvent.upload(screen.getByLabelText("Attach a file"), pdf());

  expect(await screen.findByRole("alert")).toHaveTextContent("Files can be up to 25 MB.");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

test("starting over clears the result", async () => {
  render(<QrMaker />);
  await userEvent.type(screen.getByLabelText("Link or text"), "example.com{Enter}");

  await userEvent.click(screen.getByRole("button", { name: "Make another" }));

  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Link or text")).toHaveValue("");
});
