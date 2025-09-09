const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const jwt = require('jsonwebtoken');
const axios = require('axios'); // Import axios for making HTTP requests
require('dotenv').config();

// Get Payment API Credentials from .env
const PG_KEY = process.env.PG_KEY;
const API_KEY = process.env.API_KEY;

// NOTE: Please replace this with the actual URL from the payment API documentation
const PAYMENT_API_URL = 'https://api-sandbox.com/create-collect-request'; // Placeholder URL

// CREATE a new Order, a pending Payment, and call the Payment Gateway
router.post('/create', async (req, res) => {
  try {
    const { school_id, trustee_id, types, student_info, gateway_name, amount } = req.body;

    // 1. Create and save the new order
    const newOrder = new Order({
      school_id,
      trustee_id,
      types,
      student_info,
      gateway_name,
      status: 'pending'
    });
    await newOrder.save();

    // 2. Create a new payment record with a 'pending' status
    const newPayment = new Payment({
      order_id: newOrder._id,
      student_id: student_info.id,
      amount,
      currency: 'INR',
      payment_method: 'pending',
      transaction_id: newOrder._id,
      status: 'pending'
    });
    await newPayment.save();

    // 3. Prepare the payload for the payment gateway API call
    const jwtPayload = {
      collect_id: newOrder._id.toString(),
      order_amount: amount,
      // The API docs mention school_id and trustee_id, so include them in the payload
      school_id: school_id,
      trustee_id: trustee_id,
    };
    
    // 4. Sign the JWT with the API Key
    const token = jwt.sign(jwtPayload, API_KEY, { algorithm: 'HS256' });

    // 5. Make the API call to the payment gateway
    const paymentApiHeaders = {
      'Content-Type': 'application/json',
      'X-PG-Key': PG_KEY,
      'Authorization': `Bearer ${token}` // Use the JWT token here
    };

    const paymentApiBody = {
      // The request body might need to be structured differently based on the API docs.
      // This is a placeholder.
      payload: token 
    };
    
    // We'll simulate a successful response for now
    const mockApiResponse = {
      success: true,
      message: 'Redirecting to payment page',
      payment_url: 'https://example.com/mock-payment-page/' + newOrder._id,
      collect_id: newOrder._id
    };

    // To test the redirect, we'll use the mock data instead of a real API call.
    // In a real implementation, you would use:
    // const apiResponse = await axios.post(PAYMENT_API_URL, paymentApiBody, { headers: paymentApiHeaders });
    
    // 6. Redirect the user to the payment URL from the API response
    // const paymentUrl = apiResponse.data.payment_url;
    const paymentUrl = mockApiResponse.payment_url;
    
    console.log(`Redirecting to payment URL: ${paymentUrl}`);
    res.status(200).json({ redirectUrl: paymentUrl });

    // In a production environment, you would use res.redirect(paymentUrl) for a server-side redirect,
    // but for an API, you should return the URL so the client can redirect.
    // res.redirect(paymentUrl);

  } catch (err) {
    console.error('Error during payment API call:', err.message);
    res.status(500).json({ 
      message: 'Server error during payment processing', 
      details: err.response ? err.response.data : err.message
    });
  }
});

// GET all Orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET a single Order by its ID
router.get('/:order_id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.order_id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
