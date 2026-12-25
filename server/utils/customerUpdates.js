const ALLOWED_CUSTOMER_FIELDS = [
  'name',
  'email',
  'phone',
  'businessName',
  'address',
  'gstin',
  'notes'
];

// Copy only customer profile fields. Owner id and other internal fields are ignored.
export const pickCustomerUpdates = (body = {}) => {
  const updates = {};

  for (const field of ALLOWED_CUSTOMER_FIELDS) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  return updates;
};
