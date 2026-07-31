const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Definisi Routing Order
router.get('/', orderController.getAllOrders);
router.post('/', orderController.createOrder);

module.exports = router;