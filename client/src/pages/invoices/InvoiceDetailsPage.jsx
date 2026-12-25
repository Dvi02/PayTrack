import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  User,
  Calendar,
  Printer,
  Download,
  CreditCard,
  Building2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import jsPDF from 'jspdf';
import api from '../../services/api';

const InvoiceDetailsPage = () => {
  const { id } = useParams();

  const [invoice, setInvoice] = useState(null);
  const [payments, setPayments] = useState([]);
  const [business, setBusiness] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchInvoiceDetails = async () => {
      try {
        setLoading(true);
        setError('');

        const [invoiceResponse, paymentResponse, profileResponse] =
          await Promise.all([
            api.get('/invoices'),
            api.get('/payments'),
            api.get('/auth/profile'),
          ]);

        const invoices = invoiceResponse.data.invoices || [];
        const selectedInvoice = invoices.find(
          (item) => item._id === id
        );

        if (!selectedInvoice) {
          setError('Invoice not found.');
          return;
        }

        setInvoice(selectedInvoice);

        const allPayments = paymentResponse.data.payments || [];

        const invoicePayments = allPayments.filter(
          (payment) =>
            payment.invoice?._id === id ||
            payment.invoice === id
        );

        setPayments(invoicePayments);

        setBusiness(profileResponse.data.user || {});
      } catch (err) {
        console.error('Error fetching invoice details:', err);

        setError(
          err.response?.data?.message ||
            'Unable to load invoice details. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvoiceDetails();
  }, [id]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (status) => {
    const classes = {
      Paid: 'bg-green-100 text-green-700',
      Unpaid: 'bg-red-100 text-red-700',
      'Partially Paid': 'bg-yellow-100 text-yellow-700',
      Overdue: 'bg-orange-100 text-orange-700',
      Cancelled: 'bg-gray-100 text-gray-700',
    };

    return classes[status] || 'bg-gray-100 text-gray-700';
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!invoice) return;

    try {
      setDownloading(true);

      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 15;
      let y = 20;

      const addLine = () => {
        pdf.setDrawColor(220, 226, 232);
        pdf.line(margin, y, pageWidth - margin, y);
        y += 8;
      };

      const addText = (label, value, x, positionY) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(label, x, positionY);

        pdf.setFont('helvetica', 'normal');
        pdf.text(String(value || 'N/A'), x + 35, positionY);
      };

      // Business information
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.text(business.businessName || 'PayTrack', margin, y);

      y += 8;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);

      if (business.address) {
        const addressLines = pdf.splitTextToSize(
          business.address,
          pageWidth - margin * 2
        );

        pdf.text(addressLines, margin, y);
        y += addressLines.length * 5;
      }

      if (business.phone) {
        pdf.text(`Phone: ${business.phone}`, margin, y);
        y += 5;
      }

      if (business.email) {
        pdf.text(`Email: ${business.email}`, margin, y);
        y += 5;
      }

      if (business.gstin) {
        pdf.text(`GSTIN: ${business.gstin}`, margin, y);
        y += 5;
      }

      y += 5;
      addLine();

      // Invoice heading
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.text('INVOICE', margin, y);

      pdf.setFontSize(10);
      pdf.text(
        `Invoice No: ${invoice.invoiceNumber || 'N/A'}`,
        pageWidth - margin,
        y,
        { align: 'right' }
      );

      y += 10;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);

      addText('Invoice Date:', formatDate(invoice.invoiceDate), margin, y);
      y += 7;

      addText('Due Date:', formatDate(invoice.dueDate), margin, y);
      y += 7;

      addText('Status:', invoice.status, margin, y);
      y += 10;

      addLine();

      // Customer information
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('BILL TO', margin, y);

      y += 8;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);

      const customer = invoice.customer || {};

      pdf.text(customer.name || 'N/A', margin, y);
      y += 6;

      if (customer.businessName) {
        pdf.text(customer.businessName, margin, y);
        y += 6;
      }

      if (customer.phone) {
        pdf.text(`Phone: ${customer.phone}`, margin, y);
        y += 6;
      }

      if (customer.email) {
        pdf.text(`Email: ${customer.email}`, margin, y);
        y += 6;
      }

      if (customer.address) {
        const addressLines = pdf.splitTextToSize(
          customer.address,
          pageWidth - margin * 2
        );

        pdf.text(addressLines, margin, y);
        y += addressLines.length * 5;
      }

      if (customer.gstin) {
        pdf.text(`GSTIN: ${customer.gstin}`, margin, y);
        y += 6;
      }

      y += 5;
      addLine();

      // Invoice items
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('Invoice Items', margin, y);

      y += 9;

      const col = {
        description: margin,
        quantity: 105,
        price: 130,
        amount: pageWidth - margin,
      };

      const drawTableHeader = () => {
        pdf.setFillColor(241, 245, 249);
        pdf.rect(margin, y - 5, pageWidth - margin * 2, 10, 'F');

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);

        pdf.text('Description', col.description + 2, y + 1);
        pdf.text('Qty', col.quantity, y + 1);
        pdf.text('Price', col.price, y + 1, { align: 'right' });
        pdf.text('Amount', col.amount - 2, y + 1, {
          align: 'right',
        });

        y += 12;
      };

      drawTableHeader();

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);

      (invoice.items || []).forEach((item) => {
        if (y > pageHeight - 45) {
          pdf.addPage();
          y = 20;
          drawTableHeader();

          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9);
        }

        const description = pdf.splitTextToSize(
          item.description || 'Item',
          75
        );

        pdf.text(description, col.description + 2, y);
        pdf.text(String(item.quantity || 0), col.quantity, y);
        pdf.text(
          formatCurrency(item.price).replace('₹', 'Rs.'),
          col.price,
          y,
          { align: 'right' }
        );

        const amount =
          item.amount ??
          (Number(item.quantity || 0) * Number(item.price || 0));

        pdf.text(
          formatCurrency(amount).replace('₹', 'Rs.'),
          col.amount - 2,
          y,
          { align: 'right' }
        );

        y += Math.max(description.length * 5, 9);
      });

      y += 5;
      addLine();

      // Invoice summary
      const summaryX = pageWidth - margin - 75;
      const summaryValueX = pageWidth - margin;

      const addSummaryRow = (label, value, bold = false) => {
        if (y > pageHeight - 35) {
          pdf.addPage();
          y = 20;
        }

        pdf.setFont('helvetica', bold ? 'bold' : 'normal');
        pdf.setFontSize(10);

        pdf.text(label, summaryX, y);

        pdf.text(
          formatCurrency(value).replace('₹', 'Rs.'),
          summaryValueX,
          y,
          { align: 'right' }
        );

        y += 7;
      };

      addSummaryRow('Subtotal:', invoice.subtotal);
      addSummaryRow('Tax:', invoice.tax);
      addSummaryRow('Total:', invoice.totalAmount, true);
      addSummaryRow('Amount Paid:', invoice.amountPaid);
      addSummaryRow('Balance Due:', invoice.balanceDue, true);

      y += 5;
      addLine();

      // Payment history
      if (payments.length > 0) {
        if (y > pageHeight - 55) {
          pdf.addPage();
          y = 20;
        }

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('Payment History', margin, y);

        y += 9;

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);

        pdf.text('Date', margin, y);
        pdf.text('Method', 65, y);
        pdf.text('Transaction ID', 110, y);
        pdf.text('Amount', pageWidth - margin, y, {
          align: 'right',
        });

        y += 7;

        pdf.setFont('helvetica', 'normal');

        payments.forEach((payment) => {
          if (y > pageHeight - 25) {
            pdf.addPage();
            y = 20;
          }

          pdf.text(formatDate(payment.paymentDate), margin, y);
          pdf.text(payment.paymentMethod || 'N/A', 65, y);
          pdf.text(
            String(payment.transactionId || '-').substring(0, 22),
            110,
            y
          );

          pdf.text(
            formatCurrency(payment.amount).replace('₹', 'Rs.'),
            pageWidth - margin,
            y,
            { align: 'right' }
          );

          y += 7;
        });

        y += 5;
      }

      // Notes
      if (invoice.notes) {
        if (y > pageHeight - 35) {
          pdf.addPage();
          y = 20;
        }

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text('Notes', margin, y);

        y += 7;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);

        const noteLines = pdf.splitTextToSize(
          invoice.notes,
          pageWidth - margin * 2
        );

        pdf.text(noteLines, margin, y);
      }

      // Page numbers
      const totalPages = pdf.internal.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);

        pdf.text(
          `Generated by PayTrack | Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      pdf.save(`${invoice.invoiceNumber || 'invoice'}.pdf`);
    } catch (err) {
      console.error('PDF download error:', err);
      alert('Unable to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-secondary" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle size={22} />
          <p>{error || 'Invoice not found.'}</p>
        </div>

        <Link
          to="/invoices"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-secondary"
        >
          <ArrowLeft size={16} />
          Back to Invoices
        </Link>
      </div>
    );
  }

  const customer = invoice.customer || {};

  return (
    <>
      {/* Print-specific styles */}
      <style>{`
        @page {
          size: A4;
          margin: 15mm;
        }

        .print-only {
          display: none;
        }

        @media print {
          html,
          body,
          #root {
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            background: white !important;
          }

          body * {
            visibility: hidden;
          }

          #invoice-print-area,
          #invoice-print-area * {
            visibility: visible;
          }

          #invoice-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          .no-print {
            display: none !important;
          }

          .print-only {
            display: block !important;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
          }

          .rounded-xl {
            border-radius: 0 !important;
          }

          .shadow,
          .shadow-sm,
          .shadow-md {
            box-shadow: none !important;
          }

          h1,
          h2,
          h3 {
            break-after: avoid;
          }

          a {
            color: inherit !important;
            text-decoration: none !important;
          }

          .print-break-inside {
            break-inside: avoid;
          }
        }
      `}</style>

      <div
        id="invoice-print-area"
        className="mx-auto max-w-5xl space-y-6"
      >
        {/* Business Header - Print Only */}
        <div className="print-only mb-8 border-b-2 border-slate-800 pb-5">
          <h1 className="text-3xl font-bold text-slate-900">
            {business.businessName || 'PayTrack'}
          </h1>

          {business.address && (
            <p className="mt-2 text-sm text-slate-600">
              {business.address}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
            {business.phone && (
              <span>Phone: {business.phone}</span>
            )}

            {business.email && (
              <span>Email: {business.email}</span>
            )}
          </div>

          {business.gstin && (
            <p className="mt-1 text-sm text-slate-600">
              GSTIN: {business.gstin}
            </p>
          )}
        </div>

        {/* Page Header and Actions */}
        <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/invoices"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-secondary"
            >
              <ArrowLeft size={16} />
              Back to Invoices
            </Link>

            <h1 className="text-2xl font-bold text-primary">
              Invoice Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View and manage your invoice.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-slate-50"
            >
              <Printer size={17} />
              Print Invoice
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Download size={17} />
              )}

              {downloading ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>

        {/* Invoice Overview */}
        <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-3 text-secondary">
                  <FileText size={24} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Invoice Number
                  </p>

                  <h2 className="text-xl font-bold text-primary">
                    {invoice.invoiceNumber}
                  </h2>
                </div>
              </div>

              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                  invoice.status
                )}`}
              >
                {invoice.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-5 sm:min-w-[280px]">
              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                  <Calendar size={14} />
                  Invoice Date
                </p>

                <p className="text-sm font-semibold text-primary">
                  {formatDate(invoice.invoiceDate)}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                  <Calendar size={14} />
                  Due Date
                </p>

                <p className="text-sm font-semibold text-primary">
                  {formatDate(invoice.dueDate)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-secondary">
              <User size={20} />
            </div>

            <h2 className="text-lg font-bold text-primary">
              Customer Information
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Customer Name
              </p>

              <p className="mt-1 font-semibold text-primary">
                {customer.name || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Business Name
              </p>

              <p className="mt-1 font-semibold text-primary">
                {customer.businessName || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Email Address
              </p>

              <p className="mt-1 text-sm text-primary">
                {customer.email || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Phone Number
              </p>

              <p className="mt-1 text-sm text-primary">
                {customer.phone || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                GSTIN
              </p>

              <p className="mt-1 text-sm text-primary">
                {customer.gstin || 'N/A'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Address
              </p>

              <p className="mt-1 text-sm text-primary">
                {customer.address || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Invoice Items */}
        <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-primary">
            Invoice Items
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-border bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3 font-semibold">
                    Description
                  </th>

                  <th className="px-4 py-3 text-center font-semibold">
                    Quantity
                  </th>

                  <th className="px-4 py-3 text-right font-semibold">
                    Price
                  </th>

                  <th className="px-4 py-3 text-right font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {(invoice.items || []).map((item, index) => (
                  <tr
                    key={item._id || index}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-primary">
                      {item.description}
                    </td>

                    <td className="px-4 py-4 text-center text-sm text-slate-600">
                      {item.quantity}
                    </td>

                    <td className="px-4 py-4 text-right text-sm text-slate-600">
                      {formatCurrency(item.price)}
                    </td>

                    <td className="px-4 py-4 text-right text-sm font-semibold text-primary">
                      {formatCurrency(
                        item.amount ??
                          item.quantity * item.price
                      )}
                    </td>
                  </tr>
                ))}

                {(!invoice.items || invoice.items.length === 0) && (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-4 py-6 text-center text-sm text-slate-500"
                    >
                      No invoice items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-primary">
            Payment Summary
          </h2>

          <div className="ml-auto max-w-sm space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>

              <span className="font-semibold text-primary">
                {formatCurrency(invoice.subtotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Tax</span>

              <span className="font-semibold text-primary">
                {formatCurrency(invoice.tax)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="font-semibold text-primary">
                Total Amount
              </span>

              <span className="text-lg font-bold text-primary">
                {formatCurrency(invoice.totalAmount)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Amount Paid</span>

              <span className="font-semibold text-green-700">
                {formatCurrency(invoice.amountPaid)}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4">
              <span className="font-semibold text-secondary">
                Balance Due
              </span>

              <span className="text-xl font-bold text-secondary">
                {formatCurrency(invoice.balanceDue)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
              <CreditCard size={20} />
            </div>

            <h2 className="text-lg font-bold text-primary">
              Payment History
            </h2>
          </div>

          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left">
                <thead>
                  <tr className="border-b border-border bg-slate-50 text-xs uppercase text-slate-500">
                    <th className="px-4 py-3 font-semibold">
                      Payment Date
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Method
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Transaction ID
                    </th>

                    <th className="px-4 py-3 text-right font-semibold">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-b border-border last:border-0"
                    >
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {formatDate(payment.paymentDate)}
                      </td>

                      <td className="px-4 py-4 text-sm font-medium text-primary">
                        {payment.paymentMethod}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {payment.transactionId || '-'}
                      </td>

                      <td className="px-4 py-4 text-right text-sm font-semibold text-green-700">
                        {formatCurrency(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 py-8 text-center">
              <CreditCard
                size={28}
                className="mx-auto mb-2 text-slate-400"
              />

              <p className="text-sm text-slate-500">
                No payments recorded for this invoice.
              </p>
            </div>
          )}
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="print-break-inside rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-3 text-lg font-bold text-primary">
              Notes
            </h2>

            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {invoice.notes}
            </p>
          </div>
        )}

        {/* Footer - Print Only */}
        <div className="print-only border-t border-slate-300 pt-4 text-center text-xs text-slate-500">
          <p>Thank you for your business!</p>
          <p className="mt-1">Generated by PayTrack</p>
        </div>
      </div>
    </>
  );
};

export default InvoiceDetailsPage;