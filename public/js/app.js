let cart = [];

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ id: 'ITM-' + Date.now(), name, price, qty: 1 });
    }
    updateCartUI();
    alert(name + ' berhasil ditambahkan ke keranjang!');
}

function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const badge = document.getElementById('cart-badge');
    const totalPriceEl = document.getElementById('cart-total-price');

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (badge) badge.innerText = totalQty;
    if (totalPriceEl) totalPriceEl.innerText = `Rp ${totalPrice.toLocaleString('id-ID')}`;

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `<p class="text-center text-gray-400 text-xs py-8">Keranjang kamu masih kosong.</p>`;
        return;
    }

    container.innerHTML = cart.map((item, index) => `
        <div class="flex justify-between items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <div>
                <h4 class="font-bold text-xs text-gray-900">${item.name}</h4>
                <p class="text-[11px] text-gray-500">Rp ${item.price.toLocaleString('id-ID')} x ${item.qty}</p>
            </div>
            <div class="flex items-center gap-2">
                <span class="font-extrabold text-xs text-amber-950">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</span>
                <button onclick="removeFromCart(${index})" class="text-rose-500 hover:text-rose-700 text-xs font-bold px-2 py-1 cursor-pointer">&times;</button>
            </div>
        </div>
    `).join('');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function toggleCartModal(open) {
    const modal = document.getElementById('cart-modal');
    if (!modal) return;
    if (open) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}

// Checkout Form Submission & Midtrans Integration
document.addEventListener('DOMContentLoaded', () => {
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const customerName = document.getElementById('customer-name').value;
            const orderType = document.getElementById('order-type').value;
            const tableNo = document.getElementById('table-number').value;
            const paymentMethod = document.getElementById('payment-method').value;

            if (cart.length === 0) {
                alert('Keranjang kamu masih kosong!');
                return;
            }

            const payload = {
                customerName,
                orderType,
                tableNo,
                paymentMethod,
                items: cart
            };

            try {
                const response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                if (data.success) {
                    if (data.snapToken && window.snap) {
                        window.snap.pay(data.snapToken, {
                            onSuccess: function(result) {
                                alert('Pembayaran Sukses! Pesanan dikirim ke Bartender.');
                                cart = [];
                                updateCartUI();
                                toggleCartModal(false);
                            },
                            onPending: function(result) {
                                alert('Menunggu pembayaran selesai...');
                                cart = [];
                                updateCartUI();
                                toggleCartModal(false);
                            },
                            onError: function(result) {
                                alert('Pembayaran gagal.');
                            },
                            onClose: function() {
                                alert('Popup pembayaran ditutup.');
                            }
                        });
                    } else {
                        alert('Pesanan Kasir berhasil dikirim ke Bartender!');
                        cart = [];
                        updateCartUI();
                        toggleCartModal(false);
                    }
                } else {
                    alert('Gagal: ' + data.message);
                }
            } catch (error) {
                console.error('Error Checkout:', error);
                alert('Terjadi kesalahan koneksi.');
            }
        });
    }
});