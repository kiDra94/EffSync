import { PERMISSIONS } from "./permission-catalog";
import { RoleName, getPermissionsForRole } from "./role-permissions";

// #173 DK1 (DOCKER_GOALS.md D4): the seed and the production bootstrap write
// the same permissions, and every role's defaults name one of them
describe("PERMISSIONS", () => {
  it("names each permission once", () => {
    const names = PERMISSIONS.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(Object.values(RoleName))(
    "holds every default permission of %s",
    (role) => {
      const names = PERMISSIONS.map((p) => p.name);
      expect(names).toEqual(
        expect.arrayContaining(getPermissionsForRole(role)),
      );
    },
  );

  it("keeps the flags between 0 and 7 (READ 4, WRITE 2, EXECUTE 1)", () => {
    for (const p of PERMISSIONS) expect(p.flags).toBeGreaterThanOrEqual(0);
    for (const p of PERMISSIONS) expect(p.flags).toBeLessThanOrEqual(7);
  });
});
