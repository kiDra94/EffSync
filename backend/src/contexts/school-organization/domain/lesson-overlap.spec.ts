import {
  clockOf,
  collisionOf,
  endsAfterStart,
  timeOf,
  type SlotTimes,
} from "./lesson-overlap";

// #156 LE1 (decision P1): when two lessons of a timetable collide
describe("lesson overlap", () => {
  const at = (clock: string) => `1970-01-01T${clock}:00.000Z`;
  const lesson = (
    slot_id: number,
    lesson_number: number | null,
    start: string | null,
    end: string | null,
    day_of_week = 1,
  ): SlotTimes => ({
    slot_id,
    day_of_week,
    lesson_number,
    start_time: start && at(start),
    end_time: end && at(end),
  });
  const first = lesson(1, 1, "08:00", "08:50");

  it("reads the time of a stored date and of an ISO string alike", () => {
    expect(timeOf(new Date(at("08:50")))).toBe(530 * 60_000);
    expect(timeOf(at("08:50"))).toBe(530 * 60_000);
    expect(timeOf(null)).toBeNull();
    // LE3 review: an offset that lands on the day before still gives 23:45
    expect(timeOf("1970-01-01T00:45:00+01:00")).toBe((23 * 60 + 45) * 60_000);
    expect(clockOf(new Date(at("09:05")))).toBe("09:05");
  });

  it("wants the end after the start, when both are set", () => {
    expect(endsAfterStart(lesson(0, 1, "08:00", "08:50"))).toBe(true);
    expect(endsAfterStart(lesson(0, 1, "08:50", "08:50"))).toBe(false);
    expect(endsAfterStart(lesson(0, 1, "09:00", "08:50"))).toBe(false);
    expect(endsAfterStart(lesson(0, 1, "09:00", null))).toBe(true);
  });

  it("finds a lesson that overlaps in time", () => {
    expect(collisionOf(lesson(0, 2, "08:30", "09:20"), [first])).toBe(first);
    expect(collisionOf(lesson(0, 2, "07:30", "09:30"), [first])).toBe(first);
  });

  it("finds a lesson with the same number, whatever its time", () => {
    expect(collisionOf(lesson(0, 1, "10:00", "10:50"), [first])).toBe(first);
    expect(collisionOf(lesson(0, 1, null, null), [first])).toBe(first);
  });

  // LE1 review: the seconds count, as the columns keep them
  it("counts the seconds", () => {
    const late = { ...first, end_time: "1970-01-01T08:50:30.000Z" };
    expect(collisionOf(lesson(0, 2, "08:50", "09:40"), [late])).toBe(late);
    expect(
      endsAfterStart({
        start_time: at("08:00"),
        end_time: "1970-01-01T08:00:40.000Z",
      }),
    ).toBe(true);
  });

  it("lets lessons touch", () => {
    expect(
      collisionOf(lesson(0, 2, "08:50", "09:40"), [first]),
    ).toBeUndefined();
    expect(
      collisionOf(lesson(0, 2, "07:10", "08:00"), [first]),
    ).toBeUndefined();
  });

  it("ignores another weekday and lessons without times", () => {
    expect(
      collisionOf(lesson(0, 1, "08:00", "08:50", 2), [first]),
    ).toBeUndefined();
    expect(collisionOf(lesson(0, 2, null, null), [first])).toBeUndefined();
  });

  it("doesn't collide with itself on an update", () => {
    expect(
      collisionOf(lesson(1, 1, "08:10", "09:00"), [first]),
    ).toBeUndefined();
  });
});
