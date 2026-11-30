"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { dashboardIcon, type IconName } from "./dashboard-icons";

export type DashboardNavItem = {
  id: string;
  label: string;
  href: string;
  icon: IconName;
};

function targetId(item: DashboardNavItem) {
  const hash = item.href.indexOf("#");
  return hash === -1 ? "dash-home" : item.href.slice(hash + 1);
}

/**
 * Sidebar activation follows the user, not the route: the clicked item wins
 * immediately, then scrolling through the content keeps exactly one item lit.
 * There is deliberately no hover layer here — the sidebar is plain like the
 * exported design, so a refresh never paints a marker animation on it.
 */
export default function DashboardNav({
  items,
  defaultActiveId,
  navLabel,
}: {
  items: DashboardNavItem[];
  defaultActiveId: string;
  navLabel: string;
}) {
  const [activeId, setActiveId] = useState(defaultActiveId);
  const locked = useRef(false);
  const lockTimer = useRef<number | null>(null);

  const syncFromScroll = useCallback(() => {
    if (locked.current) return;

    const main = document.querySelector<HTMLElement>(".L-main");
    const scroller =
      main && main.scrollHeight > main.clientHeight + 1 ? main : null;
    const threshold = (scroller?.getBoundingClientRect().top ?? 0) + 96;

    const positioned = items
      .map((item) => ({
        item,
        element: document.getElementById(targetId(item)),
      }))
      .filter(
        (entry): entry is { item: DashboardNavItem; element: HTMLElement } =>
          Boolean(entry.element),
      );

    if (positioned.length === 0) return;

    let current = positioned[0].item;
    for (const { item, element } of positioned) {
      if (element.getBoundingClientRect().top <= threshold) current = item;
    }

    const atBottom = scroller
      ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
      : window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4;
    if (atBottom) current = positioned[positioned.length - 1].item;

    setActiveId(current.id);
  }, [items]);

  useEffect(() => {
    // Defer to the next tick so hydration uses the server's default state;
    // the hash/scroll position only takes over once the client is settled.
    const initTimer = window.setTimeout(() => {
      const fromHash = window.location.hash.slice(1);
      const matched = items.find((item) => targetId(item) === fromHash);
      if (matched) setActiveId(matched.id);
      else syncFromScroll();
    }, 0);

    const main = document.querySelector<HTMLElement>(".L-main");
    const onHashChange = () => {
      const id = window.location.hash.slice(1);
      const item = items.find((entry) => targetId(entry) === id);
      if (item) setActiveId(item.id);
    };

    main?.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("resize", syncFromScroll);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.clearTimeout(initTimer);
      main?.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("resize", syncFromScroll);
      window.removeEventListener("hashchange", onHashChange);
      if (lockTimer.current !== null) window.clearTimeout(lockTimer.current);
    };
  }, [items, syncFromScroll]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, item: DashboardNavItem) => {
    const element = document.getElementById(targetId(item));
    if (!element) return;

    event.preventDefault();
    setActiveId(item.id);
    locked.current = true;
    if (lockTimer.current !== null) window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(() => {
      locked.current = false;
      syncFromScroll();
    }, 450);

    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });

    const url = new URL(window.location.href);
    url.hash = targetId(item);
    window.history.replaceState(null, "", url.toString());
  };

  return (
    <nav className="nav" aria-label={navLabel}>
      {items.map((item) => {
        const on = activeId === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            className={on ? "on" : undefined}
            aria-current={on ? "page" : undefined}
            onClick={(event) => handleClick(event, item)}
          >
            <span className="nav-item">
              {dashboardIcon(item.icon)}
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
