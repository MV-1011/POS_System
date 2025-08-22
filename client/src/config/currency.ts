// Currency configuration for the POS system
export const CURRENCY = {
  symbol: '£',
  code: 'GBP',
  name: 'British Pound',
  locale: 'en-GB',
  position: 'before', // 'before' or 'after' the amount
  decimals: 2,
  thousandsSeparator: ',',
  decimalSeparator: '.'
};

// Format currency value
export const formatCurrency = (amount: number): string => {
  if (isNaN(amount)) {
    amount = 0;
  }
  
  const formatted = amount.toFixed(CURRENCY.decimals);
  
  // Add thousands separator
  const parts = formatted.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, CURRENCY.thousandsSeparator);
  const withSeparators = parts.join(CURRENCY.decimalSeparator);
  
  // Add currency symbol
  if (CURRENCY.position === 'before') {
    return `${CURRENCY.symbol}${withSeparators}`;
  } else {
    return `${withSeparators}${CURRENCY.symbol}`;
  }
};

// Parse currency string to number
export const parseCurrency = (value: string): number => {
  // Remove currency symbol and spaces
  const cleaned = value.replace(CURRENCY.symbol, '').replace(/\s/g, '');
  // Remove thousands separator
  const normalized = cleaned.replace(new RegExp(CURRENCY.thousandsSeparator, 'g'), '');
  // Replace decimal separator with dot if needed
  const standardized = normalized.replace(CURRENCY.decimalSeparator, '.');
  return parseFloat(standardized) || 0;
};

// Export for backward compatibility
export const CURRENCY_SYMBOL = CURRENCY.symbol;