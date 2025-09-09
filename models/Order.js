const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  school_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  trustee_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  types: { type: [String] },
  student_info: {
    name: String,
    id: String,
    email: String
  },
  gateway_name: { type: String },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
