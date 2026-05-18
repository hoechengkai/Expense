export function formatDateSG(date: Date) {
  return new Date(date).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatDateExpenseGraph(dateInput: string | Date) {
  const d = new Date(dateInput);

  return `${d.getDate()} ${d.toLocaleString("en-SG", {
    month: "short",
  })}`;
}