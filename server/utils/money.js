// Store rupee math in paise so 0.1 + 0.2 does not become 0.30000000000000004.

export const toPaise = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return NaN;
  }

  return Math.round(amount * 100);
};

export const fromPaise = (paise) => paise / 100;

export const roundMoney = (value) => {
  const paise = toPaise(value);

  if (!Number.isFinite(paise)) {
    return NaN;
  }

  return fromPaise(paise);
};

export const calculateLineAmount = (quantity, price) => {
  const qty = Number(quantity);
  const pricePaise = toPaise(price);

  if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(pricePaise) || pricePaise < 0) {
    return NaN;
  }

  return fromPaise(Math.round(qty * pricePaise));
};

export const buildInvoiceAmounts = (items, tax = 0) => {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Invoice must contain at least one item' };
  }

  const calculatedItems = [];
  let subtotalPaise = 0;

  for (const item of items) {
    const quantity = Number(item.quantity);
    const price = Number(item.price);
    const amount = calculateLineAmount(quantity, price);

    if (!item.description?.trim() || !Number.isFinite(amount)) {
      return { error: 'Please provide valid invoice item details' };
    }

    subtotalPaise += toPaise(amount);

    calculatedItems.push({
      description: item.description.trim(),
      quantity,
      price: roundMoney(price),
      amount
    });
  }

  const taxPaise = toPaise(tax ?? 0);

  if (!Number.isFinite(taxPaise) || taxPaise < 0) {
    return { error: 'Tax must be a valid non-negative amount' };
  }

  return {
    items: calculatedItems,
    subtotal: fromPaise(subtotalPaise),
    tax: fromPaise(taxPaise),
    totalAmount: fromPaise(subtotalPaise + taxPaise)
  };
};
