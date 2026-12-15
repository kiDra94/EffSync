/**
 * The HTML of the e-mails (moved from EmailService in M23). Text from users
 * (titles, names, comments) is escaped (review M23); the links go to the
 * frontend (FRONTEND_URL, like the password-reset link).
 */
import { frontendUrl } from "../../../shared/application/frontend-url";
import type { DigestGroup, DigestSection } from "../domain/digest";

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Text as HTML: no markup or links from users in the app's mails. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

/** The password-reset mail (T52, M13). */
export function generatePasswordResetEmailHtml(link: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Passwort zurücksetzen</h2>
      <p>Für dein EffSync-Konto wurde ein neues Passwort angefordert.</p>
      <p><a href="${link}" style="background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Neues Passwort festlegen</a></p>
      <p>Der Link ist 30 Minuten gültig und funktioniert nur einmal. Wenn du kein neues Passwort angefordert hast, kannst du diese E-Mail ignorieren.</p>
    </div>
  `;
}
/** #174 SR10: the link that confirms a registered address. */
export function generateEmailConfirmationHtml(link: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>E-Mail-Adresse bestätigen</h2>
      <p>Mit dieser Adresse wurde ein EffSync-Konto registriert.</p>
      <p><a href="${link}" style="background: #667eea; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Adresse bestätigen</a></p>
      <p>Der Link ist 24 Stunden gültig. Wenn du dich nicht registriert hast, kannst du diese E-Mail ignorieren.</p>
    </div>
  `;
}

/** #174 SR10: someone registered with an address that has an account. */
export function generateAccountExistsHtml(
  loginLink: string,
  resetLink: string,
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Du hast schon ein Konto</h2>
      <p>Jemand wollte mit dieser Adresse ein neues EffSync-Konto anlegen. Zu ihr gibt es bereits ein Konto, deshalb wurde kein neues erstellt.</p>
      <p><a href="${loginLink}">Zur Anmeldung</a> · <a href="${resetLink}">Passwort vergessen?</a></p>
      <p>Wenn du das nicht warst, kannst du diese E-Mail ignorieren.</p>
    </div>
  `;
}

/** The deadline reminder (T46). */
export function generateDeadlineEmailHtml(
  taskTitle: string,
  deadline: Date,
  daysUntilDeadline: number,
): string {
  const formattedDate = deadline.toLocaleDateString("de-DE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const icon = daysUntilDeadline <= 0 ? "🚨" : "⏰";

  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; }
        .content { padding: 20px; background: #f9f9f9; border-radius: 8px; margin-top: 20px; }
        .button { background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 15px; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>${icon} ${daysUntilDeadline <= 0 ? "Aufgabe ist überfällig!" : "Aufgabe Erinnerung"}</h2>
        </div>
        <div class="content">
          <p>Hallo,</p>
          <p>deine Aufgabe <strong>"${escapeHtml(taskTitle)}"</strong> ${daysUntilDeadline <= 0 ? "ist überfällig!" : `ist fällig am <strong>${formattedDate}</strong>`}.</p>
          
          ${daysUntilDeadline > 0 ? `<p>Es bleiben noch <strong>${daysUntilDeadline} Tag(e)</strong> bis zur Deadline.</p>` : `<p><strong>Bitte kümmere dich um diese Aufgabe!</strong></p>`}
          
          <p>Melde dich in EffSync an, um mehr Details zu sehen und die Aufgabe zu bearbeiten.</p>
          
          <a href="${frontendUrl()}/tasks" class="button">Zur Aufgabe</a>
        </div>
        <div class="footer">
          <p>Dies ist eine automatische E-Mail. Bitte antworte nicht auf diese E-Mail.</p>
          <p>© EffSync ${new Date().getFullYear()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
/** The `@mention` mail (T09). */
export function generateMentionEmailHtml(
  mentionerName: string,
  taskTitle: string,
  commentExcerpt: string,
): string {
  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 8px; }
        .content { padding: 20px; background: #f9f9f9; border-radius: 8px; margin-top: 20px; }
        .quote { background: #e8f4f8; border-left: 4px solid #667eea; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .button { background-color: #f5576c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 15px; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>📢 Du wurdest erwähnt!</h2>
        </div>
        <div class="content">
          <p>Hallo,</p>
          <p><strong>${escapeHtml(mentionerName)}</strong> hat dich in einem Kommentar erwähnt:</p>
          <p><strong>Aufgabe:</strong> ${escapeHtml(taskTitle)}</p>
          
          <div class="quote">
            <p><strong>Kommentar:</strong></p>
            <p>"${escapeHtml(commentExcerpt)}"</p>
          </div>
          
          <p>Schau vorbei, um die vollständige Diskussion zu sehen!</p>
          
          <a href="${frontendUrl()}/tasks" class="button">Zum Kommentar</a>
        </div>
        <div class="footer">
          <p>Dies ist eine automatische E-Mail. Bitte antworte nicht auf diese E-Mail.</p>
          <p>© EffSync ${new Date().getFullYear()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
/** The mail for a new comment (#161), in the style of the mention mail. */
export function generateCommentEmailHtml(
  commenterName: string,
  taskTitle: string,
  commentExcerpt: string,
): string {
  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; }
        .content { padding: 20px; background: #f9f9f9; border-radius: 8px; margin-top: 20px; }
        .quote { background: #e8f4f8; border-left: 4px solid #667eea; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .button { background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 15px; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>💬 Neuer Kommentar</h2>
        </div>
        <div class="content">
          <p>Hallo,</p>
          <p><strong>${escapeHtml(commenterName)}</strong> hat eine Aufgabe kommentiert, an der du beteiligt bist:</p>
          <p><strong>Aufgabe:</strong> ${escapeHtml(taskTitle)}</p>

          <div class="quote">
            <p><strong>Kommentar:</strong></p>
            <p>"${escapeHtml(commentExcerpt)}"</p>
          </div>

          <a href="${frontendUrl()}/tasks" class="button">Zum Kommentar</a>
        </div>
        <div class="footer">
          <p>Du bekommst diese E-Mail, weil Kommentar-E-Mails in deinen Einstellungen eingeschaltet sind.</p>
          <p>© EffSync ${new Date().getFullYear()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

const DIGEST_HEADINGS: Record<DigestGroup, string> = {
  deadlines: "⏰ Fristen",
  tasks: "✅ Aufgaben",
  documents: "📄 Dokumente",
  chat: "💬 Chat",
  other: "🔔 Sonstiges",
};

/** One digest line; a chat room's messages as their number and the newest. */
function digestLineHtml(text: string, count: number): string {
  if (count === 1) return `<li>${escapeHtml(text)}</li>`;
  return `<li><strong>${count} neue Nachrichten</strong>, zuletzt: ${escapeHtml(text)}</li>`;
}

/** The digest (#161, P4): the unread notifications, grouped like the bell. */
export function generateDigestEmailHtml(
  period: "daily" | "weekly",
  sections: DigestSection[],
  total: number,
): string {
  const since = period === "daily" ? "seit gestern" : "seit letzter Woche";
  const body = sections
    .map(
      (section) => `
          <h3>${DIGEST_HEADINGS[section.group]}</h3>
          <ul>
            ${section.lines.map((line) => digestLineHtml(line.text, line.count)).join("\n            ")}
            ${section.more > 0 ? `<li class="more">und ${section.more} weitere</li>` : ""}
          </ul>`,
    )
    .join("");
  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; }
        .content { padding: 20px; background: #f9f9f9; border-radius: 8px; margin-top: 20px; }
        h3 { margin: 20px 0 8px; font-size: 16px; }
        ul { margin: 0; padding-left: 20px; }
        .more { color: #777; list-style: none; margin-left: -20px; }
        .button { background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 20px; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>📬 Deine ${period === "daily" ? "tägliche" : "wöchentliche"} Zusammenfassung</h2>
        </div>
        <div class="content">
          <p>Hallo,</p>
          <p>${since} hast du <strong>${total} ungelesene Benachrichtigung${total === 1 ? "" : "en"}</strong> in EffSync:</p>
          ${body}
          <a href="${frontendUrl()}/dashboard" class="button">Zu EffSync</a>
        </div>
        <div class="footer">
          <p>Du bekommst diese E-Mail, weil die Zusammenfassung in deinen Einstellungen eingeschaltet ist.</p>
          <p>© EffSync ${new Date().getFullYear()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
