const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint untuk Menerima Pesanan dari Pelanggan
app.post('/api/orders', (req, res) => {
    const orderData = req.body;

    if (!orderData || !orderData.items || orderData.items.length === 0) {
        return res.status(400).json({ success: false, message: 'Keranjang kosong!' });
    }

    // Buat ID Pesanan Unik
    const newOrder = {
        id: 'ORD-' + Date.now(),
        ...orderData,
        status: 'Pending',
        createdAt: new Date().toLocaleTimeString('id-ID')
    };

    // Broadcast (kirim real-time) pesanan baru ke Dashboard Bartender
    io.emit('new-order', newOrder);

    res.json({ success: true, message: 'Pesanan berhasil dikirim ke bartender', order: newOrder });
});

// Jalankan Server di Port 3000
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server Kencana Cafe aktif di http://localhost:${PORT}`);
});