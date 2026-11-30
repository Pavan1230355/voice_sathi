export function formatFriendlyDate(dateString?: string, timeString?: string): string {
  if (!dateString) return "Tuesday, 1 December 2026, 10:30 AM";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return `${dateString}, ${timeString || '10:30 AM'}`;

    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    };
    const formattedDate = d.toLocaleDateString('en-IN', options);
    return `${formattedDate}, ${timeString || '10:30 AM'}`;
  } catch (e) {
    return `${dateString}, ${timeString || '10:30 AM'}`;
  }
}
