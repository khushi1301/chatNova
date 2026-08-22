export function formatMessageTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// "Today" / "Yesterday" / "Monday" / "12 Mar" — used for date-divider chips
// between groups of messages in the chat pane.
export function formatDateDivider(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  if (isSameDay(date, today)) return 'Today';
  if (isSameDay(date, yesterday)) return 'Yesterday';

  const diffDays = Math.floor((today - date) / 86400000);
  if (diffDays < 7) return date.toLocaleDateString([], { weekday: 'long' });
  return date.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
}

// "5:32 PM" for last-seen — used alongside formatRelativeTime in ChatHeader.
export function formatLastSeen(timestamp) {
  if (!timestamp) return null;
  const diffMs = Date.now() - timestamp;
  if (diffMs < 60000) return 'last seen just now';
  return `last seen ${formatRelativeTime(timestamp)} ago`;
}

export function formatRelativeTime(timestamp) {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(timestamp).toLocaleDateString([], { day: 'numeric', month: 'short' });
}
