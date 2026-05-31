export const formatRWF = (amount) => {
  const num = parseFloat(amount) || 0;
  return `${num.toLocaleString('en-RW')} RWF`;
};

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('en-RW', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};
