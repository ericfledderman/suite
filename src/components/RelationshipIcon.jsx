const paths = {
  attachments: <><path d="m8 12.5 5.9-5.9a3 3 0 0 1 4.2 4.2l-7.6 7.6a5 5 0 0 1-7.1-7.1l7.2-7.2"/><path d="m6.5 14 7.2-7.2"/></>,
  blockers: <><path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"/><path d="m8.5 8.5 7 7m0-7-7 7"/></>,
  notes: <><path d="M5 3.5h14v17l-3.5-2.2-3.5 2.2-3.5-2.2L5 20.5v-17Z"/><path d="M8 8h8m-8 4h8"/></>,
  sheets: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></>,
  slots: <><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M4 9h16m-12 4h2m3 0h2m-7 4h2"/></>,
  subtasks: <><path d="m4 7 1.5 1.5L8 6m3 1h9M4 15l1.5 1.5L8 14m3 1h9"/></>,
  tags: <><path d="M3.5 12V5.5h6.8l10.2 10.2-4.8 4.8L5.5 10.3"/><circle cx="7.5" cy="8" r=".8"/></>,
  tasks: <><path d="m4 7 1.5 1.5L8 6m3 1h9M4 15l1.5 1.5L8 14m3 1h9"/></>,
  milestones: <><path d="M5 21V4m1 1h12l-2.5 4L18 13H6"/></>,
  projects: <><path d="M3.5 7.5h7l2 2h8v9h-17v-11Z"/><path d="M3.5 7.5v-3h7l2 3"/></>,
}

function RelationshipIcon({ name }) {
  const key = name.toLowerCase()
  const shape = paths[key] ?? paths.notes
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>
}

export default RelationshipIcon
