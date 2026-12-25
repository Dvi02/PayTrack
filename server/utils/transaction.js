import mongoose from 'mongoose';

let supportsTransactions;

export const databaseSupportsTransactions = async () => {
  if (supportsTransactions !== undefined) {
    return supportsTransactions;
  }

  try {
    const hello = await mongoose.connection.db.admin().command({ hello: 1 });
    supportsTransactions = Boolean(hello.setName || hello.msg === 'isdbgrid');
  } catch (error) {
    console.error('Transaction support check failed:', error.message);
    supportsTransactions = false;
  }

  return supportsTransactions;
};

export const withSession = (query, session) => (
  session ? query.session(session) : query
);

// Use a MongoDB transaction on Atlas. Fall back to a normal write on a standalone database.
export const runWithTransaction = async (work) => {
  const supported = await databaseSupportsTransactions();

  if (!supported) {
    return work(null);
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      result = await work(session);
    });

    return result;
  } finally {
    await session.endSession();
  }
};
