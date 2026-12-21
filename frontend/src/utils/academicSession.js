// Suggested April–March session. Administrators can edit it before saving.
export function academicSession(offset = 0) {
  const date = new Date();
  const start = date.getFullYear() - Number(date.getMonth() < 3) + offset;
  return [start, start + 1].join('-');
}
