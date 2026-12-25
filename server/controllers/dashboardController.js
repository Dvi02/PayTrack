import mongoose from 'mongoose';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import Customer from '../models/Customer.js';

export const getDashboardStats = async (req, res) => {
    try {
      const userId = req.user.id;
  
      const totalCustomers = await Customer.countDocuments({
        user: userId
      });
  
      const totalInvoices = await Invoice.countDocuments({
        user: userId
      });
  
      const paidInvoices = await Invoice.countDocuments({
        user: userId,
        status: 'Paid'
      });
  
      const unpaidInvoices = await Invoice.countDocuments({
        user: userId,
        status: 'Unpaid'
      });
  
      const overdueInvoices = await Invoice.countDocuments({
        user: userId,
        status: 'Overdue'
      });
  
      const totalRevenue = await Invoice.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]);
  
      const totalReceived = await Payment.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
  
      const outstandingPayments = await Invoice.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, total: { $sum: '$balanceDue' } } }
      ]);
  
      res.status(200).json({
        success: true,
        stats: {
          totalCustomers,
          totalInvoices,
          paidInvoices,
          unpaidInvoices,
          overdueInvoices,
          totalRevenue: totalRevenue[0]?.total || 0,
          totalReceived: totalReceived[0]?.total || 0,
          outstandingPayments: outstandingPayments[0]?.total || 0
        }
      });
  
    } catch (error) {
      console.error('Dashboard Stats Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching dashboard statistics'
      });
    }
  };

export const getMonthlyRevenue = async (req, res) => {
    try {
      const userId = new mongoose.Types.ObjectId(req.user.id);
  
      const monthlyRevenue = await Payment.aggregate([
        {
          $match: {
            user: userId
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$paymentDate' },
              month: { $month: '$paymentDate' }
            },
            revenue: { $sum: '$amount' }
          }
        },
        {
          $sort: {
            '_id.year': 1,
            '_id.month': 1
          }
        }
      ]);
  
      res.status(200).json({
        success: true,
        monthlyRevenue
      });
  
    } catch (error) {
      console.error('Monthly Revenue Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching monthly revenue'
      });
    }
  };

export const getInvoiceStatusStats = async (req, res) => {
    try {
      const invoiceStats = await Invoice.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(req.user.id)
          }
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);
  
      res.status(200).json({
        success: true,
        invoiceStats
      });
  
    } catch (error) {
      console.error('Invoice Status Stats Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching invoice status statistics'
      });
    }
  };