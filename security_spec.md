# LifePilot Security Specification

## 1. Data Invariants
1. Every document in `users`, `tasks`, `reminders`, `planner`, `habits`, `notifications`, and `users/{userId}/fcmTokens` belongs strictly to a single authenticated owner (`ownerId == request.auth.uid`).
2. `ownerId` and `createdAt` are immutable after document creation.
3. All `create` operations must set `createdAt == request.time` and `updatedAt == request.time`.
4. All `update` operations must set `updatedAt == request.time` and pass `isValid[Entity]()` schema checks plus `affectedKeys().hasOnly(...)`.
5. No user may read, list, update, or delete another user's profile, PII (`email`), tasks, reminders, planner entries, habits, notifications, or FCM tokens.
6. Every document ID path variable is validated by `isValidId(id)` on single-document operations (`get`, `create`, `update`, `delete`).
7. Every string field has explicit `.size()` bounds; arrays (`completedDates`) are strictly bounded (`<= 400`) with first-element type/format checks when non-empty.
8. `allow list` rules explicitly enforce `resource.data.ownerId == request.auth.uid` (no blanket signed-in listing).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Task Create**: `{ ownerId: "victim-uid", title: "Hack", ... }` -> Denied because `ownerId != request.auth.uid`.
2. **Shadow Field Injection on Task Create**: `{ ...validTask, isAdmin: true }` -> Denied by `keys().hasOnly(...)`.
3. **PII Cross-User Read on `/users/otherUid`**: Signed-in user reads another user's profile -> Denied by `userId == request.auth.uid`.
4. **Unscoped List Query on `/tasks`**: Query without `where('ownerId', '==', uid)` -> Denied by `resource.data.ownerId == request.auth.uid`.
5. **Immutable Owner Tamper on Update**: Update `tasks/{id}` changing `ownerId` -> Denied by `incoming().ownerId == existing().ownerId`.
6. **Client-Forged Timestamp on Create**: `{ ...validTask, createdAt: "2020-01-01T00:00:00Z" }` -> Denied by `createdAt == request.time`.
7. **Oversized Title Poisoning**: `{ ...validTask, title: "a".repeat(500) }` -> Denied by `title.size() <= 160`.
8. **Invalid Date Format on Reminder**: `{ ...validReminder, scheduledDate: "not-a-date" }` -> Denied by regex `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`.
9. **ID Poisoning on Document Path**: Create `/tasks/invalid$id!with*badchars` -> Denied by `isValidId(taskId)`.
10. **Array Overflow on Habit**: `{ ...validHabit, completedDates: [...401 dates] }` -> Denied by `completedDates.size() <= 400`.
11. **Value Poisoning on Update**: Update `tasks/{id}` setting `priority: "super-critical"` -> Denied by enum guard in `isValidTask()`.
12. **Unverified Email Write**: Authenticated user with `email_verified: false` writes to `/tasks/{id}` -> Denied by `isVerifiedUser()`.

## 3. Red Team Audit Summary
- **Shadow Update Test**: Every collection uses `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update. Pass.
- **Email Spoofing Test**: No email-string admin shortcuts exist; access is purely UID-scoped with `email_verified == true`. Pass.
- **PII Blanket Test**: `/users/{userId}` restricts `get` strictly to `userId == request.auth.uid` and denies `list`. Pass.
- **Query Trust Test**: Every `allow list` checks `resource.data.ownerId == request.auth.uid`. Pass.
- **Value Poisoning Test**: Every `allow update` calls `isValid[Entity](incoming())` first. Pass.
