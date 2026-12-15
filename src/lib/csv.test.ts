import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "./csv";

describe("csv", () => {
  it("quotes commas, quotes and newlines", () => {
    expect(csvCell('a,"b"\nc')).toBe('"a,""b""\nc"');
  });
  it("neutralises formula injection but keeps numbers", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("@x")).toBe("'@x");
    expect(csvCell(-5)).toBe("-5");
    expect(csvCell("-")).toBe("'-");
  });
  it("renders null as empty and adds a BOM + header", () => {
    const out = toCsv([{ a: 1, b: null }], [
      { key: "a", header: "A" },
      { key: "b", header: "B" },
    ]);
    expect(out).toBe("﻿A,B\r\n1,\r\n");
  });
});
