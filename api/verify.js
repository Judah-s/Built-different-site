// Confirms a Paystack payment on the server using your SECRET key.
// Place this file at:  api/verify.js
// Set PAYSTACK_SECRET_KEY in Vercel: Settings -> Environment Variables.

module.exports = async (req, res) => {
  const reference = req.query && req.query.reference;

  if (!reference) {
    return res.status(400).json({ status: false, message: 'Missing reference' });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ status: false, message: 'Server is missing PAYSTACK_SECRET_KEY' });
  }

  try {
    const response = await fetch(
      'https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference),
      { headers: { Authorization: 'Bearer ' + secret } }
    );
    const result = await response.json();

    const paid = !!(result && result.status && result.data && result.data.status === 'success');

    return res.status(200).json({
      status: paid,
      reference: paid ? result.data.reference : reference,
      amount: paid ? result.data.amount / 100 : undefined,
      currency: paid ? result.data.currency : undefined
    });
  } catch (err) {
    return res.status(502).json({ status: false, message: 'Could not reach Paystack' });
  }
};
