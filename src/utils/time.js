const IST = 'Asia/Kolkata';

export const formatDateTime = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleString('en-IN', {
    timeZone: IST, day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
};

export const formatDate = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-IN', {
    timeZone: IST, day: 'numeric', month: 'short', year: 'numeric'
  });
};

export const formatDateLong = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-IN', {
    timeZone: IST, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
};

export const formatTimeOnly = (ts) => {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString('en-IN', {
    timeZone: IST, hour: '2-digit', minute: '2-digit', hour12: true
  });
};

export const formatChatTime = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toLocaleDateString('en-IN', { timeZone: IST }) ===
                  now.toLocaleDateString('en-IN', { timeZone: IST });
  return isToday ? formatTimeOnly(ts) : formatDateTime(ts);
};

export const formatDayHeader = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-IN', { timeZone: IST });
  const dStr = d.toLocaleDateString('en-IN', { timeZone: IST });
  if (dStr === todayStr) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dStr === yesterday.toLocaleDateString('en-IN', { timeZone: IST })) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { timeZone: IST, weekday: 'long', day: 'numeric', month: 'long' });
};
