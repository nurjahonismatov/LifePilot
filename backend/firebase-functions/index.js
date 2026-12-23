/**
 * LifePilot Scheduled Reminder Dispatcher (Firebase Cloud Functions v2)
 *
 * Runs every minute to reliably deliver FCM push notifications even when
 * the user's browser or PWA is closed, and advances repeating reminders.
 */
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const db = getFirestore();

function advanceDate(dateStr, repeat, customIntervalDays) {
  if (repeat === 'none') return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  if (repeat === 'daily') dt.setDate(dt.getDate() + 1);
  else if (repeat === 'weekly') dt.setDate(dt.getDate() + 7);
  else if (repeat === 'monthly') dt.setMonth(dt.getMonth() + 1);
  else if (repeat === 'yearly') dt.setFullYear(dt.getFullYear() + 1);
  else if (repeat === 'custom') dt.setDate(dt.getDate() + Math.max(1, Number(customIntervalDays) || 1));
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

exports.dispatchDueReminders = onSchedule('* * * * *', async () => {
  const nowIso = new Date().toISOString();
  const dueSnap = await db
    .collection('reminders')
    .where('status', '==', 'active')
    .where('notified', '==', false)
    .where('scheduledIso', '<=', nowIso)
    .limit(100)
    .get();

  if (dueSnap.empty) return null;

  const messaging = getMessaging();

  for (const docSnap of dueSnap.docs) {
    const reminder = docSnap.data();
    const uid = reminder.ownerId;

    // Fetch registered device tokens
    const tokenSnap = await db.collection('users').doc(uid).collection('fcmTokens').get();
    const tokens = tokenSnap.docs.map((t) => t.data().token).filter(Boolean);

    if (tokens.length > 0) {
      await messaging.sendEachForMulticast({
        tokens,
        notification: {
          title: `LifePilot — ${reminder.title}`,
          body: reminder.description || `${reminder.scheduledDate} ${reminder.scheduledTime}`,
        },
        webpush: {
          notification: {
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
          },
          fcmOptions: {
            link: '/',
          },
        },
      });
    }

    // Record in-app notification
    await db.collection('notifications').add({
      ownerId: uid,
      title: reminder.title,
      message: reminder.description || `${reminder.scheduledDate} · ${reminder.scheduledTime}`,
      kind: 'reminder',
      relatedId: docSnap.id,
      relatedRoute: 'reminders',
      read: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    // Advance repeating reminders or mark one-time reminders completed
    const nextDate = advanceDate(reminder.scheduledDate, reminder.repeat, reminder.customIntervalDays);
    if (nextDate) {
      const [hh, mm] = (reminder.scheduledTime || '09:00').split(':').map(Number);
      const [ny, nm, nd] = nextDate.split('-').map(Number);
      const nextIso = new Date(ny, nm - 1, nd, hh || 0, mm || 0).toISOString();
      await docSnap.ref.update({
        scheduledDate: nextDate,
        scheduledIso: nextIso,
        notified: false,
        status: 'active',
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      await docSnap.ref.update({
        notified: true,
        status: 'completed',
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
  }
  return null;
});
