import { Global, Module } from "@nestjs/common";
import {
  PasswordResetMailer,
  RegistrationMailer,
} from "../identity-access/application";
import { RegistrationMail } from "./application/registration-mail";
import { PrismaModule } from "../../shared/infrastructure/prisma/prisma.module";
import { CommentMailer } from "./application/comment-mailer";
import { CommentMailService } from "./application/comment-mail.service";
import { DeadlineMailer } from "./application/deadline-mailer";
import { DigestService } from "./application/digest.service";
import { DigestRepository } from "./application/ports/digest.repository";
import { DigestJobs } from "./infrastructure/digest.jobs";
import { PrismaDigestRepository } from "./infrastructure/persistence/prisma-digest.repository";
import { DeadlineMailService } from "./application/deadline-mail.service";
import { EmailPreferencesService } from "./application/email-preferences.service";
import { EmailService } from "./application/email.service";
import { InAppNotifier } from "./application/in-app-notifier";
import { MentionMailer } from "./application/mention-mailer";
import { NotificationsService } from "./application/notifications.service";
import { Notifier } from "./application/notifier";
import { PasswordResetMail } from "./application/password-reset-mail";
import {
  EmailLogRepository,
  EmailPreferenceRepository,
} from "./application/ports/email.repository";
import { MailTransport } from "./application/ports/mail-transport";
import { NotificationRepository } from "./application/ports/notification.repository";
import { NodemailerMailTransport } from "./infrastructure/mail-transport";
import { NotificationsAccountDeletion } from "./infrastructure/notifications-account-deletion";
import {
  PrismaEmailLogRepository,
  PrismaEmailPreferenceRepository,
} from "./infrastructure/persistence/prisma-email.repository";
import { PrismaNotificationRepository } from "./infrastructure/persistence/prisma-notification.repository";
import { EmailPreferencesController } from "./presentation/email-preferences.controller";
import { NotificationsController } from "./presentation/notifications.controller";

/**
 * notifications (GOALS.md M23): in-app notifications, e-mail and the e-mail
 * preferences. Global, because the other contexts use its ports (Notifier,
 * MentionMailer, DeadlineMailer, CommentMailer) and identity-access's PasswordResetMailer
 * is bound here; RealtimePublisher comes from the shared transport.
 */
@Global()
@Module({
  imports: [PrismaModule],
  controllers: [NotificationsController, EmailPreferencesController],
  providers: [
    NotificationsService,
    EmailService,
    EmailPreferencesService,
    DigestService,
    DigestJobs,
    NotificationsAccountDeletion,
    { provide: Notifier, useClass: InAppNotifier },
    { provide: MentionMailer, useExisting: EmailService },
    { provide: DeadlineMailer, useClass: DeadlineMailService },
    { provide: CommentMailer, useClass: CommentMailService },
    { provide: PasswordResetMailer, useClass: PasswordResetMail },
    { provide: RegistrationMailer, useClass: RegistrationMail },
    { provide: NotificationRepository, useClass: PrismaNotificationRepository },
    { provide: DigestRepository, useClass: PrismaDigestRepository },
    { provide: EmailLogRepository, useClass: PrismaEmailLogRepository },
    {
      provide: EmailPreferenceRepository,
      useClass: PrismaEmailPreferenceRepository,
    },
    { provide: MailTransport, useFactory: () => new NodemailerMailTransport() },
  ],
  exports: [
    Notifier,
    MentionMailer,
    DeadlineMailer,
    CommentMailer,
    PasswordResetMailer,
    RegistrationMailer,
  ],
})
export class NotificationsModule {}
