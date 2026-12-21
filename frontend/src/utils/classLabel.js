export function classNameOnly(value, section) {
  const name = String(value ?? '').trim().replace(/^(?:class(?:\s+|$))+/i, '').trim();
  const parts = name.match(/^(.+?)\s*[-–]\s*([^-–]+)$/);
  return parts && parts[2].toLowerCase() === String(section ?? '').trim().toLowerCase()
    ? parts[1].trim()
    : name;
}

export function formatClass(value, section) {
  const name = classNameOnly(value, section);
  const suffix = String(section ?? '').trim();
  if (!name || name === 'N/A') return 'Unassigned';
  return 'Class ' + name + (suffix ? ' - ' + suffix : '');
}

export function sessionLabel(year, current) {
  const match = String(year).trim().match(/^(\d{4})-(\d{4})$/);
  if (!match || Number(match[2]) !== Number(match[1]) + 1) return 'Check year';
  const difference = Number(match[1]) - Number(current.slice(0, 4));
  if (difference === 0) return 'Current session';
  return difference < 0 ? 'Past session' : 'Upcoming session';
}
