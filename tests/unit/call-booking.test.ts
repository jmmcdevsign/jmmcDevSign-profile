import { describe, expect, it } from "vitest";

import { callBookingMailto, callBookingTimes, nextWeekdays } from "@/app/lib/call-booking";

describe("call booking", () => {
  it("offers only weekdays, starting the day after a Friday", () => {
    // Friday 2027-01-01 -> next weekdays are Mon 4 .. Fri 8 January 2027.
    const days = nextWeekdays(new Date(2027, 0, 1), 5, "es");
    expect(days.map((day) => day.isoDate)).toEqual([
      "2027-01-04",
      "2027-01-05",
      "2027-01-06",
      "2027-01-07",
      "2027-01-08",
    ]);
    expect(days[0].label).toContain("lunes");
  });

  it("builds an honest prefilled email to hola@jmmcdevsign.com", () => {
    const href = callBookingMailto("es", "lunes, 4 de enero", "10:00");
    expect(href.startsWith("mailto:hola@jmmcdevsign.com?")).toBe(true);
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain("Llamada de 15 min");
    expect(decoded).toContain("lunes, 4 de enero");
    expect(decoded).toContain("10:00");
    expect(callBookingTimes).toContain("10:00");
  });

  it("localizes the email in English", () => {
    const decoded = decodeURIComponent(callBookingMailto("en", "Monday, 4 January", "12:00"));
    expect(decoded).toContain("15-min call");
    expect(decoded).toContain("Madrid time");
  });
});
