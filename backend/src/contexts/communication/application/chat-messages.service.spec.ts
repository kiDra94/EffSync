import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { Notifier } from "../../notifications/application";
import { PrismaService } from "../../../shared/infrastructure/prisma/prisma.service";
import { PrismaUnitOfWork } from "../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { PrismaChatMessageRepository } from "../infrastructure/persistence/prisma-chat-message.repository";
import { ChatMessagesService } from "./chat-messages.service";
import { AttachmentAccess } from "./ports/attachment-access";

describe("ChatMessagesService", () => {
  let service: ChatMessagesService;
  const prisma = {
    chat_room_users: { findFirst: jest.fn(), count: jest.fn() },
    chat_messages: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    chat_rooms: { findUnique: jest.fn() },
    // the unit of work runs createMsg in a transaction (FE12)
    $transaction: jest.fn(),
  };
  prisma.$transaction.mockImplementation(
    (work: (tx: typeof prisma) => unknown) => work(prisma),
  );
  const attachments = { canRead: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    const unitOfWork = new PrismaUnitOfWork(prisma as unknown as PrismaService);
    service = new ChatMessagesService(
      new PrismaChatMessageRepository(unitOfWork),
      unitOfWork,
      { notify: jest.fn() } as unknown as Notifier,
      attachments as unknown as AttachmentAccess,
    );
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  // #147 FE12 (decision K12): an attachment is a document the sender may
  // read; the membership is checked first (FE12 review)
  describe("createMsg with an attachment", () => {
    const input = { room_id: 2, user_id: 4, message: "Plan", role: "student" };
    const member = (isMember: boolean) => {
      prisma.chat_rooms.findUnique.mockResolvedValue({ room_id: 2 });
      prisma.chat_room_users.count.mockResolvedValue(isMember ? 1 : 0);
    };

    it("checks the membership before the attachment", async () => {
      member(false);
      await expect(
        service.createMsg({ ...input, file_path: "document:9" }),
      ).rejects.toThrow("User not in Chatroom!");
      expect(attachments.canRead).not.toHaveBeenCalled();
    });

    it("refuses a file_path that isn't document:<id> with 400", async () => {
      member(true);
      await expect(
        service.createMsg({ ...input, file_path: "/etc/passwd" }),
      ).rejects.toThrow(BadRequestException);
      expect(attachments.canRead).not.toHaveBeenCalled();
      expect(prisma.chat_messages.create).not.toHaveBeenCalled();
    });

    it("refuses a document the sender can't read with 403, asked with the role", async () => {
      member(true);
      attachments.canRead.mockResolvedValue(false);
      await expect(
        service.createMsg({ ...input, file_path: "document:9" }),
      ).rejects.toThrow(ForbiddenException);
      expect(attachments.canRead).toHaveBeenCalledWith(9, 4, "student");
      expect(prisma.chat_messages.create).not.toHaveBeenCalled();
    });
  });

  // T96 (M6): only an active member reads a room's messages
  describe("findByRoom", () => {
    it("returns the messages to an active member", async () => {
      prisma.chat_room_users.findFirst.mockResolvedValue({ room_id: 2 });

      await service.findByRoom(2, 4);

      expect(prisma.chat_room_users.findFirst).toHaveBeenCalledWith({
        where: { room_id: 2, user_id: 4, left_at: null },
      });
      expect(prisma.chat_messages.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { room_id: 2 } }),
      );
    });

    it("refuses anyone who isn't an active member with 403", async () => {
      prisma.chat_room_users.findFirst.mockResolvedValue(null);

      await expect(service.findByRoom(1, 9)).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.chat_messages.findMany).not.toHaveBeenCalled();
    });
  });

  // T96 (M6 review): only the author who is still a member edits or deletes a message
  describe("assertCanModify", () => {
    it("returns the message for its author who is still a member", async () => {
      prisma.chat_messages.findUnique.mockResolvedValue({
        message_id: 7,
        room_id: 2,
        user_id: 4,
      });
      prisma.chat_room_users.findFirst.mockResolvedValue({ room_id: 2 });

      await expect(service.assertCanModify(7, 4)).resolves.toMatchObject({
        message_id: 7,
      });
      expect(prisma.chat_room_users.findFirst).toHaveBeenCalledWith({
        where: { room_id: 2, user_id: 4, left_at: null },
      });
    });

    it("refuses another user's message", async () => {
      prisma.chat_messages.findUnique.mockResolvedValue({
        room_id: 2,
        user_id: 4,
      });

      await expect(service.assertCanModify(7, 9)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("refuses the author after they left the room", async () => {
      prisma.chat_messages.findUnique.mockResolvedValue({
        room_id: 2,
        user_id: 4,
      });
      prisma.chat_room_users.findFirst.mockResolvedValue(null);

      await expect(service.assertCanModify(7, 4)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("throws 404 for an unknown message", async () => {
      prisma.chat_messages.findUnique.mockResolvedValue(null);

      await expect(service.assertCanModify(7, 4)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
