/**
 * Characterization tests for UsersService (GOALS.md M2).
 */
import { PrismaUserRepository } from "../infrastructure/persistence/prisma-user.repository";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { UsersService } from "./users.service";
import { GHOST_USER_ID } from "../domain/ghost-user";
import { PrismaService } from "../../../shared/infrastructure/prisma/prisma.service";
import { AccountDeletionRegistry } from "./account-deletion";
import { CommunicationAccountDeletion } from "../../communication/infrastructure/communication-account-deletion";
import { PrismaUnitOfWork } from "../../../shared/infrastructure/prisma/prisma-unit-of-work";

const DAY = 24 * 60 * 60 * 1000;

function createPrismaMock() {
  // M14: the account deletion's transaction runs on the same mock
  const updateMany = () => ({ updateMany: jest.fn(), deleteMany: jest.fn() });
  const mock = {
    $transaction: jest.fn(),
    $queryRaw: jest.fn().mockResolvedValue([]),
    $executeRaw: jest.fn(),
    chat_messages: updateMany(),
    tasks: updateMany(),
    comments: updateMany(),
    task_grade: updateMany(),
    chat_rooms: updateMany(),
    documents: updateMany(),
    task_activity_log: updateMany(),
    task_templates: updateMany(),
    teachers: { ...updateMany(), findUnique: jest.fn() },
    chat_room_users: updateMany(),
    document_shares: updateMany(),
    notifications: updateMany(),
    notes: { ...updateMany(), findMany: jest.fn().mockResolvedValue([]) },
    notes_users: updateMany(),
    note_documents: updateMany(),
    students: updateMany(),
    classes: { count: jest.fn().mockResolvedValue(0) },
    classes_teachers: { count: jest.fn().mockResolvedValue(0) },
    lesson_slots: { count: jest.fn().mockResolvedValue(0) },
    users: {
      create: jest.fn(),
      // M29: the check for a taken username or e-mail
      findFirst: jest.fn().mockResolvedValue(null),
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      update: jest.fn(),
      delete: jest.fn(),
      findUniqueOrThrow: jest.fn().mockResolvedValue({
        user_id: 3,
        firstname: "Peter",
        lastname: "Schmidt",
        username: "pschmidt",
      }),
    },
    permissions: { findUnique: jest.fn() },
    roles: {
      findUnique: jest.fn(),
      findFirst: jest.fn().mockResolvedValue({ role_id: 2, name: "Student" }),
    },
    user_permissions: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    user_roles: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      count: jest.fn(),
    },
  };
  mock.$transaction.mockImplementation(
    (work: (tx: typeof mock) => Promise<unknown>) => work(mock),
  );
  return mock;
}

describe("UsersService (characterization, M2)", () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: UsersService;

  beforeEach(() => {
    prisma = createPrismaMock();
    // the chat tables are communication's part of the deletion since M20
    const accountDeletion = new AccountDeletionRegistry();
    new CommunicationAccountDeletion(
      { client: () => prisma } as unknown as PrismaUnitOfWork,
      accountDeletion,
    ).onModuleInit();
    service = new UsersService(
      new PrismaUserRepository(prisma as unknown as PrismaService),
      { run: (work: () => Promise<unknown>) => work() } as never,
      accountDeletion,
      { disconnectUser: jest.fn(), disconnectSession: jest.fn() } as never,
    );
  });

  afterEach(() => jest.restoreAllMocks());

  // THESIS: T50 (flipped in M9) – bcrypt cost factor 12
  it("creates a user with a bcrypt hash of cost 12 and without the plain password", async () => {
    prisma.users.create.mockResolvedValue({ user_id: 9 });
    await service.create({
      firstname: "Max",
      lastname: "M",
      email: "max@htl.at",
      username: "maxm",
      password: "geheim123",
    } as never);

    const data = (
      (prisma.users.create.mock.calls as unknown[][])[0][0] as {
        data: Record<string, unknown>;
      }
    ).data;
    expect(data).not.toHaveProperty("password");
    expect(String(data.password_hash)).toMatch(/^\$2[aby]\$12\$/);
    expect(data.username).toBe("maxm");
    // review M35: with the Student role, like a registration
    expect(prisma.roles.findFirst).toHaveBeenCalledWith({
      where: { name: "Student" },
    });
    expect(prisma.user_roles.create).toHaveBeenCalled();
  });

  it("finds users by e-mail and by username", async () => {
    await service.findByEmail("a@b.at");
    await service.findByUsername("abc");

    expect(prisma.users.findUnique).toHaveBeenNthCalledWith(1, {
      where: { email: "a@b.at" },
      omit: { password_hash: false, google_id: false },
    });
    expect(prisma.users.findUnique).toHaveBeenNthCalledWith(2, {
      where: { username: "abc" },
      omit: { password_hash: false, google_id: false },
    });
  });

  it("lists users for the chat sorted by last and first name", async () => {
    await service.findAllForChat();
    expect(prisma.users.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ lastname: "asc" }, { firstname: "asc" }],
      }),
    );
  });

  it("lists users with roles and permissions, without password hashes", async () => {
    await service.findAll();

    const select = (
      (prisma.users.findMany.mock.calls as unknown[][])[0][0] as {
        select: Record<string, unknown>;
      }
    ).select;
    expect(select).not.toHaveProperty("password_hash");
    expect(select).toHaveProperty("user_roles");
    expect(select).toHaveProperty("user_permissions");
  });

  it("throws 404 for an unknown user in findOne", async () => {
    prisma.users.findUnique.mockResolvedValue(null);
    await expect(service.findOne(9)).rejects.toThrow(
      "Member with ID 9 not found",
    );
  });

  // #153 FG3 (G6, decision P4): the role names as a list, no nested rows
  it("names the user's roles in findOne", async () => {
    prisma.users.findUnique.mockResolvedValue({
      user_id: 2,
      firstname: "Anna",
      lastname: "Lehrerin",
      username: "alehrerin",
      email: "anna@htl.at",
      user_avatars: null,
      user_roles: [
        { roles: { name: "Teacher" } },
        { roles: { name: "Admin" } },
      ],
    });

    const user = await service.findOne(2);

    expect(user).toMatchObject({ user_id: 2, roles: ["Teacher", "Admin"] });
    expect(user).not.toHaveProperty("user_roles");
  });

  it("updates the user with the DTO as is", async () => {
    await service.update(3, { firstname: "Neu" } as never, 99);
    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { user_id: 3 },
      data: { firstname: "Neu" },
      omit: { password_hash: false, google_id: false },
    });
  });

  // #147 FE16 (decision K13): the own names and e-mail, never for the ghost user
  it("updates the own profile, and refuses the ghost user", async () => {
    prisma.users.update.mockResolvedValue({
      user_id: 3,
      firstname: "Neu",
      password_hash: "x",
    });
    await expect(service.updateOwn(3, { firstname: "Neu" })).resolves.toEqual({
      user_id: 3,
      firstname: "Neu",
    });
    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { user_id: 3 },
      data: { firstname: "Neu" },
      omit: { password_hash: false, google_id: false },
    });
    await expect(
      service.updateOwn(GHOST_USER_ID, { firstname: "X" }),
    ).rejects.toThrow();
  });

  // THESIS: T10 (flipped in M14) – account deletion anonymizes: shared content
  // moves to the ghost user 0, then the personal record is deleted, in one transaction
  // the task tables are task-management's part since M15 (task-account-deletion.spec.ts)
  it("reassigns the chat messages to the ghost user, then deletes the user row", async () => {
    prisma.users.findUnique.mockResolvedValue({ user_id: 3 });
    prisma.users.delete.mockResolvedValue({ user_id: 3, password_hash: "h" });

    await service.remove(3, 1);

    expect(prisma.chat_messages.updateMany).toHaveBeenCalledWith({
      where: { user_id: 3 },
      data: { user_id: 0 },
    });
    expect(prisma.users.delete).toHaveBeenCalledWith({
      where: { user_id: 3 },
      omit: { password_hash: false, google_id: false },
    });
  });

  describe("permissions and roles", () => {
    it("returns only direct permissions that are valid today", async () => {
      prisma.user_permissions.findMany.mockResolvedValue([
        {
          valid_from: null,
          valid_to: null,
          permissions: { name: "a", description: "A", flags: 4 },
        },
        {
          valid_from: new Date(Date.now() + DAY),
          valid_to: null,
          permissions: { name: "b", description: "B", flags: 4 },
        },
        {
          valid_from: null,
          valid_to: new Date(Date.now() - DAY),
          permissions: { name: "c", description: "C", flags: 4 },
        },
      ]);

      const result = await service.getUserPermissions(1);

      expect(result).toEqual([
        {
          name: "a",
          description: "A",
          flags: 4,
          valid_from: null,
          valid_to: null,
          status: "VALID",
        },
      ]);
    });

    it("combines direct permissions, roles and de-duplicated role permissions", async () => {
      prisma.user_roles.findMany.mockResolvedValue([
        {
          role_id: 2,
          roles: {
            name: "Teacher",
            roles_permissions: [
              { permissions: { name: "x", description: "X", flags: 4 } },
              { permissions: { name: "y", description: "Y", flags: 6 } },
            ],
          },
        },
        {
          role_id: 3,
          roles: {
            name: "Admin",
            roles_permissions: [
              { permissions: { name: "x", description: "X2", flags: 7 } },
            ],
          },
        },
      ]);

      const result = await service.getUserPermissionsAndRoles(1);

      expect(result.userId).toBe(1);
      expect(result.roles.map((role) => role.name)).toEqual([
        "Teacher",
        "Admin",
      ]);
      expect(result.rolePermissions).toEqual([
        { name: "x", description: "X", flags: 4 },
        { name: "y", description: "Y", flags: 6 },
      ]);
    });

    it("adds a permission with optional limits after checking user, permission and duplicates", async () => {
      prisma.users.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.addPermissionToUser(1, 2, null, null, 99),
      ).rejects.toThrow("User 1 nicht gefunden");

      prisma.users.findUnique.mockResolvedValue({ user_id: 1 });
      prisma.permissions.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.addPermissionToUser(1, 2, null, null, 99),
      ).rejects.toThrow("Permission 2 nicht gefunden");

      prisma.permissions.findUnique.mockResolvedValue({ permission_id: 2 });
      prisma.user_permissions.findUnique.mockResolvedValueOnce({ user_id: 1 });
      await expect(
        service.addPermissionToUser(1, 2, null, null, 99),
      ).rejects.toThrow(BadRequestException);

      prisma.user_permissions.findUnique.mockResolvedValue(null);
      const validTo = new Date(Date.now() + DAY);
      await service.addPermissionToUser(1, 2, null, validTo, 99);
      expect(prisma.user_permissions.create).toHaveBeenCalledWith({
        data: {
          user_id: 1,
          permission_id: 2,
          valid_from: null,
          valid_to: validTo,
        },
        include: { permissions: true },
      });
    });

    it("removes a direct permission, or throws 404 when the user doesn't have it", async () => {
      prisma.user_permissions.findUnique.mockResolvedValueOnce(null);
      await expect(service.removePermissionFromUser(1, 2, 99)).rejects.toThrow(
        NotFoundException,
      );

      prisma.user_permissions.findUnique.mockResolvedValue({ user_id: 1 });
      await service.removePermissionFromUser(1, 2, 99);
      expect(prisma.user_permissions.delete).toHaveBeenCalledWith({
        where: { user_id_permission_id: { user_id: 1, permission_id: 2 } },
      });
    });

    // decision I3 (M35): the role only, its permissions count through it
    it("assigns a role without copying its permissions", async () => {
      prisma.users.findUnique.mockResolvedValue({ user_id: 1 });
      prisma.roles.findUnique.mockResolvedValue({
        role_id: 2,
        name: "Teacher",
      });
      prisma.user_roles.findUnique.mockResolvedValue(null);
      prisma.user_roles.create.mockResolvedValue({ user_id: 1, role_id: 2 });

      await expect(service.addRoleToUser(1, 2, 99)).resolves.toEqual({
        user_id: 1,
        role_id: 2,
      });
      expect(prisma.user_permissions.create).not.toHaveBeenCalled();
    });

    it("rejects assigning a role to an unknown user, an unknown role or twice", async () => {
      prisma.users.findUnique.mockResolvedValueOnce(null);
      await expect(service.addRoleToUser(1, 2, 99)).rejects.toThrow(
        "User 1 nicht gefunden",
      );

      prisma.users.findUnique.mockResolvedValue({ user_id: 1 });
      prisma.roles.findUnique.mockResolvedValueOnce(null);
      await expect(service.addRoleToUser(1, 2, 99)).rejects.toThrow(
        "Role 2 nicht gefunden",
      );

      prisma.roles.findUnique.mockResolvedValue({
        role_id: 2,
        name: "Teacher",
      });
      prisma.user_roles.findUnique.mockResolvedValue({
        user_id: 1,
        role_id: 2,
      });
      await expect(service.addRoleToUser(1, 2, 99)).rejects.toThrow(
        "User hat diese Rolle bereits",
      );
    });

    it("refuses to remove the last Superuser or Admin", async () => {
      prisma.roles.findUnique.mockResolvedValue({
        role_id: 1,
        name: "Superuser",
      });
      prisma.user_roles.findUnique.mockResolvedValue({
        user_id: 1,
        role_id: 1,
      });
      prisma.user_roles.count.mockResolvedValue(1);
      // the acting user is a Superuser (review M35)
      prisma.users.findUnique.mockResolvedValue({
        user_id: 99,
        user_roles: [{ roles: { name: "Superuser" } }],
      });

      await expect(service.removeRoleFromUser(1, 1, 99)).rejects.toThrow(
        "Kann nicht durchgeführt werden: Es muss mindestens 1 Superuser existieren",
      );
      expect(prisma.user_roles.delete).not.toHaveBeenCalled();
    });

    it("removes a critical role when another holder exists, and other roles without counting", async () => {
      prisma.user_roles.findUnique.mockResolvedValue({ user_id: 1 });
      prisma.roles.findUnique.mockResolvedValueOnce({
        role_id: 1,
        name: "Admin",
      });
      prisma.user_roles.count.mockResolvedValue(2);
      await service.removeRoleFromUser(1, 1, 99);

      prisma.roles.findUnique.mockResolvedValueOnce({
        role_id: 4,
        name: "Student",
      });
      await service.removeRoleFromUser(1, 4, 99);

      expect(prisma.user_roles.count).toHaveBeenCalledTimes(1);
      expect(prisma.user_roles.delete).toHaveBeenCalledTimes(2);
    });

    it("throws 404 when removing an unknown role or a role the user doesn't have", async () => {
      prisma.roles.findUnique.mockResolvedValueOnce(null);
      await expect(service.removeRoleFromUser(1, 9, 99)).rejects.toThrow(
        "Role 9 nicht gefunden",
      );

      prisma.roles.findUnique.mockResolvedValue({
        role_id: 4,
        name: "Student",
      });
      prisma.user_roles.findUnique.mockResolvedValue(null);
      await expect(service.removeRoleFromUser(1, 4, 99)).rejects.toThrow(
        "User hat diese Rolle nicht",
      );
    });
  });
});
