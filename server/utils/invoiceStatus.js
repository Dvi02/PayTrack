import { roundMoney, toPaise, fromPaise } from './money.js';

// Calendar-day boundaries for Asia/Kolkata, independent of the server timezone.
export const getISTDateRange = (now = new Date()) => {
  const istDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);

  const [year, month, day] = istDate.split('-').map(Number);

  const todayStart = new Date(
    Date.UTC(year, month - 1, day) - (5.5 * 60 * 60 * 1000)
  );

  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

  const dayAfterTomorrow = new Date(tomorrowStart);
  dayAfterTomorrow.setUTCDate(dayAfterTomorrow.getUTCDate() + 1);

  return {
    todayStart,
    tomorrowStart,
    dayAfterTomorrow
  };
};

// An invoice is overdue only after the due calendar day has ended in India.
export const isOverdueInIST = (dueDate, now = new Date()) => {
  if (!dueDate || Number.isNaN(Date.parse(dueDate))) {
    return false;
  }

  const { todayStart } = getISTDateRange(now);
  return new Date(dueDate) < todayStart;
};

export const resolveInvoiceStatus = ({
  balanceDue,
  amountPaid,
  dueDate,
  currentStatus
}, now = new Date()) => {
  if (currentStatus === 'Cancelled') {
    return 'Cancelled';
  }

  const balance = roundMoney(balanceDue);
  const paid = roundMoney(amountPaid);

  if (!Number.isFinite(balance) || balance <= 0) {
    return 'Paid';
  }

  if (isOverdueInIST(dueDate, now)) {
    return 'Overdue';
  }

  if (Number.isFinite(paid) && paid > 0) {
    return 'Partially Paid';
  }

  return 'Unpaid';
};

export const remainingBalance = (totalAmount, amountPaid) =>
  fromPaise(toPaise(totalAmount) - toPaise(amountPaid));
