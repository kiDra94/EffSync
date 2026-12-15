---
description: Konten, Rollen und Rechte, das Audit-Log, Fächer, Räume und Abteilungen (für Admins).
appRoutes: [AdminUsers, AuditLog, SubjectList, RoomList, DepartmentList]
---

# Verwaltung

Die Bereiche unter <Ui k="nav.admin" /> in der Navigation sieht nur, wer die Rolle <Ui k="role.admin" /> oder <Ui k="role.superuser" /> hat.

## Konten

<Ui k="nav.users" /> → Reiter <Ui k="admin.tab.accounts" />. Links stehen alle Personen. Suche über <Ui k="admin.search" />; ein Klick zeigt rechts das Konto.

![Die Verwaltung der Konten](/screenshots/de/admin-users.webp)

- **Anlegen:** <Ui k="admin.newAccount" />, dann <Ui k="admin.username" /> (<Ui k="admin.usernameHint" />), <Ui k="admin.email" />, <Ui k="admin.firstname" />, <Ui k="admin.lastname" /> und ein erstes <Ui k="admin.password" />. <Ui k="admin.passwordHint" /> Ein neues Konto bekommt die Rolle <Ui k="role.student" />; eine andere gibst du ihm unter [Rollen und Rechte](#rollen-und-rechte).
- **Ändern:** <Ui k="admin.editAccount" />.
- **Ansehen:** <Ui k="admin.viewProfile" /> öffnet das Profil der Person.
- **Löschen:** <Ui k="admin.deleteAccount" />, dann <Ui k="admin.deleteForGood" />. Geteilte Inhalte (Aufgaben, Chat, Dokumente) bleiben unter <Ui k="comments.deletedUser" /> erhalten.

Wer sich selbst registriert, bekommt die Rolle <Ui k="role.student" />. Lehrkräfte bekommen ihre Rolle von dir.

## Rollen und Rechte

Reiter <Ui k="admin.tab.access" />: Person links wählen, dann rechts

- <Ui k="admin.addRole" />: eine Rolle aus der Liste wählen, zum Beispiel <Ui k="role.teacher" />. Das x an einer Rolle nimmt sie wieder weg. <Ui k="admin.lastHolder" :p="{ name: '…' }" />
- <Ui k="admin.addPermission" />: ein einzelnes Recht, auch befristet mit <Ui k="admin.validFrom" /> und <Ui k="admin.validTo" />. <Ui k="admin.validToHint" />

Normalerweise reichen Rollen. Direkte Rechte sind für Ausnahmen, zum Beispiel eine Lehrkraft, die für ein Semester Stundenpläne pflegt.

Reiter <Ui k="admin.tab.system" />: Hier legst du fest, welche Rechte eine Rolle hat. Jedes Recht hat die Flags <Ui k="admin.flag.read" />, <Ui k="admin.flag.write" /> und <Ui k="admin.flag.execute" />; sie gelten für alle Rollen mit diesem Recht. Jede Änderung wird sofort gespeichert.

::: warning Vorsicht bei der Systemkonfiguration
Eine Änderung hier gilt sofort für alle mit dieser Rolle. Nimm der Rolle <Ui k="role.admin" /> keine Rechte weg, die du selbst zum Zurückändern brauchst.
:::

## Zwei-Faktor-Authentifizierung zurücksetzen

Hat jemand das Handy mit der Authenticator-App verloren, kann sich die Person nicht mehr anmelden. Im Reiter <Ui k="admin.tab.accounts" /> zeigt das Konto unter <Ui k="admin.twoFactor" />, ob die 2FA <Ui k="admin.twoFactorOn" /> ist. Dann gibt es den Knopf <Ui k="admin.resetTwoFactor" />; nach der Rückfrage meldet sich die Person nur mit dem Passwort an und richtet die 2FA im Profil neu ein. Beim eigenen Konto fehlt der Knopf: Deine eigene 2FA schaltest du im Profil ab.

## Audit-Log

<Ui k="nav.audit" />: <Ui k="audit.sub" />

![Das Audit-Log](/screenshots/de/audit-log.webp)

Filtere mit <Ui k="audit.action" /> (<Ui k="audit.actionHint" />), <Ui k="audit.from" /> und <Ui k="audit.to" />, dann <Ui k="audit.filter" />. Mit <Ui k="audit.newer" /> und <Ui k="audit.older" /> blätterst du. Eine gelöschte Aufgabe ist mit <Ui k="audit.deleted" /> markiert.

## Fächer, Räume und Abteilungen

Drei Listen mit derselben Bedienung: Suchfeld oben, Knopf zum Anlegen, Stift zum Bearbeiten, Papierkorb zum Löschen. Vor dem Löschen tippst du zur Bestätigung den Namen ein.

| Bereich | Felder | wofür |
| --- | --- | --- |
| <Ui k="nav.subjects" /> | <Ui k="subjects.name" />, <Ui k="subjects.short" /> | die Fächer im Stundenplan |
| <Ui k="nav.rooms" /> | <Ui k="rooms.name" />, <Ui k="rooms.type" />, <Ui k="rooms.capacity" />, <Ui k="rooms.building" /> | die Räume im Stundenplan |
| <Ui k="nav.departments" /> | <Ui k="departments.name" /> | die Abteilungen, denen Klassen angehören |

Die Reihenfolge beim Einrichten einer Schule: Abteilungen, Fächer und Räume → [Stundenpläne](./calendar#stundenplane-pflegen-verwaltung) → [Klassen](./classes#klassen-anlegen-verwaltung) → Konten und Rollen.
