import { Injectable, NotFoundException } from "@nestjs/common";
import { GHOST_USER_ID } from "../../identity-access/application";
import { RealtimePublisher } from "../../../shared/application/realtime";
import { NotificationRepository } from "./ports/notification.repository";
import type { NewNotification } from "./ports/notification-records";

/** A user's in-app notifications (T44, T72), live through notification:new. */
@Injectable()
export class NotificationsService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly realtime: RealtimePublisher,
  ) {}

  async create(input: NewNotification) {
    // the ghost user 0 (M14) is no one to notify, whoever asks (M16)
    if (input.user_id === GHOST_USER_ID) return null;
    if (!(await this.notifications.userExists(input.user_id))) {
      throw new NotFoundException(`User with ID ${input.user_id} not found!`);
    }
    const notification = await this.notifications.create(input);
    this.realtime.toUser(input.user_id, "notification:new", notification);
    return notification;
  }

  /** GET /notifications: one page, newest first (M37: it had no paging). */
  async findAll(
    userId: number,
    isRead: boolean | undefined,
    { page = 1, limit = 50 }: { page?: number; limit?: number } = {},
  ) {
    const { notifications, total } = await this.notifications.findPageOf(
      userId,
      isRead,
      { skip: (page - 1) * limit, take: limit },
    );
    return {
      data: notifications,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(notificationId: number) {
    const notification = await this.notifications.findById(notificationId);
    if (!notification) {
      throw new NotFoundException(
        `Notification wiht ID ${notificationId} not found!`,
      );
    }
    return notification;
  }

  /** The user's own notification; someone else's is a 404 (review M23). */
  async findOwn(notificationId: number, userId: number) {
    const notification = await this.findOne(notificationId);
    if (notification.user_id !== userId) {
      throw new NotFoundException("Notification not found!");
    }
    return notification;
  }

  async markAsRead(notificationId: number, userId: number) {
    await this.findOwn(notificationId, userId);
    return this.notifications.markRead(notificationId);
  }

  async markManyAsRead(userId: number) {
    const count = await this.notifications.markAllRead(userId);
    return { message: `${count} notifications marked as read!` };
  }

  /**
   * #160: reading a chat room reads its chat notifications up to the message
   * (all with null); the user's sockets hear which, and the new unread total,
   * so the bell and the chat badge follow without guessing (review).
   */
  async markChatRead(
    userId: number,
    roomId: number,
    upToMessageId: number | null,
  ) {
    const ids = await this.notifications.markChatRead(
      userId,
      roomId,
      upToMessageId,
    );
    if (ids.length === 0) return;
    this.realtime.toUser(userId, "notifications:read", {
      notificationIds: ids,
      unreadCount: await this.notifications.countUnread(userId),
    });
  }

  async getUnreadCount(userId: number) {
    return { unread_count: await this.notifications.countUnread(userId) };
  }

  async remove(notificationId: number, userId: number) {
    await this.findOwn(notificationId, userId);
    await this.notifications.delete(notificationId);
    return {
      message: "Notification was successfully deleted!",
      notification_id: notificationId,
    };
  }
}
