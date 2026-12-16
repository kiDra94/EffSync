import { PrismaService } from "../../../../shared/infrastructure/prisma/prisma.service";
import { PrismaUserRepository } from "./prisma-user.repository";

// #153 FG3 (G6): another person's profile reads the role names, by role id
// like the login (review M37)
describe("PrismaUserRepository.findSummary", () => {
  const prisma = { users: { findUnique: jest.fn() } };
  const repository = new PrismaUserRepository(
    prisma as unknown as PrismaService,
  );

  it("selects the role names with the summary", async () => {
    prisma.users.findUnique.mockResolvedValue(null);

    await repository.findSummary(4);

    expect(prisma.users.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 4 },
        select: expect.objectContaining({
          user_roles: {
            select: { roles: { select: { name: true } } },
            orderBy: { role_id: "asc" },
          },
        }) as unknown,
      }),
    );
  });
});
