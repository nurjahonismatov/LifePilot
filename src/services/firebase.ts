import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  updateProfile,
  deleteUser,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  LIMITS,
  type Category,
  type HabitFrequency,
  type HabitItem,
  type Language,
  type NotificationItem,
  type NotificationKind,
  type PlannerEntry,
  type Priority,
  type ReminderItem,
  type ReminderStatus,
  type RepeatOption,
  type SoundChoice,
  type TaskItem,
  type ThemeMode,
  type UserProfile,
  type AppRoute,
} from '../types';
import { combineDateTimeIso, getTodayKey, getUserTimeZone } from '../utils/dateUtils';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

// Run startup connection check
void testConnection();

// Auth exports
export {
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  deleteUser,
  type User,
};

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUpEmail(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX) });
  }
  await sendEmailVerification(cred.user);
  return cred;
}

// Safe ID generator matching ^[a-zA-Z0-9_\-]+$
function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function clamp(str: string, max: number): string {
  return (str || '').trim().slice(0, max);
}

function ensureDate(val: string): string {
  return LIMITS.DATE_RE.test(val) ? val : getTodayKey();
}

function ensureTime(val: string, required: boolean): string {
  if (!val && !required) return '';
  return LIMITS.TIME_RE.test(val) ? val : required ? '09:00' : '';
}

// --- Profile ---
export async function ensureUserProfile(user: User, preferredLang: Language = 'uz'): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const profile: UserProfile = {
      ownerId: user.uid,
      displayName: clamp(user.displayName || user.email?.split('@')[0] || 'LifePilot User', LIMITS.DISPLAY_NAME_MAX) || 'LifePilot User',
      email: clamp(user.email || '', LIMITS.EMAIL_MAX),
      photoURL: clamp(user.photoURL || '', LIMITS.PHOTO_URL_MAX),
      language: preferredLang,
      theme: 'light',
      notificationsEnabled: true,
      soundEnabled: true,
      soundChoice: 'chime',
      defaultReminderLead: 10,
      timeZone: clamp(getUserTimeZone(), LIMITS.TZ_MAX) || 'UTC',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function updateUserProfileDoc(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'photoURL'
      | 'language'
      | 'theme'
      | 'notificationsEnabled'
      | 'soundEnabled'
      | 'soundChoice'
      | 'defaultReminderLead'
      | 'timeZone'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) clean.displayName = clamp(patch.displayName, LIMITS.DISPLAY_NAME_MAX) || 'User';
  if (patch.photoURL !== undefined) clean.photoURL = clamp(patch.photoURL, LIMITS.PHOTO_URL_MAX);
  if (patch.language !== undefined) clean.language = patch.language;
  if (patch.theme !== undefined) clean.theme = patch.theme;
  if (patch.notificationsEnabled !== undefined) clean.notificationsEnabled = Boolean(patch.notificationsEnabled);
  if (patch.soundEnabled !== undefined) clean.soundEnabled = Boolean(patch.soundEnabled);
  if (patch.soundChoice !== undefined) clean.soundChoice = patch.soundChoice;
  if (patch.defaultReminderLead !== undefined) {
    clean.defaultReminderLead = Math.max(0, Math.min(1440, Number(patch.defaultReminderLead) || 0));
  }
  if (patch.timeZone !== undefined) clean.timeZone = clamp(patch.timeZone, LIMITS.TZ_MAX) || 'UTC';

  try {
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Real-time Subscriptions (quota-bounded, strictly owner-scoped) ---
export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  uid: string,
  maxDocs: number,
  onData: (items: T[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, collectionName), where('ownerId', '==', uid), limit(maxDocs));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...(d.data() as Omit<T, 'id'>), id: d.id } as T));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, collectionName);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

// --- Tasks CRUD ---
export async function createTask(
  uid: string,
  input: {
    title: string;
    description: string;
    notes: string;
    date: string;
    time: string;
    priority: Priority;
    category: Category;
  }
): Promise<string> {
  const id = makeId('task');
  const payload = {
    ownerId: uid,
    title: clamp(input.title, LIMITS.TITLE_MAX) || 'Untitled',
    description: clamp(input.description, LIMITS.DESC_MAX),
    notes: clamp(input.notes, LIMITS.NOTES_MAX),
    date: ensureDate(input.date),
    time: ensureTime(input.time, false),
    priority: input.priority,
    category: input.category,
    completed: false,
    completedAt: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'tasks', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `tasks/${id}`);
  }
}

export async function updateTask(
  id: string,
  patch: Partial<
    Pick<TaskItem, 'title' | 'description' | 'notes' | 'date' | 'time' | 'priority' | 'category' | 'completed' | 'completedAt'>
  >
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.title !== undefined) clean.title = clamp(patch.title, LIMITS.TITLE_MAX) || 'Untitled';
  if (patch.description !== undefined) clean.description = clamp(patch.description, LIMITS.DESC_MAX);
  if (patch.notes !== undefined) clean.notes = clamp(patch.notes, LIMITS.NOTES_MAX);
  if (patch.date !== undefined) clean.date = ensureDate(patch.date);
  if (patch.time !== undefined) clean.time = ensureTime(patch.time, false);
  if (patch.priority !== undefined) clean.priority = patch.priority;
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.completed !== undefined) clean.completed = Boolean(patch.completed);
  if (patch.completedAt !== undefined) clean.completedAt = clamp(patch.completedAt, 40);
  try {
    await updateDoc(doc(db, 'tasks', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tasks/${id}`);
  }
}

export async function deleteTask(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'tasks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `tasks/${id}`);
  }
}

// --- Reminders CRUD ---
export async function createReminder(
  uid: string,
  input: {
    title: string;
    description: string;
    scheduledDate: string;
    scheduledTime: string;
    repeat: RepeatOption;
    customIntervalDays: number;
    category: Category;
    soundEnabled: boolean;
    soundChoice: SoundChoice;
  }
): Promise<string> {
  const id = makeId('rem');
  const date = ensureDate(input.scheduledDate);
  const time = ensureTime(input.scheduledTime, true);
  const payload = {
    ownerId: uid,
    title: clamp(input.title, LIMITS.TITLE_MAX) || 'Reminder',
    description: clamp(input.description, LIMITS.DESC_MAX),
    scheduledDate: date,
    scheduledTime: time,
    scheduledIso: combineDateTimeIso(date, time).slice(0, 40),
    timeZone: clamp(getUserTimeZone(), LIMITS.TZ_MAX) || 'UTC',
    repeat: input.repeat,
    customIntervalDays: input.repeat === 'custom' ? Math.max(1, Math.min(3650, Math.round(input.customIntervalDays || 1))) : 0,
    category: input.category,
    soundEnabled: Boolean(input.soundEnabled),
    soundChoice: input.soundChoice,
    status: 'active' as ReminderStatus,
    notified: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'reminders', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reminders/${id}`);
  }
}

export async function updateReminder(
  id: string,
  patch: Partial<Omit<ReminderItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.title !== undefined) clean.title = clamp(patch.title, LIMITS.TITLE_MAX) || 'Reminder';
  if (patch.description !== undefined) clean.description = clamp(patch.description, LIMITS.DESC_MAX);
  if (patch.scheduledDate !== undefined) clean.scheduledDate = ensureDate(patch.scheduledDate);
  if (patch.scheduledTime !== undefined) clean.scheduledTime = ensureTime(patch.scheduledTime, true);
  if (patch.scheduledIso !== undefined) clean.scheduledIso = clamp(patch.scheduledIso, 40);
  if (patch.timeZone !== undefined) clean.timeZone = clamp(patch.timeZone, LIMITS.TZ_MAX) || 'UTC';
  if (patch.repeat !== undefined) clean.repeat = patch.repeat;
  if (patch.customIntervalDays !== undefined) {
    clean.customIntervalDays = Math.max(0, Math.min(3650, Math.round(patch.customIntervalDays || 0)));
  }
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.soundEnabled !== undefined) clean.soundEnabled = Boolean(patch.soundEnabled);
  if (patch.soundChoice !== undefined) clean.soundChoice = patch.soundChoice;
  if (patch.status !== undefined) clean.status = patch.status;
  if (patch.notified !== undefined) clean.notified = Boolean(patch.notified);

  try {
    await updateDoc(doc(db, 'reminders', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
  }
}

export async function deleteReminder(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reminders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reminders/${id}`);
  }
}

// --- Planner CRUD ---
export async function createPlannerEntry(
  uid: string,
  input: {
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
    category: Category;
  }
): Promise<string> {
  const id = makeId('plan');
  const payload = {
    ownerId: uid,
    title: clamp(input.title, LIMITS.TITLE_MAX) || 'Activity',
    description: clamp(input.description, LIMITS.PLANNER_DESC_MAX),
    date: ensureDate(input.date),
    startTime: ensureTime(input.startTime, true),
    endTime: ensureTime(input.endTime, false),
    category: input.category,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'planner', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `planner/${id}`);
  }
}

export async function updatePlannerEntry(
  id: string,
  patch: Partial<Pick<PlannerEntry, 'title' | 'description' | 'date' | 'startTime' | 'endTime' | 'category' | 'completed'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.title !== undefined) clean.title = clamp(patch.title, LIMITS.TITLE_MAX) || 'Activity';
  if (patch.description !== undefined) clean.description = clamp(patch.description, LIMITS.PLANNER_DESC_MAX);
  if (patch.date !== undefined) clean.date = ensureDate(patch.date);
  if (patch.startTime !== undefined) clean.startTime = ensureTime(patch.startTime, true);
  if (patch.endTime !== undefined) clean.endTime = ensureTime(patch.endTime, false);
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.completed !== undefined) clean.completed = Boolean(patch.completed);
  try {
    await updateDoc(doc(db, 'planner', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `planner/${id}`);
  }
}

export async function deletePlannerEntry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'planner', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `planner/${id}`);
  }
}

// --- Habits CRUD ---
export async function createHabit(
  uid: string,
  input: {
    name: string;
    description: string;
    frequency: HabitFrequency;
    goalPerPeriod: number;
    category: Category;
  }
): Promise<string> {
  const id = makeId('habit');
  const payload = {
    ownerId: uid,
    name: clamp(input.name, LIMITS.HABIT_NAME_MAX) || 'Habit',
    description: clamp(input.description, LIMITS.HABIT_DESC_MAX),
    frequency: input.frequency,
    goalPerPeriod: Math.max(1, Math.min(30, Math.round(input.goalPerPeriod || 1))),
    category: input.category,
    completedDates: [] as string[],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'habits', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `habits/${id}`);
  }
}

export async function updateHabit(
  id: string,
  patch: Partial<Pick<HabitItem, 'name' | 'description' | 'frequency' | 'goalPerPeriod' | 'category' | 'completedDates'>>
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.name !== undefined) clean.name = clamp(patch.name, LIMITS.HABIT_NAME_MAX) || 'Habit';
  if (patch.description !== undefined) clean.description = clamp(patch.description, LIMITS.HABIT_DESC_MAX);
  if (patch.frequency !== undefined) clean.frequency = patch.frequency;
  if (patch.goalPerPeriod !== undefined) {
    clean.goalPerPeriod = Math.max(1, Math.min(30, Math.round(patch.goalPerPeriod || 1)));
  }
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.completedDates !== undefined) {
    clean.completedDates = patch.completedDates
      .filter((d) => LIMITS.DATE_RE.test(d))
      .slice(-LIMITS.HABIT_DATES_MAX);
  }
  try {
    await updateDoc(doc(db, 'habits', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `habits/${id}`);
  }
}

export async function deleteHabit(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'habits', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `habits/${id}`);
  }
}

// --- Notifications CRUD ---
export async function createNotification(
  uid: string,
  input: {
    title: string;
    message: string;
    kind: NotificationKind;
    relatedId: string;
    relatedRoute: AppRoute;
  }
): Promise<string> {
  const id = makeId('notif');
  const payload = {
    ownerId: uid,
    title: clamp(input.title, LIMITS.TITLE_MAX) || 'LifePilot',
    message: clamp(input.message, LIMITS.NOTIF_MSG_MAX),
    kind: input.kind,
    relatedId: clamp(input.relatedId, 128),
    relatedRoute: input.relatedRoute,
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'notifications', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${id}`);
  }
}

export async function markNotificationRead(id: string, read = true): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', id), {
      read,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

export async function markAllNotificationsRead(items: NotificationItem[]): Promise<void> {
  const unread = items.filter((n) => !n.read);
  if (!unread.length) return;
  try {
    const batch = writeBatch(db);
    unread.slice(0, 450).forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function deleteNotification(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notifications', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notifications/${id}`);
  }
}

// --- Delete All User Data (for Settings > Data) ---
export async function deleteAllUserData(uid: string): Promise<void> {
  const collections = ['tasks', 'reminders', 'planner', 'habits', 'notifications'];
  try {
    for (const col of collections) {
      const snap = await getDocs(query(collection(db, col), where('ownerId', '==', uid), limit(250)));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'user-data-wipe');
  }
}
