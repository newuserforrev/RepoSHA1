const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function nextAlarmTime(time, now = new Date()) {
  if (!timePattern.test(time)) return null;
  const [hours, minutes] = time.split(":").map(Number);
  const next = new Date(now);
  next.setHours(hours, minutes, 0, 0);
  if (next <= now) {
    next.setDate(next.getDate() + 1);
    next.setHours(hours, minutes, 0, 0);
  }
  return next.getTime();
}

export function snoozeTime(now) {
  return now + 5 * 60_000;
}

export function nextDueAlarm(alarms, now) {
  return alarms.reduce((first, alarm) => {
    if (alarm.dueAt === null || alarm.dueAt > now) return first;
    return !first || alarm.dueAt < first.dueAt ? alarm : first;
  }, null);
}

export function handAngles(now) {
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  return [
    30 * (now.getHours() % 12) + minutes / 2,
    minutes * 6,
    now.getSeconds() * 6,
  ];
}

export function parseAlarms(json) {
  const items = JSON.parse(json ?? "[]");
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item) =>
      item &&
      Number.isSafeInteger(item.id) &&
      typeof item.label === "string" &&
      typeof item.time === "string" &&
      timePattern.test(item.time) &&
      (item.dueAt === null ||
        (Number.isFinite(item.dueAt) && Math.abs(item.dueAt) <= 8.64e15)),
  );
}
