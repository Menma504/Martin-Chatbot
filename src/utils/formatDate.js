export function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function groupConversations(conversations) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).getTime();
  const groups = [
    { title: "Today", conversations: [] },
    { title: "Yesterday", conversations: [] },
    { title: "Previous 7 days", conversations: [] },
  ];

  conversations.forEach((conversation) => {
    const time = new Date(conversation.updatedAt).getTime();
    const group = time >= startOfToday ? groups[0] : time >= startOfYesterday ? groups[1] : time >= startOfWeek ? groups[2] : null;
    if (group) group.conversations.push(conversation);
  });

  return groups.filter((group) => group.conversations.length > 0);
}
