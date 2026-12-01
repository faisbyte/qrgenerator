import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { QrMaker } from "./QrMaker";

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

test("starting over clears the result", async () => {
  render(<QrMaker />);
  await userEvent.type(screen.getByLabelText("Link or text"), "example.com{Enter}");

  await userEvent.click(screen.getByRole("button", { name: "Make another" }));

  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Link or text")).toHaveValue("");
});
