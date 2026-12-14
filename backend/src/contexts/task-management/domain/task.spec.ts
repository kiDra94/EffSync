import {
  changedTaskFields,
  involvedUsers,
  isCompletionWithoutFullProgress,
  normalizeTags,
} from "./task";

// T100 (M16): COMPLETED only at 100 %; T107/T44: who is involved in a task
describe("Task rules", () => {
  it.each([
    ["COMPLETED", 40, true],
    ["COMPLETED", null, true],
    ["COMPLETED", 100, false],
    ["IN_PROGRESS", 40, false],
    [null, 40, false],
  ] as const)(
    "status %s with progress %s violates the rule: %s",
    (status, progress, expected) => {
      expect(isCompletionWithoutFullProgress(status, progress)).toBe(expected);
    },
  );

  it("lists creator, assignee and members once each", () => {
    expect(involvedUsers({ created_by: 5, assigned_to: 6 }, [6, 7, 7])).toEqual(
      [5, 6, 7],
    );
    // M33: every task has a creator; without an assignee or members, only them
    expect(involvedUsers({ created_by: 5, assigned_to: null }, [5])).toEqual([
      5,
    ]);
  });
});

// T59, decision Q8e (M18): tag names are trimmed, lowercase and unique
describe("normalizeTags", () => {
  it("trims, lowercases, drops empty names and duplicates", () => {
    expect(
      normalizeTags([" Mathe ", "mathe", "", "Projekt  Woche", "   "]),
    ).toEqual(["mathe", "projekt woche"]);
  });
});

// #174 SR5: the task form sends the whole task; only real changes count
describe("changedTaskFields", () => {
  const stored = {
    title: "Aufgabe",
    description: null,
    deadline: new Date("2030-01-01T10:00:00.000Z"),
    assigned_to: 6,
    parent_task_id: null,
    status: "TODO",
    completion_rule: { type: "AND" },
  };

  it("leaves out what is sent as it is stored", () => {
    expect(
      changedTaskFields(stored, {
        title: "Aufgabe",
        deadline: "2030-01-01T10:00:00.000Z",
        assigned_to: 6,
        parent_task_id: null,
        description: undefined,
      }),
    ).toEqual([]);
  });

  it("names what differs, with null and a date taken as values", () => {
    expect(
      changedTaskFields(stored, {
        title: "Neu",
        deadline: "2031-01-01T10:00:00.000Z",
        assigned_to: 7,
        parent_task_id: 3,
        description: "",
        status: "TODO",
      }),
    ).toEqual([
      "title",
      "deadline",
      "assigned_to",
      "parent_task_id",
      "description",
    ]);
    expect(changedTaskFields(stored, { assigned_to: null })).toEqual([
      "assigned_to",
    ]);
  });

  it("counts tags and rules as changed whenever they are sent", () => {
    expect(
      changedTaskFields(stored, {
        tags: [],
        completion_rule: { type: "AND" },
      }),
    ).toEqual(["tags", "completion_rule"]);
  });

  it("ignores the creator and the lock, which have use cases of their own", () => {
    expect(
      changedTaskFields(stored, {
        created_by: 9,
        is_locked: true,
        locked_reason: "x",
        locked_until: new Date(),
      }),
    ).toEqual([]);
  });
});
