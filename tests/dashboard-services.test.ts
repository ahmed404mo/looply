import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requireSession = vi.fn();
const childFindMany = vi.fn();
const childCount = vi.fn();
const childGroupBy = vi.fn();
const userCount = vi.fn();
const userFindMany = vi.fn();
const playSessionFindMany = vi.fn();
const islandProgressCount = vi.fn();

vi.mock("@/server/auth/guards", () => ({
  requireSession: (...args: unknown[]) => requireSession(...args),
}));

vi.mock("@/lib/prisma", () => ({
  default: {
    child: {
      findMany: (...args: unknown[]) => childFindMany(...args),
      count: () => childCount(),
      groupBy: (...args: unknown[]) => childGroupBy(...args),
    },
    user: {
      count: (...args: unknown[]) => userCount(...args),
      findMany: (...args: unknown[]) => userFindMany(...args),
    },
    playSession: {
      findMany: (...args: unknown[]) => playSessionFindMany(...args),
    },
    islandProgress: {
      count: (...args: unknown[]) => islandProgressCount(...args),
    },
  },
}));

import { getAdminOverview } from "@/features/admin/server/admin.service";
import { getDashboardData } from "@/features/children/server/dashboard.service";

const parentSession = {
  user: { id: "parent-1", role: "PARENT", name: "Parent" },
  expires: "2099-01-01",
};
const adminSession = {
  user: { id: "admin-1", role: "ADMIN", name: "Admin" },
  expires: "2099-01-01",
};

const parentChildren = () => {
  const now = new Date();
  // Noon UTC keeps the session on today's UTC day whatever time the test runs.
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12),
  );
  const ended = new Date(today.getTime() - 60 * 60 * 1000);
  const started = new Date(today.getTime() - 90 * 60 * 1000);
  return [
    {
      id: "c1",
      name: "Sam",
      path: "NORMAL",
      tokens: 12,
      energy: 2,
      createdAt: new Date("2026-01-01"),
      islandProgress: [
        {
          islandName: "ADHD",
          isVideoWatched: true,
          isStoryCompleted: true,
          isGameUnlocked: false,
        },
      ],
      playSessions: [{ startTime: started, endTime: ended }],
      chapterProgress: [{ completed: true }],
    },
    {
      id: "c2",
      name: "Mia",
      path: "SPECIAL_NEEDS",
      tokens: 8,
      energy: 1,
      createdAt: new Date("2026-02-01"),
      islandProgress: [],
      playSessions: [],
      chapterProgress: [],
    },
  ];
};

const signupDates = () => [
  { createdAt: new Date("2026-11-20") },
  { createdAt: new Date("2026-11-19") },
  { createdAt: new Date("2026-11-10") },
];

beforeEach(() => {
  requireSession.mockReset();
  childFindMany.mockReset();
  childCount.mockReset();
  childGroupBy.mockReset();
  userCount.mockReset();
  userFindMany.mockReset();
  playSessionFindMany.mockReset();
  islandProgressCount.mockReset();
});

describe("getDashboardData — بيانات ولي الأمر", () => {
  it("يفلتر الأطفال بـ parentId ويحسب الإجماليات من البيانات الحقيقية", async () => {
    requireSession.mockResolvedValue(parentSession);
    childFindMany.mockResolvedValue(parentChildren());

    const data = await getDashboardData("en");

    expect(childFindMany.mock.calls[0][0].where).toEqual({
      parentId: "parent-1",
    });
    expect(data.totals).toEqual({
      children: 2,
      stars: 20,
      energy: 3,
      lessons: 1,
      // The fixture's sitting spans 30 minutes, but one sitting counts
      // at most the daily limit (20) — see minutesPlayed in the service.
      minutes: 20,
      minutesToday: 20,
      streak: 1,
      storiesRead: 1,
    });
    expect(data.children[0].week).toHaveLength(7);
    expect(data.children[0].skills[0].percent).toBe(67);
    expect(data.isAdmin).toBe(false);
  });
});

describe("getDashboardData — الجلسات المفتوحة", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("تحسب الجلسة اللي لسه مفتوحة لحد دلوقتي بدل ما تطلع صفر", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T12:00:00Z"));
    requireSession.mockResolvedValue(parentSession);
    childFindMany.mockResolvedValue([
      {
        id: "c1",
        name: "Sam",
        path: "NORMAL",
        tokens: 0,
        energy: 3,
        createdAt: new Date("2026-01-01"),
        islandProgress: [],
        playSessions: [
          // Played 12 minutes ago and never came back: still open.
          { startTime: new Date("2026-11-20T11:48:00Z"), endTime: null },
          // A forgotten window from 3 days ago: one sitting, capped at 20.
          { startTime: new Date("2026-11-17T12:00:00Z"), endTime: null },
        ],
        chapterProgress: [],
      },
    ]);

    const data = await getDashboardData("en");

    expect(data.totals.minutes).toBe(32);
    expect(data.totals.minutesToday).toBe(12);
    expect(data.totals.streak).toBe(1);
    const weekSum = data.children[0].week.reduce(
      (sum, day) => sum + day.minutes,
      0,
    );
    expect(weekSum).toBe(32);
  });
});

describe("getAdminOverview — بوابة الإدارة", () => {
  beforeEach(() => {
    requireSession.mockResolvedValue(adminSession);
    childCount.mockResolvedValue(9);
    childGroupBy.mockResolvedValue([
      { path: "NORMAL", _count: { _all: 7 } },
      { path: "SPECIAL_NEEDS", _count: { _all: 2 } },
    ]);
    playSessionFindMany.mockResolvedValue([
      {
        startTime: new Date("2026-11-20T10:00:00Z"),
        endTime: new Date("2026-11-20T10:30:00Z"),
      },
    ]);
    islandProgressCount.mockResolvedValue(7);
    userCount.mockImplementation((args?: { where?: Record<string, unknown> }) => {
      if (!args?.where) return 5;
      if (args.where.disabledAt) return 1;
      if (args.where.role === "PARENT" && args.where.children) return 2;
      if (args.where.role === "PARENT") return 4;
      if (args.where.createdAt && "lt" in (args.where.createdAt as object)) return 1;
      return 3;
    });
    userFindMany.mockImplementation((args?: { select?: Record<string, unknown> }) => {
      if (args?.select && Object.keys(args.select).length === 1) {
        return signupDates();
      }
      return [];
    });
    childFindMany.mockResolvedValue([]);
  });

  it("يطلب صلاحية ADMIN صراحة قبل أي قراءة", async () => {
    await getAdminOverview("en");

    expect(requireSession).toHaveBeenCalledWith("en", ["ADMIN"]);
  });

  it("يرجّع الإحصائيات من العدّادات والبيانات الحقيقية", async () => {
    const data = await getAdminOverview("ar");

    expect(data.stats).toEqual({
      users: 5,
      families: 4,
      explorers: 9,
      playSessions: 1,
      stories: 7,
      newSignups: 3,
      previousSignups: 1,
      // Same sitting cap as the parent dashboard: 30 raw minutes count 20.
      avgMinutes: 20,
      disabled: 1,
      noKids: 2,
    });
    expect(data.paths).toEqual({ normal: 7, special: 2 });
    expect(data.weeklySignups).toHaveLength(7);
    expect(data.userName).toBe("Admin");
  });

  it("تحسب الجلسات المفتوحة في متوسط الدقائق بدل تجاهلها", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T12:00:00Z"));
    try {
      playSessionFindMany.mockResolvedValue([
        {
          startTime: new Date("2026-11-20T10:00:00Z"),
          endTime: new Date("2026-11-20T10:30:00Z"),
        },
        // Still open, 10 minutes in: counts 10, not 0.
        { startTime: new Date("2026-11-20T11:50:00Z"), endTime: null },
      ]);

      const data = await getAdminOverview("en");

      expect(data.stats.playSessions).toBe(2);
      // (20 capped + 10 open) / 2 sessions.
      expect(data.stats.avgMinutes).toBe(15);
    } finally {
      vi.useRealTimers();
    }
  });
});
