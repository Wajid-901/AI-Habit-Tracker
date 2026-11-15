import cron from "node-cron";
import User from "../models/User.js";
import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";
import PushSubscription from "../models/PushSubscription.js";
import { calcStreak } from "../utils/dateHelpers.js";
import { buildReminderMessage, sendNotification } from "../services/pushService.js";

// Daily reminder run. For every user, load today's habits, find which are not
// yet completed, build a reminder message through the AI seam and push it to
// that user's subscriptions. Users with everything done get no notification.
const localDateTime = (date, timeZone) => {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return {
      date: `${values.year}-${values.month}-${values.day}`,
      hour: values.hour,
      minute: values.minute,
    };
  } catch {
    return localDateTime(date, "UTC");
  }
};

const runReminders = async () => {
  try {
    const now = new Date();
    const users = await User.find({}, "_id timeZone lastReminderDate");

    for (const user of users) {
      let claimedDate;
      try {
        const userId = user._id;
        const { date, hour, minute } = localDateTime(now, user.timeZone || "UTC");

        if (hour !== "20" || minute !== "00" || user.lastReminderDate === date) {
          continue;
        }

        const claimed = await User.findOneAndUpdate(
          { _id: userId, lastReminderDate: { $ne: date } },
          { $set: { lastReminderDate: date } }
        );
        if (!claimed) continue;
        claimedDate = date;

        // Every non-archived habit is "due today" (the Habit schema has no
        // per-day-of-week mask — same assumption logController.getToday uses).
        const habits = await Habit.find({ userId, isArchived: false });

        if (!habits.length) {
          continue;
        }

        // Completed today = existence of a HabitLog row for today's date key.
        const completedIds = new Set(
          (
            await HabitLog.find({
              userId,
              completedDate: date,
            }).distinct("habitId")
          ).map(String)
        );

        // Build unfinished habits with their current streak.
        const unfinishedHabits = [];

        for (const habit of habits) {
          if (completedIds.has(String(habit._id))) continue;

          const logs = await HabitLog.find({ userId, habitId: habit._id })
            .sort({ completedDate: -1 })
            .select("completedDate -_id");

          const { current } = calcStreak(logs.map((l) => l.completedDate), date);

          unfinishedHabits.push({ habit, streak: current });
        }

        // All habits completed today -> nothing to send.
        if (!unfinishedHabits.length) {
          continue;
        }

        const message = buildReminderMessage({
          user,
          totalToday: habits.length,
          completedCount: habits.length - unfinishedHabits.length,
          unfinishedHabits,
        });

        // The seam may return null (e.g. all done) — skip if so.
        if (!message) {
          continue;
        }

        const subs = await PushSubscription.find({ userId });

        if (!subs.length) {
          continue;
        }

        let sent = 0;

        for (const sub of subs) {
          const result = await sendNotification(sub, {
            title: "Habit Tracker",
            body: message,
            icon: "/pwa-192x192.png",
            data: { url: "/" },
          });

          if (result === "sent") sent += 1;
        }

        console.log(
          `[reminderCron] sent ${sent} notification(s) to user ${userId}`
        );
      } catch (err) {
        if (claimedDate) {
          try {
            await User.updateOne(
              { _id: user._id, lastReminderDate: claimedDate },
              { $set: { lastReminderDate: null } }
            );
          } catch (releaseError) {
            console.error(
              `[reminderCron] failed to release reminder claim for user ${user._id}:`,
              releaseError.message
            );
          }
        }
        // A failure for one user must not stop the whole run.
        console.error(`[reminderCron] error for user ${user._id}:`, err.message);
      }
    }
  } catch (err) {
    console.error("[reminderCron] run failed:", err.message);
  }
};

// Check each minute and send at 8:00 PM in each user's local timezone.
const task = cron.schedule("* * * * *", runReminders);

export { runReminders, task };
