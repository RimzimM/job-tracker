import { computeStats, formatPercent, weeklyCounts } from "../stats";
import { makeApplication } from "@/test/fixtures";

describe("computeStats", () => {
  it("counts by status and works out response and interview rates", () => {
    const stats = computeStats([
      makeApplication({ status: "Wishlist", appliedOn: "" }),
      makeApplication({ status: "Applied" }),
      makeApplication({ status: "Applied" }),
      makeApplication({ status: "Interviewing" }),
      makeApplication({ status: "Offer" }),
      makeApplication({ status: "Rejected" }),
    ]);

    expect(stats.total).toBe(6);
    expect(stats.sent).toBe(5); // wishlist excluded
    expect(stats.byStatus).toEqual({
      Wishlist: 1,
      Applied: 2,
      Interviewing: 1,
      Offer: 1,
      Rejected: 1,
    });
    expect(stats.responseRate).toBeCloseTo(3 / 5);
    expect(stats.interviewRate).toBeCloseTo(2 / 5);
  });

  it("returns zero rates instead of NaN when nothing has been sent", () => {
    const stats = computeStats([makeApplication({ status: "Wishlist" })]);
    expect(stats.responseRate).toBe(0);
    expect(stats.interviewRate).toBe(0);
  });
});

describe("weeklyCounts", () => {
  // Friday 18 Dec 2026 -> current week starts Monday 14 Dec.
  const today = new Date("2026-12-18T12:00:00Z");

  it("buckets applications into Monday-start weeks, oldest first", () => {
    const result = weeklyCounts(
      [
        makeApplication({ appliedOn: "2026-12-14" }), // this week (Mon)
        makeApplication({ appliedOn: "2026-12-18" }), // this week
        makeApplication({ appliedOn: "2026-12-13" }), // last week (Sun)
        makeApplication({ appliedOn: "2026-01-01" }), // outside the window
        makeApplication({ status: "Wishlist", appliedOn: "" }),
      ],
      4,
      today,
    );

    expect(result.map((b) => b.weekStart)).toEqual([
      "2026-11-23",
      "2026-11-30",
      "2026-12-07",
      "2026-12-14",
    ]);
    expect(result.map((b) => b.count)).toEqual([0, 0, 1, 2]);
  });
});

describe("formatPercent", () => {
  it("rounds to a whole percent", () => {
    expect(formatPercent(0.666)).toBe("67%");
    expect(formatPercent(0)).toBe("0%");
  });
});
