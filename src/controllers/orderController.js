exports.getAllOrders = async (req, res) => {
    try {
        // Data dummy order
        const orders = [
            { id: 1, product: 'Kopi Susu Gula Aren', quantity: 2, total: 36000, status: 'Completed' },
            { id: 2, product: 'Americano', quantity: 1, total: 15000, status: 'Pending' }
        ];

        res.json(orders);
    } catch (error) {
        res.status(500).json({ 
            message: 'Gagal mengambil data order', 
            error: error.message 
        });
    }
};

exports.createOrder = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        // Logic pembuatan order nanti di sini
        res.status(201).json({ 
            message: 'Order berhasil dibuat', 
            data: { productId, quantity } 
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Gagal membuat order', 
            error: error.message 
        });
    }
};