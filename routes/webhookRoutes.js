const express = require('express');
const router = express.Router();
const WebhookLog = require('../models/WebhookLog');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// POST /webhook endpoint to receive notifications from the payment gateway
router.post('/webhook', async (req, res) => {
  try {
    const webhookPayload = req.body;

    // 1. Log the entire webhook payload for auditing and debugging
    console.log('Webhook received:', webhookPayload);
    const newWebhookLog = new WebhookLog({
      event_type: webhookPayload.event_type || 'unknown',
      payload: webhookPayload
    });
    await newWebhookLog.save();

    // 2. Extract the necessary information from the payload
    // NOTE: The structure of the payload depends on the payment gateway.
    // This is a common structure, but you may need to adjust it based on your API docs.
    const orderId = webhookPayload.data.collect_id || webhookPayload.data.order_id;
    const transactionStatus = webhookPayload.data.status;
    const transactionId = webhookPayload.data.transaction_id;

    if (!orderId || !transactionStatus) {
      return res.status(400).json({ message: 'Missing required fields in webhook payload' });
    }

    // 3. Find and update the Order document
    await Order.findByIdAndUpdate(orderId, { status: transactionStatus });

    // 4. Find and update the Payment document
    await Payment.findOneAndUpdate(
      { order_id: orderId },
      {
        status: transactionStatus,
        transaction_id: transactionId,
        payment_method: webhookPayload.data.payment_method
      }
    );

    // 5. Respond with a 200 OK status to the payment gateway
    // This is a critical step to acknowledge that you received the webhook successfully.
    res.status(200).send('Webhook received and processed successfully');

  } catch (err) {
    console.error('Error processing webhook:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;