import {
  buildDigest,
  digestFrequency,
  digestGroup,
  digestWindowStart,
  isDigestDue,
  type DigestNotification,
} from "./digest";

// #161 (F13, P3–P5): the digest's rules
describe("digest", () => {
  // 2026-12-14 is a Monday
  const mondayMorning = new Date("2026-12-14T06:00:00Z"); // 07:00 in Vienna
  const tuesdayMorning = new Date("2026-12-15T06:00:00Z");

  describe("digestFrequency", () => {
    it("keeps daily and weekly and treats anything else as weekly", () => {
      expect(digestFrequency("daily")).toBe("daily");
      expect(digestFrequency("weekly")).toBe("weekly");
      expect(digestFrequency("monthly")).toBe("weekly");
      expect(digestFrequency(null)).toBe("weekly");
    });
  });

  describe("isDigestDue", () => {
    it("is due every day for daily", () => {
      expect(isDigestDue("daily", mondayMorning)).toBe(true);
      expect(isDigestDue("daily", tuesdayMorning)).toBe(true);
    });

    it("is due on Mondays only for weekly", () => {
      expect(isDigestDue("weekly", mondayMorning)).toBe(true);
      expect(isDigestDue("weekly", tuesdayMorning)).toBe(false);
    });

    it("counts the weekday in Vienna, not in UTC", () => {
      // Sunday 23:30 UTC is Monday 00:30 in Vienna
      expect(isDigestDue("weekly", new Date("2026-12-13T23:30:00Z"))).toBe(
        true,
      );
    });
  });

  describe("digestWindowStart", () => {
    it("starts at the last digest", () => {
      const last = new Date("2026-12-10T06:00:00Z");
      expect(digestWindowStart("daily", last, mondayMorning)).toBe(last);
      expect(digestWindowStart("weekly", last, mondayMorning)).toBe(last);
    });

    it("goes one day or one week back without one", () => {
      expect(digestWindowStart("daily", null, mondayMorning)).toEqual(
        new Date("2026-12-13T06:00:00Z"),
      );
      expect(digestWindowStart("weekly", null, mondayMorning)).toEqual(
        new Date("2026-12-07T06:00:00Z"),
      );
    });
  });

  describe("digestGroup", () => {
    it("groups like the bell", () => {
      expect(digestGroup("task_deadline")).toBe("deadlines");
      expect(digestGroup("task_overdue")).toBe("deadlines");
      expect(digestGroup("task_comment")).toBe("tasks");
      expect(digestGroup("task_assigned")).toBe("tasks");
      expect(digestGroup("document_graded")).toBe("documents");
      expect(digestGroup("RESUBMIT_ALLOWED")).toBe("other");
      expect(digestGroup("chat_message")).toBe("chat");
      expect(digestGroup(null)).toBe("other");
    });
  });

  describe("buildDigest", () => {
    let minute = 0;
    const at = () => new Date(Date.UTC(2026, 11, 14, 5, minute++));
    const note = (
      type: string,
      text: string,
      chat_room_id: number | null = null,
    ): DigestNotification => ({ type, text, created_at: at(), chat_room_id });

    beforeEach(() => {
      minute = 0;
    });

    it("is empty without notifications", () => {
      expect(buildDigest([])).toEqual({ sections: [], total: 0 });
    });

    it("groups in the mail's order, newest line first", () => {
      const digest = buildDigest([
        note("task_comment", "Kommentar 1"),
        note("document_graded", "Benotet"),
        note("task_deadline", "Fällig"),
        note("task_comment", "Kommentar 2"),
      ]);

      expect(digest.total).toBe(4);
      expect(digest.sections.map((s) => s.group)).toEqual([
        "deadlines",
        "tasks",
        "documents",
      ]);
      expect(digest.sections[1].lines.map((l) => l.text)).toEqual([
        "Kommentar 2",
        "Kommentar 1",
      ]);
    });

    it("shows a chat room once, with its number and newest message", () => {
      const digest = buildDigest([
        note("chat_message", "💬 Anna: Hallo", 7),
        note("chat_message", "💬 Felix: Servus", 8),
        note("chat_message", "💬 Anna: Bist du da?", 7),
      ]);

      expect(digest.sections).toEqual([
        {
          group: "chat",
          lines: [
            { text: "💬 Anna: Bist du da?", count: 2 },
            { text: "💬 Felix: Servus", count: 1 },
          ],
          more: 0,
        },
      ]);
      expect(digest.total).toBe(3);
    });

    it("keeps ten lines per group and counts the rest", () => {
      const many = Array.from({ length: 13 }, (_, i) =>
        note("task_assigned", `Aufgabe ${i}`),
      );

      const [tasks] = buildDigest(many).sections;

      expect(tasks.lines).toHaveLength(10);
      expect(tasks.lines[0].text).toBe("Aufgabe 12");
      expect(tasks.more).toBe(3);
    });
  });
});
