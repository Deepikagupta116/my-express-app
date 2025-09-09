const express = require('express');
const router = express.Router();
const Order = require('../models/Order'); // Import the Order model
const Payment = require('../models/Payment'); // Import the Payment model
const OrderStatus = require('../models/OrderStatus');

// CREATE a new OrderStatus
router.post('/', async (req, res) => {
  try {
    const newOrderStatus = new OrderStatus(req.body);
    const savedOrderStatus = await newOrderStatus.save();
    res.status(201).json(savedOrderStatus);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET all OrderStatus entries
router.get('/', async (req, res) => {
  try {
    const orderStatuses = await OrderStatus.find();
    res.status(200).json(orderStatuses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET OrderStatus by ID
router.get('/:id', async (req, res) => {
  try {
    const orderStatus = await OrderStatus.findById(req.params.id);
    if (!orderStatus) {
      return res.status(404).json({ message: 'OrderStatus not found' });
    }
    res.status(200).json(orderStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE an OrderStatus
// This route is a generic update, but we will add a more specific one below
router.put('/:id', async (req, res) => {
  try {
    const updatedOrderStatus = await OrderStatus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedOrderStatus) {
      return res.status(404).json({ message: 'OrderStatus not found' });
    }
    res.status(200).json(updatedOrderStatus);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE an OrderStatus
router.delete('/:id', async (req, res) => {
  try {
    const deletedOrderStatus = await OrderStatus.findByIdAndDelete(req.params.id);
    if (!deletedOrderStatus) {
      return res.status(404).json({ message: 'OrderStatus not found' });
    }
    res.status(200).json({ message: 'OrderStatus deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// NEW: Route to update payment and order status
router.post('/update', async (req, res) => {
  try {
    const { orderId, paymentId, status } = req.body;

    // Find the order and payment records
    const order = await Order.findById(orderId);
    const payment = await Payment.findById(paymentId);

    if (!order || !payment) {
      return res.status(404).json({ message: 'Order or Payment not found' });
    }

    // Update the status of both the payment and the order
    payment.status = status;
    await payment.save();

    order.status = status; // Assuming you'll add a 'status' field to your Order model
    await order.save();

    res.status(200).json({
      message: 'Status updated successfully',
      order: order,
      payment: payment
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
