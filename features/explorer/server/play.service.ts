import "server-only";

import type { Child, IslandProgress } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireOwnedChild } from "@/server/auth/guards";
import type { Locale } from "@/lib/i18n";
import { explorerContent, ISLAND_NAMES, type IslandName } from "../content";
import { checkChildSession, startChildSession } from "./session.service";

type PlayBlocked = { blocked: true; timeLeftMs: number };

type PlayReady = {
  blocked: false;
  timeLeftMs: number;
  child: Child;
  currentIsland: IslandName;
  islandName: string;
  islandNickname: string;
  progress: IslandProgress | undefined;
};

/**
 * All play-time decisions live here: ownership, session eligibility, progress
 * lookup and which island a stale `?island=` should fall back to. The page only
 * maps this result onto JSX (and performs the cooldown redirect).
 */
export async function getPlayView(
  locale: Locale,
  childId: string,
  requestedIsland?: string,
): Promise<PlayBlocked | PlayReady> {
  const { child } = await requireOwnedChild(childId, locale);
  const check = await checkChildSession(childId);
  if (!check.canPlay) return { blocked: true, timeLeftMs: check.timeLeftMs };
  if (check.isNewSession) await startChildSession(childId);

  const rows = await prisma.islandProgress.findMany({ where: { childId } });
  const currentIsland =
    ISLAND_NAMES.find((name) => name === requestedIsland) ??
    ISLAND_NAMES.find(
      (name) =>
        !rows.some((row) => row.islandName === name && row.isStoryCompleted),
    ) ??
    ISLAND_NAMES[0];
  const index = ISLAND_NAMES.indexOf(currentIsland);
  const copy = explorerContent[locale];

  return {
    blocked: false,
    timeLeftMs: check.timeLeftMs,
    child,
    currentIsland,
    islandName: copy.islands[index],
    islandNickname: copy.islandNames[index],
    progress: rows.find((row) => row.islandName === currentIsland),
  };
}
