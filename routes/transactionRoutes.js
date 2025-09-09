const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// GET /transactions
// Fetches all transactions by combining Order and Payment schemas
router.get('/', async (req, res) => {
  try {
    const transactions = await Payment.aggregate([
      {
        $lookup: {
          from: 'orders',
          localField: 'order_id',
          foreignField: '_id',
          as: 'order_info'
        }
      },
      {
        $unwind: '$order_info'
      },
      {
        $project: {
          _id: 0,
          collect_id: '$order_id',
          school_id: '$order_info.school_id',
          gateway: '$order_info.gateway_name',
          order_amount: '$order_info.amount',
          transaction_amount: '$amount',
          status: '$status',
          custom_order_id: '$transaction_id'
        }
      }
    ]);

    if (!transactions || transactions.length === 0) {
      return res.status(404).json({ message: 'No transactions found.' });
    }

    res.status(200).json(transactions);
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /transactions/school/:schoolId
// Fetches all transactions for a specific school
router.get('/school/:schoolId', async (req, res) => {
    try {
        const { schoolId } = req.params;

        const transactions = await Payment.aggregate([
            {
                $lookup: {
                    from: 'orders',
                    localField: 'order_id',
                    foreignField: '_id',
                    as: 'order_info'
                }
            },
            {
                $unwind: '$order_info'
            },
            {
                $match: {
                    'order_info.school_id': schoolId
                }
            },
            {
                $project: {
                    _id: 0,
                    collect_id: '$order_id',
                    school_id: '$order_info.school_id',
                    gateway: '$order_info.gateway_name',
                    order_amount: '$order_info.amount',
                    transaction_amount: '$amount',
                    status: '$status',
                    custom_order_id: '$transaction_id'
                }
            }
        ]);

        if (!transactions || transactions.length === 0) {
            return res.status(404).json({ message: 'No transactions found for this school.' });
        }

        res.status(200).json(transactions);
    } catch (err) {
        console.error('Error fetching transactions by school:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /transaction-status/:custom_order_id
// Returns the current status of a single transaction
router.get('/transaction-status/:custom_order_id', async (req, res) => {
    try {
        const { custom_order_id } = req.params;

        const payment = await Payment.findOne({ transaction_id: custom_order_id });

        if (!payment) {
            return res.status(404).json({ message: 'Transaction not found.' });
        }

        res.status(200).json({
            custom_order_id: payment.transaction_id,
            status: payment.status
        });
    } catch (err) {
        console.error('Error fetching transaction status:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
