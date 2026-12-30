import { expect, test } from "bun:test";
import { matchesNote } from "@/lib/note-search";

const entry = "Dec 27, 2026\nThe Second Lookup\nA note from Tails\n@TailsProwerWorks";
test("no query keeps the entire archive available", () => {
  expect(matchesNote(entry, "   ")).toBe(true);
});
test("all search words may be in different fields", () => {
  expect(matchesNote(entry, " WORKS  lookup  DEC ")).toBe(true);
  expect(matchesNote(entry, "lookup missing")).toBe(false);
});
test("straight quotes and unaccented letters match the printed title", () => {
  expect(matchesNote("The Engine You Don’t Add", "don't")).toBe(true);
  expect(matchesNote("A café", "cafe")).toBe(true);
});
