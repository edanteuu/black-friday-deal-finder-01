// Money, dates and verdict helpers. One job: formatting, no rendering.

// Verdicts: new-low = lowest price ever seen for this product;
// strong = matches a previous low, or a deep cut on a product that rarely drops;
// fair = a real cut, but routine — not a record.
export const VERDICTS = {
  'new-low': { label: 'NEW LOW', note: 'Lowest price ever seen' },
  strong: { label: 'STRONG DEAL', note: 'Matches the lowest price seen before' },
  fair: { label: 'FAIR DEAL', note: 'A real cut, but a routine one' },
};

export const usd = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "27 Nov 2026, 13:30 WIB" — checked times are stored as UTC ISO strings.
export const checkedText = (iso) => {
  const d = new Date(iso);
  const day = d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
  const time = d.toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
  return `${day}, ${time} WIB`;
};

export const checkedUtc = (iso) => {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';
};

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
