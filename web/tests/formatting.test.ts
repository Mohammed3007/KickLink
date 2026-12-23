import test from "node:test";
import assert from "node:assert/strict";
import {
  APP_TIME_ZONE,
  formatDateChipParts,
  formatGameDate,
  formatMembershipDate,
  formatTime,
} from "../lib/utils";

test("game date and checkout formatting use the shared app timezone", () => {
  const kickoff = new Date("2026-07-02T20:00:00.000Z");

  // 20:00 UTC is 4:00 PM Eastern Daylight Time.
  assert.equal(APP_TIME_ZONE, "America/Toronto");
  assert.equal(formatGameDate(kickoff), "Thu, Jul 2");
  assert.equal(formatTime(kickoff), "4:00 p.m.");
  assert.deepEqual(formatDateChipParts(kickoff), {
    weekday: "THU",
    day: "2",
    month: "JUL",
  });
});

test("membership expiry includes its year and respects the app timezone", () => {
  assert.equal(formatMembershipDate(new Date("2027-01-01T02:00:00.000Z")), "Dec 31, 2026");
  assert.equal(formatMembershipDate(new Date("2027-12-23T13:00:00.000Z")), "Dec 23, 2027");
});
