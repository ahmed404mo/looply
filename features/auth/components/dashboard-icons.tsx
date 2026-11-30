export const DASHBOARD_ICONS = {
  home: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
  users: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 010 6M18 15c2 .5 3 2 3 5",
  chart: "M5 20V12M12 20V6M19 20v-5M3 20h18",
  book: "M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  chat: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  gear: "M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M5.6 18.4l2-2M16.4 7.6l2-2",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4",
  bell: "M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  plus: "M12 5v14M5 12h14",
} as const;

export type IconName = keyof typeof DASHBOARD_ICONS;

export function dashboardIcon(name: IconName) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d={DASHBOARD_ICONS[name]} />
    </svg>
  );
}
