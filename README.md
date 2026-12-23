# Daybreak Alarm Clock

Daybreak is a browser alarm clock with a round analog face, moving hour, minute, and second hands, and a digital time and date display. It uses your device’s local time and stores alarms in your browser. There’s no account, backend, or environment configuration.

## Quick start

Use Node.js 22.23 or later on the Node 22 release line and npm. From the project folder, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. If you’re using Revolte, open the **Preview** tab instead.

## Set and manage alarms

1. Choose a **Time**, enter an optional **Label**, and select **Add alarm**. If the time has already passed today, the alarm is set for tomorrow.
2. Check that the app says **Sound enabled**. If it shows **Enable alarm sound**, select the arrow next to that message to allow playback.
3. When the alarm goes off, select **Snooze 5 min** to delay it by five minutes, or **Dismiss** to turn it off. Alarms are one-time, not recurring.
4. Use **Turn off** to pause an alarm without deleting it. Select **Turn on** to schedule it for the next occurrence of its original time, or use the trash button to remove it.

**Keep the page open, your device awake, and the browser unmuted.** Daybreak doesn’t ring like a system alarm when the tab is closed. Browsers can also delay timers in background tabs. Alarms are saved in this browser only: they don’t sync across devices, and clearing site data removes them. You may need to enable sound again after reopening the page.

## Development

The app uses HTML, CSS, and JavaScript with Vite. Clock and scheduling logic lives in [`src/clock.js`](src/clock.js), browser controls in [`src/main.js`](src/main.js), and unit tests in [`test/clock.test.js`](test/clock.test.js).

| Command                    | Purpose                                                                   |
| -------------------------- | ------------------------------------------------------------------------- |
| `npm test`                 | Check clock hands, alarm scheduling, snooze timing, and saved alarm data. |
| `npm run lint`             | Check JavaScript with ESLint.                                             |
| `npm run format:check`     | Check formatting with Prettier.                                           |
| `npm run build`            | Build the static site into `dist/`.                                       |
| `npm start -- --port 3000` | Serve the production build locally after running `npm run build`.         |
