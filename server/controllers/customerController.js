import Customer from '../models/Customer.js';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { pickCustomerUpdates } from '../utils/customerUpdates.js';

export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      businessName,
      address,
      gstin,
      notes
    } = req.body;

    // Validate required fields
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and phone are required'
      });
    }

    // Create customer
    const customer = await Customer.create({
      user: req.user.id,
      name,
      email,
      phone,
      businessName,
      address,
      gstin,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      customer
    });

  } catch (error) {
    console.error('Create Customer Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Server error while creating customer'
    });
  }
};

export const getCustomers = async (req, res) => {
    try {
      const customers = await Customer.find({
        user: req.user.id
      }).sort({ createdAt: -1 });
  
      res.status(200).json({
        success: true,
        count: customers.length,
        customers
      });
  
    } catch (error) {
      console.error('Get Customers Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while fetching customers'
      });
    }
  };

export const updateCustomer = async (req, res) => {
    try {
      const updates = pickCustomerUpdates(req.body);

      if (Object.keys(updates).length === 0) {
        const customer = await Customer.findOne({
          _id: req.params.id,
          user: req.user.id
        });

        if (!customer) {
          return res.status(404).json({
            success: false,
            message: 'Customer not found'
          });
        }

        return res.status(200).json({
          success: true,
          message: 'Customer updated successfully',
          customer
        });
      }

      if (updates.name !== undefined && !String(updates.name).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Customer name is required'
        });
      }

      if (updates.phone !== undefined && !String(updates.phone).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Customer phone is required'
        });
      }

      const customer = await Customer.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id
        },
        updates,
        {
          new: true,
          runValidators: true
        }
      );
  
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }
  
      res.status(200).json({
        success: true,
        message: 'Customer updated successfully',
        customer
      });
  
    } catch (error) {
      console.error('Update Customer Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while updating customer'
      });
    }
  };

export const deleteCustomer = async (req, res) => {
    try {
      const customer = await Customer.findOne({
        _id: req.params.id,
        user: req.user.id
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      const [invoiceCount, paymentCount] = await Promise.all([
        Invoice.countDocuments({
          customer: customer._id,
          user: req.user.id
        }),
        Payment.countDocuments({
          customer: customer._id,
          user: req.user.id
        })
      ]);

      if (invoiceCount > 0 || paymentCount > 0) {
        return res.status(400).json({
          success: false,
          message: 'This customer has invoices or payments and cannot be deleted. Remove those records first.'
        });
      }

      await customer.deleteOne();
  
      res.status(200).json({
        success: true,
        message: 'Customer deleted successfully'
      });
  
    } catch (error) {
      console.error('Delete Customer Error:', error.message);
  
      res.status(500).json({
        success: false,
        message: 'Server error while deleting customer'
      });
    }
  };