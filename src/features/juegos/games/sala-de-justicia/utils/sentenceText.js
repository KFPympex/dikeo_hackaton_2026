const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export function formatFine(value) { return `${currency.format(value)} MXN`; }

export function formatPrison(months) { return `${months} ${months === 1 ? 'mes' : 'meses'}`; }
