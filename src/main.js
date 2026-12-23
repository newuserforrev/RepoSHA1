import {
  handAngles,
  nextAlarmTime,
  nextDueAlarm,
  parseAlarms,
  snoozeTime,
} from "./clock.js";

const get = (id) => document.getElementById(id);
const storageKey = "daybreak-alarms";
const svgNamespace = "http://www.w3.org/2000/svg";
const digital = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});
const alarmFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});
const fullDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});
const relativeDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const hands = ["hour-hand", "minute-hand", "second-hand"].map(get);
const dialog = get("ring-dialog");
const timeInput = get("alarm-time");
const labelInput = get("alarm-label");
let alarms = [];
let ringing = null;
let audio;
let toneTimer;
let toneOutput;

function notice(text) {
  get("notice").hidden = !text;
  get("notice").textContent = text;
}

try {
  alarms = parseAlarms(localStorage.getItem(storageKey));
} catch {
  notice("Saved alarms couldn’t be loaded. You can still add a new alarm.");
}
let nextId = alarms.reduce((max, alarm) => Math.max(max, alarm.id), 0) + 1;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(alarms));
  } catch {
    notice("Alarms couldn’t be saved. Keep this page open to use them.");
  }
}

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  return element;
}

for (let mark = 0; mark < 60; mark++) {
  const major = mark % 5 === 0;
  get("dial-marks").append(
    svgElement("line", {
      x1: 180,
      x2: 180,
      y1: 17,
      y2: major ? 29 : 22,
      transform: `rotate(${mark * 6} 180 180)`,
      class: major ? "tick major-tick" : "tick",
    }),
  );
  if (major) {
    const angle = (mark * Math.PI) / 30;
    const number = svgElement("text", {
      x: 180 + Math.sin(angle) * 131,
      y: 180 - Math.cos(angle) * 131,
      class: "dial-number",
    });
    number.textContent = mark / 5 || 12;
    get("dial-numbers").append(number);
  }
}

function updateSound() {
  const enabled = audio?.state === "running";
  get("sound-status").textContent = enabled
    ? "Sound enabled"
    : "Enable alarm sound";
  get("enable-sound").hidden = enabled;
  get("ring-sound").hidden = enabled;
}

async function enableSound() {
  try {
    if (!audio) {
      audio = new AudioContext();
      audio.addEventListener("statechange", updateSound);
    }
    await audio.resume();
    updateSound();
    if (ringing && !toneOutput) startTone();
  } catch {
    notice(
      "Sound couldn’t be enabled. Check your browser’s audio settings and try again.",
    );
  }
}

function startTone() {
  if (audio?.state !== "running") return;
  toneOutput = audio.createGain();
  toneOutput.connect(audio.destination);
  function chime() {
    [660, 880, 660].forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = audio.currentTime + index * 0.2;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      oscillator.connect(gain).connect(toneOutput);
      oscillator.start(start);
      oscillator.stop(start + 0.17);
    });
  }
  chime();
  toneTimer = setInterval(chime, 1450);
}

function renderAlarms() {
  const list = get("alarm-list");
  const focus = list.contains(document.activeElement)
    ? document.activeElement
    : null;
  const enabled = alarms.filter((alarm) => alarm.dueAt !== null).length;
  get("alarm-count").textContent = `${enabled} active`;
  get("empty-state").hidden = alarms.length > 0;
  list.replaceChildren();
  const sorted = alarms.toSorted(
    (a, b) => (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity),
  );
  for (const alarm of sorted) {
    const row = document.createElement("li");
    row.className = "alarm-row";
    const info = document.createElement("div");
    info.className = "alarm-info";
    const time = document.createElement("time");
    const dueDate = alarm.dueAt === null ? null : new Date(alarm.dueAt);
    const displayDate = dueDate ?? new Date(`2000-01-01T${alarm.time}`);
    time.dateTime = dueDate ? dueDate.toISOString() : alarm.time;
    time.textContent = alarmFormat.format(displayDate);
    const summary = document.createElement("span");
    summary.textContent = `${alarm.label} · ${dueDate ? relativeDate.format(dueDate) : "Off"}`;
    info.append(time, summary);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = `toggle-${alarm.id}`;
    toggle.textContent = dueDate ? "Turn off" : "Turn on";
    toggle.setAttribute("aria-label", `${toggle.textContent} ${alarm.label}`);
    toggle.onclick = () => {
      if (alarm.dueAt === null) void enableSound();
      alarm.dueAt = alarm.dueAt === null ? nextAlarmTime(alarm.time) : null;
      save();
      renderAlarms();
    };
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete";
    remove.id = `delete-${alarm.id}`;
    remove.setAttribute("aria-label", `Delete ${alarm.label}`);
    const icon = svgElement("svg", { "aria-hidden": "true" });
    icon.append(svgElement("use", { href: "#trash" }));
    remove.append(icon);
    remove.onclick = () => {
      const index = sorted.indexOf(alarm);
      alarms = alarms.filter((item) => item !== alarm);
      save();
      renderAlarms();
      const neighbor = sorted[index + 1] ?? sorted[index - 1];
      (get(`delete-${neighbor?.id}`) ?? timeInput).focus();
    };
    row.append(info, toggle, remove);
    list.append(row);
  }
  if (focus) (get(focus.id) ?? timeInput).focus();
}

function tick() {
  const now = new Date();
  handAngles(now).forEach((angle, index) =>
    hands[index].setAttribute("transform", `rotate(${angle} 180 180)`),
  );
  const parts = digital.formatToParts(now);
  get("digital-time").dateTime = now.toISOString();
  get("digital-time").textContent = parts
    .filter(({ type }) => type !== "dayPeriod")
    .map(({ value }) => value)
    .join("")
    .trim();
  get("period").textContent = parts.find(
    ({ type }) => type === "dayPeriod",
  ).value;
  get("date").textContent = fullDate.format(now);
  if (ringing) return;
  const due = nextDueAlarm(alarms, now.getTime());
  if (due) {
    ringing = due;
    get("ring-label").textContent = due.label;
    dialog.showModal();
    startTone();
  }
}

function finishAlarm(snooze) {
  ringing.dueAt = snooze ? snoozeTime(Date.now()) : null;
  ringing = null;
  clearInterval(toneTimer);
  toneOutput?.disconnect();
  toneOutput = null;
  dialog.close();
  save();
  renderAlarms();
  tick();
}

get("alarm-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const dueAt = nextAlarmTime(timeInput.value);
  if (dueAt === null) return;
  void enableSound();
  const label = labelInput.value.trim() || "Alarm";
  alarms.push({ id: nextId++, label, time: timeInput.value, dueAt });
  notice(`Alarm set for ${alarmFormat.format(dueAt)}.`);
  save();
  renderAlarms();
  labelInput.value = "";
});
get("enable-sound").onclick = () => void enableSound();
get("ring-sound").onclick = () => void enableSound();
get("snooze").onclick = () => finishAlarm(true);
get("dismiss").onclick = () => finishAlarm(false);
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  finishAlarm(false);
});
document.addEventListener("visibilitychange", tick);
updateSound();
renderAlarms();
tick();
setInterval(tick, 250);
