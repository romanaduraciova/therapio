const priceFormatter = new Intl.NumberFormat('cs-CZ');

export const formatPrice = (amount: number) => priceFormatter.format(amount);

export const formatCzk = (amount: number) => `${formatPrice(amount)}\u00a0Kč`;
