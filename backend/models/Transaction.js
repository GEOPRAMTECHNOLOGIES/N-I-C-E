const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  reference: { type: String, unique: true, required: true },
  mpesaReceiptNumber: { type: String, default: null },
  checkoutRequestId: { type: String, default: null },
  merchantRequestId: { type: String, default: null },

  // Customer
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },

  // Service
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  serviceName: { type: String, required: true },
  serviceCategory: { type: String },

  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  mpesaResponse: { type: Object, default: null },
  failureReason: { type: String, default: null },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

transactionSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
