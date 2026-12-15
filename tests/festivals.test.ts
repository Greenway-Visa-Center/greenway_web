import { describe, expect, it } from "vitest";
import { activeFestival, colomboToday, FESTIVAL_DEFAULTS, festivalsSchema, fillGreeting, inWindow, toPublicFestivals } from "@/lib/festivals";

const f = (id: string, enabled: boolean, startsOn: string, endsOn: string) => ({ id, enabled, startsOn, endsOn });

describe("festival date windows", () => {
  it("handles a normal window", () => {
    expect(inWindow("12-15", "12-01", "12-26")).toBe(true);
    expect(inWindow("12-27", "12-01", "12-26")).toBe(false);
  });

  it("handles a window across New Year", () => {
    expect(inWindow("12-31", "12-31", "01-02")).toBe(true);
    expect(inWindow("01-02", "12-31", "01-02")).toBe(true);
    expect(inWindow("01-03", "12-31", "01-02")).toBe(false);
    expect(inWindow("12-30", "12-31", "01-02")).toBe(false);
  });

  it("ignores switched-off festivals and prefers the shorter window when they overlap", () => {
    const list = [f("christmas", true, "12-01", "01-02"), f("newYear", true, "12-31", "01-02")];
    expect(activeFestival(list, "12-20")?.id).toBe("christmas");
    expect(activeFestival(list, "01-01")?.id).toBe("newYear");
    expect(activeFestival([f("christmas", false, "12-01", "12-26")], "12-20")).toBeNull();
  });

  it("uses Sri Lanka time for today", () => {
    // 19:00 UTC on 31 Dec is already 1 January in Colombo (UTC+5:30)
    expect(colomboToday(new Date("2026-12-31T19:00:00Z"))).toEqual({ monthDay: "01-01", year: 2027 });
  });

  it("fills {year} with the coming year from mid-December", () => {
    expect(fillGreeting("Here's to {year}", { monthDay: "12-31", year: 2026 })).toBe("Here's to 2027");
    expect(fillGreeting("Here's to {year}", { monthDay: "01-01", year: 2027 })).toBe("Here's to 2027");
  });
});

describe("festival settings", () => {
  it("fills in a festival missing from saved settings", () => {
    const parsed = festivalsSchema.parse({ christmas: { ...FESTIVAL_DEFAULTS.christmas, enabled: true } });
    expect(parsed.christmas.enabled).toBe(true);
    expect(parsed.newYear).toEqual(FESTIVAL_DEFAULTS.newYear);
  });

  it("rejects unsafe links and bad dates", () => {
    const bad = (patch: object) => festivalsSchema.safeParse({ christmas: { ...FESTIVAL_DEFAULTS.christmas, ...patch } }).success;
    expect(bad({ linkHref: "javascript:alert(1)" })).toBe(false);
    expect(bad({ linkHref: "//evil.example" })).toBe(false);
    expect(bad({ startsOn: "13-01" })).toBe(false);
    expect(bad({ linkHref: "/contact" })).toBe(true);
  });

  it("sends only switched-on effects the festival actually has", () => {
    const pub = toPublicFestivals({ ...FESTIVAL_DEFAULTS, christmas: { ...FESTIVAL_DEFAULTS.christmas, effects: { falling: false, footer: true, bogus: true } } });
    const xmas = pub.find((p) => p.id === "christmas")!;
    expect(xmas.effects).not.toContain("falling");
    expect(xmas.effects).toContain("footer");
    expect(xmas.effects).not.toContain("bogus");
    // Effects not mentioned stay on
    expect(xmas.effects).toContain("lights");
  });
});
