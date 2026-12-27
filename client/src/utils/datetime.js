// Helpers for <input type="datetime-local">. That input works with LOCAL time text like "2026-12-20T18:00",
// while the server stores a universal ISO time like "2026-12-20T12:30:00.000Z".
const LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
// ISO (or already local text) -> text for the input
export function toLocalInput(value) {
  if (!value) return '';
  if (LOCAL.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
// text from the input -> ISO for the server ('' when it is not a valid date)
export function fromLocalInput(value) {
  if (!value) return '';
  const d = new Date(value); // "2026-12-20T18:00" is read as local time
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}
// default end date for a new offer: n days from now
export const inDays = (n) => toLocalInput(new Date(Date.now() + n * 864e5).toISOString());
