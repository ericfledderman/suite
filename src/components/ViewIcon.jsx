function ViewIcon({ type, size = 18 }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    list: <><path d="M3 5h14M3 10h14M3 15h14" /><path d="M1 5h.1M1 10h.1M1 15h.1" /></>,
    board: <><rect x="2.5" y="3" width="4" height="14" rx="1" /><rect x="8" y="3" width="4" height="10" rx="1" /><rect x="13.5" y="3" width="4" height="12" rx="1" /></>,
    timeline: <><path d="M3 5h8M7 9h9M2 13h10M10 17h6" /><path d="M13 3v4M4 11v4M17 7v4" /></>,
    calendar: <><rect x="2.5" y="4" width="15" height="13" rx="1.5" /><path d="M6 2.5v3M14 2.5v3M3 8h14M7 11h.1M11 11h.1M15 11h.1M7 14h.1M11 14h.1" /></>,
    map: <><path d="M9.8 17s5.2-5.1 5.2-9a5.2 5.2 0 0 0-10.4 0c0 3.9 5.2 9 5.2 9Z" /><circle cx="9.8" cy="8" r="1.7" /></>,
    charts: <><path d="M3 16.5h14M4 14V9M8 14V5M12 14v-3M16 14V7" /></>,
    pivot: <><rect x="2.5" y="3" width="15" height="14" rx="1" /><path d="M7.5 3v14M12.5 3v14M2.5 8h15M2.5 12.5h15" /></>,
    cohort: <><path d="M10 2.5a7.5 7.5 0 1 0 7.5 7.5H10Z" /><path d="M12 2.7v5.8h5.7A7.5 7.5 0 0 0 12 2.7Z" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" {...common}>{icons[type] ?? icons.list}</svg>
}

export default ViewIcon
