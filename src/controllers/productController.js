exports.getAllProducts = async (req, res) => {
    try {
        // Data dummy produk
        const products = [
            { id: 1, name: 'Kopi Susu Gula Aren', price: 18000, category: 'Kopi', image_url: '' },
            { id: 2, name: 'Americano', price: 15000, category: 'Kopi', image_url: '' },
            { id: 3, name: 'Matcha Latte', price: 20000, category: 'Non-Kopi', image_url: '' }
        ];

        res.json(products);
    } catch (error) {
        res.status(500).json({ 
            message: 'Gagal mengambil data produk', 
            error: error.message 
        });
    }
};