const priceFormatter = new Intl.NumberFormat('en-US');

export const formatPrice = (amount: number) => priceFormatter.format(amount);

export const formatCzk = (amount: number) => `${formatPrice(amount)} CZK`;
