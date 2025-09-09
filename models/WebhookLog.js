const mongoose = require('mongoose');
const webhookLogSchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: false },
  event_type: { type: String, required: true },
  payload: { type: mongoose.Schema.Types.Mixed, required: true }, // Use Mixed for flexible JSON
  received_at: { type: Date, default: Date.now }
}, { timestamps: true });
module.exports = mongoose.model('WebhookLog', webhookLogSchema);