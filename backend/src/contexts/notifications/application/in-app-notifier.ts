import { Injectable } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { Notifier, type NotificationRequest } from "./notifier";

/** The Notifier port on the in-app notifications (M16, in the context since M23). */
@Injectable()
export class InAppNotifier extends Notifier {
  constructor(private readonly notifications: NotificationsService) {
    super();
  }

  async notify({ userId, type, text, chat }: NotificationRequest) {
    await this.notifications.create({
      user_id: userId,
      type,
      text,
      ...(chat && {
        chat_room_id: chat.roomId,
        chat_message_id: chat.messageId,
      }),
    });
  }

  async markChatRead(
    userId: number,
    roomId: number,
    upToMessageId: number | null,
  ) {
    await this.notifications.markChatRead(userId, roomId, upToMessageId);
  }
}
