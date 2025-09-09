const express = require('express');
const router = express.Router();
const WebhookLog = require('../models/WebhookLog');

/**
 * @swagger
 * /api/webhooks:
 * post:
 * summary: Receive a webhook from a payment gateway
 * tags: [Webhooks]
 * description: This endpoint is for a payment gateway (e.g., Stripe) to send notifications about payment events.
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * event_type:
 * type: string
 * description: The type of event, e.g., 'payment.succeeded'
 * payload:
 * type: object
 * description: The full payload from the payment gateway
 * responses:
 * 200:
 * description: Webhook received and processed successfully.
 * 400:
 * description: Invalid webhook payload.
 */
router.post('/', async (req, res) => {
  const { event_type, payload } = req.body;

  // In a real-world scenario, you would perform signature verification here
  // to ensure the request is from a legitimate source.

  if (!event_type || !payload) {
    return res.status(400).json({ message: 'Invalid webhook payload' });
  }

  try {
    // Attempt to extract the order ID from the webhook payload.
    // The exact path to the ID will depend on the payment gateway's structure.
    const order_id = payload.order_id || (payload.data && payload.data.object && payload.data.object.metadata && payload.data.object.metadata.order_id) || null;

    // Log the incoming webhook for auditing and debugging
    const newWebhookLog = new WebhookLog({
      event_type,
      payload,
      order_id,
    });
    await newWebhookLog.save();

    // Here you would add your business logic to handle the event.
    // For example, if event_type === 'payment.succeeded', you would
    // find the corresponding Order and update its status.
    console.log(`Received webhook event: ${event_type} for order ID: ${order_id}`);

    res.status(200).json({ message: 'Webhook received successfully' });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;