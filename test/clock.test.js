import assert from "node:assert/strict";
import test from "node:test";
import {
  handAngles,
  nextAlarmTime,
  nextDueAlarm,
  parseAlarms,
  snoozeTime,
} from "../src/clock.js";

test("the analog hands share the same local time, with minutes and hours advancing between marks", () => {
  assert.deepEqual(
    handAngles(new Date(2026, 1, 1, 15, 30, 30)),
    [105.25, 183, 180],
  );
  assert.deepEqual(handAngles(new Date(2026, 1, 2, 0, 0, 0)), [0, 0, 0]);
});

test("a future alarm uses today’s local date", () => {
  assert.equal(
    nextAlarmTime("07:30", new Date(2026, 1, 1, 6)),
    +new Date(2026, 1, 1, 7, 30),
  );
});

test("an alarm scheduled for a time that already passed starts tomorrow", () => {
  assert.equal(
    nextAlarmTime("00:00", new Date(2026, 11, 31, 23, 59)),
    +new Date(2027, 0, 1),
  );
  assert.equal(
    nextAlarmTime("07:00", new Date(2026, 1, 1, 7)),
    +new Date(2026, 1, 2, 7),
  );
});

test("invalid alarm times are rejected", () => {
  for (const time of ["24:00", "08:60", "9:00", ""])
    assert.equal(nextAlarmTime(time), null);
});

test("only enabled and due alarms ring, in chronological order", () => {
  const first = { dueAt: 10 };
  const second = { dueAt: 20 };
  const alarms = [{ dueAt: null }, second, first];
  assert.equal(nextDueAlarm(alarms, 9), null);
  assert.equal(nextDueAlarm(alarms, 20), first);
  first.dueAt = null;
  assert.equal(nextDueAlarm(alarms, 20), second);
});

test("snooze schedules another alarm five minutes after the action", () => {
  const alarm = { dueAt: snoozeTime(10_000) };
  assert.equal(nextDueAlarm([alarm], 309_999), null);
  assert.equal(nextDueAlarm([alarm], 310_000), alarm);
});

test("persisted active and disabled alarms round-trip and malformed items are ignored", () => {
  const active = { id: 1, label: "Morning", time: "07:00", dueAt: 12345 };
  const disabled = { ...active, id: 2, dueAt: null };
  assert.deepEqual(
    parseAlarms(
      JSON.stringify([active, null, disabled, { ...active, time: "bad" }]),
    ),
    [active, disabled],
  );
  assert.deepEqual(parseAlarms(null), []);
  assert.deepEqual(parseAlarms("{}"), []);
});
