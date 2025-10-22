const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Simulated Razorpay QR code generation (replace with real API)
app.post('/create-qr', (req, res) => {
    const { amount } = req.body;
    if (!amount || amount < 200) {
        return res.status(400).json({ error: 'Minimum deposit is 200' });
    }
    // In real app, call Razorpay API: razorpay.qrCode.create({ type: 'upi', amount: amount * 100 })
    // Simulate QR code URL (replace with your Razorpay key in production)
    const qrCodeUrl = 'https://via.placeholder.com/150?text=QR+Code'; // Placeholder for testing
    res.json({ qrCodeUrl });
});

app.listen(port, () => {
    console.log(`Backend running at http://localhost:${port}`);
});