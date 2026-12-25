import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import api from '../../services/api';

const CreateInvoicePage = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [customer, setCustomer] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tax, setTax] = useState(0);
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState([
    { description: '', quantity: 1, price: 0 }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await api.get('/customers');
        setCustomers(response.data.customers || []);
      } catch (error) {
        setError('Unable to load customers.');
      }
    };

    fetchCustomers();
  }, []);

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];

    updatedItems[index][field] = value;

    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      { description: '', quantity: 1, price: 0 }
    ]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;

    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.quantity) * Number(item.price),
    0
  );

  const totalAmount = subtotal + Number(tax || 0);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!customer || !dueDate) {
      setError('Please select a customer and due date.');
      return;
    }

    if (
      items.some(
        (item) =>
          !item.description.trim() ||
          Number(item.quantity) < 1 ||
          Number(item.price) < 0
      )
    ) {
      setError('Please enter valid details for every invoice item.');
      return;
    }

    if (Number(tax) < 0) {
      setError('Tax cannot be negative.');
      return;
    }

    try {
      setLoading(true);

      await api.post('/invoices', {
        customer,
        dueDate,
        items: items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity),
          price: Number(item.price)
        })),
        tax: Number(tax),
        notes
      });

      navigate('/invoices');
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to create invoice.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      <button
        onClick={() => navigate('/invoices')}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Invoices
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Create Invoice
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Create a new invoice for your customer.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Customer Details */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Customer Details
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Customer *
            </label>

            <select
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Choose a customer</option>

              {customers.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name} - {item.email}
                </option>
              ))}
            </select>

            {customers.length === 0 && (
              <p className="text-sm text-amber-600 mt-2">
                No customers found. Please add a customer first.
              </p>
            )}
          </div>

          <div className="mt-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Due Date *
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full md:w-1/2 border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Invoice Items */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Invoice Items
            </h2>

            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700"
            >
              <Plus size={17} />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end border-b border-slate-100 pb-4"
              >
                <div className="md:col-span-5">
                  <label className="block text-sm text-slate-600 mb-2">
                    Description
                  </label>

                  <input
                    type="text"
                    placeholder="Enter item description"
                    value={item.description}
                    onChange={(e) =>
                      handleItemChange(index, 'description', e.target.value)
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-600 mb-2">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(index, 'quantity', e.target.value)
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-600 mb-2">
                    Price (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.price}
                    onChange={(e) =>
                      handleItemChange(index, 'price', e.target.value)
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-600 mb-2">
                    Amount
                  </label>

                  <div className="py-2.5 font-medium text-slate-800">
                    {formatCurrency(
                      Number(item.quantity) * Number(item.price)
                    )}
                  </div>
                </div>

                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={items.length === 1}
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                    title="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tax and Notes */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Additional Details
          </h2>

          <div className="md:w-1/2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Tax Amount (₹)
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <p className="text-xs text-slate-500 mt-1">
              Enter the total tax amount in rupees, not a percentage.
            </p>
          </div>

          <div className="mt-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notes
            </label>

            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional notes..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Invoice Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Invoice Summary
          </h2>

          <div className="space-y-3 max-w-sm ml-auto">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-slate-600">
              <span>Tax</span>
              <span>{formatCurrency(Number(tax || 0))}</span>
            </div>

            <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-lg text-slate-900">
              <span>Total Amount</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || customers.length === 0}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Invoice'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default CreateInvoicePage;