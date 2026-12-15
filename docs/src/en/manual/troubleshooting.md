---
description: What helps with error messages when signing in, uploading and working, and frequent questions.
appRoutes: []
---

# Problems and questions

## Signing in

### Too many attempts

> <Ui k="auth.error.accountLocked" />

After **five** wrong passwords within 15 minutes your account is locked for 15 minutes, also for the right password. That slows down anyone trying out passwords. Wait the 15 minutes; if you don't remember your password, reset it afterwards with <Ui k="auth.login.forgot" />.

> <Ui k="auth.error.tooMany" />

This limit counts requests per internet connection. At school many devices often share one connection; if very many sign in at once there, it can hit you too, even without a typo. Wait a minute. If it happens often, tell the operations team.

The same limit applies to signing up, <Ui k="auth.login.forgot" />, changing the password and two-factor authentication.

### Wrong username or password

> <Ui k="auth.error.credentials" />

- Check caps lock and the keyboard language.
- The e-mail address works instead of the username.
- If you have only signed in with Google so far, you have no password: use <Ui k="auth.login.google" />.
- Otherwise: [Forgotten password](./sign-in#forgotten-password).

### E-mail not confirmed yet

> <Ui k="auth.error.unverified" />

Open the new e-mail and click the link. No e-mail? Look in your spam folder and check that the address is right; otherwise the administration helps.

### The link is invalid or has expired

Confirmation links are valid for 24 hours, password reset links for 30 minutes and only once. Ask for a new one: to confirm, just sign in; to reset, use <Ui k="auth.login.forgot" /> again.

### The two-factor code is refused

> <Ui k="auth.error.code" />

- Take the code shown **right now**, not one about to expire.
- Set your phone's clock to automatic (network time). If it is off, the codes are wrong.
- If you have EffSync in the app several times, take the newest entry.
- Phone lost: the administration resets the two-factor authentication.

### Signing in with Google fails

> <Ui k="auth.error.googleAccount" />

The e-mail address of your Google account belongs to an EffSync account that is linked to a **different** Google account. Sign in with username and password, or pick the right account at Google.

### I was signed out all of a sudden

That is no error if

- your sign-in is older than 7 days,
- you changed or reset your password (then the sign-in ends on all other devices),
- you turned on two-factor authentication (then every sign-in ends),
- you signed this device out under [Signed-in devices](./profile#signed-in-devices).

Just sign in again.

### The server can't be reached

> <Ui k="auth.error.offline" />

Check your internet connection. If the internet works and EffSync still doesn't, the server is down right now; try again later or tell the operations team.

## Working

### The file won't upload

- <Ui k="upload.tooLarge" /> Make the file smaller, for example a PDF instead of photos, or split it.
- Wrong format: <Ui k="upload.badType" /> Save the file in one of these formats.
- More than five uploads within a minute are slowed down too; wait a moment.
- If the task is locked, no submission goes in any more (see below).

### "blob:" shows in the address when opening a file

That is right. The browser shows a copy of the document that exists only in this tab. You can't pass this link on; share the task instead, or send the file in the chat.

### I can't edit or move a task

- If it shows <Ui k="board.locked" />, it is locked: overdue, graded or by hand. See [Locked tasks](./tasks#locked-tasks).
- You aren't a member, or your right isn't enough. See [Members and rights](./tasks#members-and-rights).

### I can't set a task to Done

<Ui k="board.needs100" />. Set the progress to 100 %, or tick off all subtasks.

### An area is missing in the navigation

Which areas you see depends on your role ([Overview](./overview#which-areas-you-see)). <Ui k="account.permissions" /> shows your roles. If you miss something, ask the administration.

### I get no e-mails

- Is anything turned on under [E-mail notifications](./profile#e-mail-notifications)?
- Look in your spam folder.
- With the <Ui k="email.digest" /> on, comments come together at 7 am, not one by one.

### The app shows "No connection"

The device is offline. Once the internet is back, reload the page. See [Installing the app](./app#without-internet).

## Help in the app

The question mark at the top right, between the bell and your initials (<Ui k="help.link" />), opens this manual on the page for the screen you are on. On the sign-in page, <Ui k="help.link" /> is at the top left.
