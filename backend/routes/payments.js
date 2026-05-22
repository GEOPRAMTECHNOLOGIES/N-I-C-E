const express = require('express');
const router = express.Router();
const axios = require('axios');
const Transaction = require('../models/Transaction');
const Service = require('../models/Service');
const auth = require('../middleware/auth');

// ─── M-Pesa Helpers ───────────────────────────────────────────────────────────

const getMpesaToken = async () => {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  const auth = Buffer.from(`${key}:${secret}`).toString('base64');

  const res = await axios.get(
    'https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    { headers: { Authorization: `Basic ${auth}` } }
  );
  return res.data.access_token;
};

const getTimestamp = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return (
    now.getFullYear() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
};

const formatPhone = (phone) => {
  let p = phone.replace(/\s+/g, '');
  if (p.startsWith('+254')) return p.slice(1);
  if (p.startsWith('0')) return '254' + p.slice(1);
  if (p.startsWith('254')) return p;
  return '254' + p;
};

// ─── POST /api/payments/initiate ──────────────────────────────────────────────

router.post('/initiate', async (req, res) => {
  try {
    const { name, email, phone, serviceId } = req.body;

    if (!name || !email || !phone || !serviceId) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.active) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const reference = 'GPT' + Date.now();
    const timestamp = getTimestamp();
    const shortcode = process.env.MPESA_SHORTCODE;
    const passkey = process.env.MPESA_PASSKEY;
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    const formattedPhone = formatPhone(phone);

    // Save pending transaction
    const transaction = new Transaction({
      reference,
      name,
      email,
      phone: formattedPhone,
      service: service._id,
      serviceName: service.name,
      serviceCategory: service.category,
      amount: service.price,
      status: 'pending',
    });
    await transaction.save();

    // Get M-Pesa access token
    const token = await getMpesaToken();

    // Send STK Push
    const stkRes = await axios.post(
      'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerBuyGoodsOnline',
        Amount: Math.ceil(service.price),
        PartyA: formattedPhone,
        PartyB: process.env.MPESA_TILL_NUMBER,
        PhoneNumber: formattedPhone,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: reference,
        TransactionDesc: `Payment for ${service.name}`,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // Update with M-Pesa request IDs
    transaction.checkoutRequestId = stkRes.data.CheckoutRequestID;
    transaction.merchantRequestId = stkRes.data.MerchantRequestID;
    await transaction.save();

    res.json({
      success: true,
      message: 'STK Push sent. Enter M-Pesa PIN on your phone.',
      reference,
      checkoutRequestId: stkRes.data.CheckoutRequestID,
    });
  } catch (err) {
    console.error('STK Push Error:', err.response?.data || err.message);
    res.status(500).json({
      success: false,
      message: 'Payment initiation failed',
      error: err.response?.data?.errorMessage || err.message,
    });
  }
});

// ─── POST /api/payments/callback ─────────────────────────────────────────────

router.post('/callback', async (req, res) => {
  try {
    const body = req.body?.Body?.stkCallback;
    if (!body) return res.status(400).json({ success: false, message: 'Invalid callback' });

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = body;

    const transaction = await Transaction.findOne({
      $or: [{ merchantRequestId: MerchantRequestID }, { checkoutRequestId: CheckoutRequestID }],
    });

    if (!transaction) {
      console.log('Transaction not found for callback:', MerchantRequestID);
      return res.json({ success: true });
    }

    if (ResultCode === 0) {
      // Success
      const items = CallbackMetadata?.Item || [];
      const get = (name) => items.find((i) => i.Name === name)?.Value;
      transaction.status = 'success';
      transaction.mpesaReceiptNumber = get('MpesaReceiptNumber');
      transaction.mpesaResponse = body;
    } else {
      transaction.status = 'failed';
      transaction.failureReason = ResultDesc;
      transaction.mpesaResponse = body;
    }

    await transaction.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Callback Error:', err.message);
    res.status(500).json({ success: false });
  }
});

// ─── GET /api/payments/status/:reference ──────────────────────────────────────

router.get('/status/:reference', async (req, res) => {
  try {
    const tx = await Transaction.findOne({ reference: req.params.reference });
    if (!tx) return res.status(404).json({ success: false, message: 'Transaction not found' });
    res.json({ success: true, status: tx.status, receipt: tx.mpesaReceiptNumber, reference: tx.reference });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/payments/transactions - admin ───────────────────────────────────

router.get('/transactions', auth, async (req, res) => {
  try {
    const { status, limit = 100, page = 1 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('service', 'name category');

    const revenue = await Transaction.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      success: true,
      data: transactions,
      total,
      revenue: revenue[0]?.total || 0,
      page: Number(page),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
