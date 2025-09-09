const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Order = require('../models/Order'); // Assuming you have an Order model

// @route   POST /api/payments
// @desc    Create a new payment
// @access  Private (You'll likely add auth middleware here)
router.post('/', async (req, res) => {
  const { order_id, student_id, amount, currency, payment_method, transaction_id, status } = req.body;

  try {
    // Basic validation
    if (!order_id || !amount || !payment_method || !transaction_id) {
      return res.status(400).json({ msg: 'Please enter all required fields for payment.' });
    }

    // You might want to add more logic here, such as:
    // 1. Verifying the transaction with the payment gateway
    // 2. Updating the Order status to 'paid'
    const newPayment = new Payment({
      order_id,
      student_id,
      amount,
      currency,
      payment_method,
      transaction_id,
      status
    });

    const payment = await newPayment.save();
    res.json(payment);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/payments
// @desc    Get all payments
// @access  Private (You'll likely add auth middleware here)
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find().sort({ received_at: -1 });
    res.json(payments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/payments/:id
// @desc    Get a single payment by ID
// @access  Private (You'll likely add auth middleware here)
router.get('/:id', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ msg: 'Payment not found' });
    }
    res.json(payment);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Payment not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;
