export function pageNumbers(page, lastPage) {
  const total = Math.max(1, Math.floor(lastPage || 1));
  const start = Math.max(1, Math.min(Math.floor(page || 1) - 2, total - 4));
  return Array.from({ length: Math.min(5, total) }, (_, index) => start + index);
}
