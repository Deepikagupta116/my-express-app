const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.json());

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const orderRoutes = require('./routes/orderRoutes');
app.use('/api/orders', orderRoutes);

const orderStatusRoutes = require('./routes/orderStatusRoutes');
app.use('/order-status', orderStatusRoutes);

const webhookLogRoutes = require('./routes/webhookLog');
app.use('/api/webhooks', webhookLogRoutes);

const paymentRoutes = require('./routes/paymentRoutes');
app.use('/api/payments', paymentRoutes);

const webhookRoutes = require('./routes/webhookRoutes');
app.use('/api/webhook', webhookRoutes);

const transactionRoutes = require('./routes/transactionRoutes');
app.use('/api/transactions', transactionRoutes);

// Get PORT and MONGO_URI from .env
const PORT = process.env.PORT || 8080;
const MONGO_URI = process.env.MONGODB_URI;

// Connect to MongoDB with TLS options
mongoose.connect(MONGO_URI, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true,
    // New options to handle SSL/TLS issues
    tls: true,
    tlsAllowInvalidCertificates: true,
})
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));

// Test route
app.get('/', (req, res) => {
  res.send('Hello! Server is working.');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
