export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Mar to Oct" from month numbers, across the new year when it has to. */
export const span = (b: number[]) => {
  if (!b.length) return "";
  if (b.length === 12) return "All year";
  const n = (m: number) => MONTHS[m - 1].slice(0, 3);
  return b.filter((m) => !b.includes(((m + 10) % 12) + 1)).map((s) => {
    let e = s;
    while (b.includes((e % 12) + 1)) e = (e % 12) + 1;
    return s === e ? n(s) : `${n(s)} to ${n(e)}`;
  }).join(", ");
};
