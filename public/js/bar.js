// ==========================================
// KENCANA CAFE - DASHBOARD BARTENDER SCRIPT
// ==========================================

let lastOrderCount = 0;

// FUNGSI NOTIFIKASI SUARA (BEEPER / DING IN-BROWSER)
function playOrderSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        // Nada Pertama
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
        gain1.gain.setValueAtTime(0.3, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.4);

        // Nada Kedua
        setTimeout(() => {
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(987.77, ctx.currentTime);
            gain2.gain.setValueAtTime(0.4, ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start();
            osc2.stop(ctx.currentTime + 0.6);
        }, 150);
    } catch (e) {
        console.warn('Audio Context belum diaktifkan user.');
    }
}

function enableAudio() {
    playOrderSound();
    const btnStatus = document.getElementById('audio-status');
    const btnIcon = document.getElementById('audio-icon');
    if (btnStatus) btnStatus.innerText = 'Suara Aktif ✓';
    if (btnIcon) btnIcon.innerText = '🔊';
}

// 1. AMBIL PESANAN & STATISTIK DARI SERVER
async function fetchOrders() {
    try {
        const response = await fetch('/api/orders');
        const data = await response.json();

        if (data.success || Array.isArray(data)) {
            // Tangani fleksibel jika backend balikannya array atau objek { stats, orders }
            const ordersList = data.orders || (Array.isArray(data) ? data : []);

            // Cek jika ada pesanan baru masuk -> Bunyikan Suara!
            if (ordersList.length > lastOrderCount && lastOrderCount !== 0) {
                playOrderSound();
            }
            lastOrderCount = ordersList.length;

            // Hitung & Update Statistik Kartu Atas
            calculateAndUpdateStats(ordersList, data.stats);
            renderBartenderOrders(ordersList);
        }
    } catch (error) {
        console.error('[BARTENDER ERROR] Gagal fetch orders:', error);
    }
}

// 2. HITUNG & UPDATE STATISTIK KARTU ATAS (CLIENT-SIDE CALCULATOR)
function calculateAndUpdateStats(orders, serverStats) {
    let totalRevenue = 0;
    let pendingCount = 0;
    let completedCount = 0;
    let totalOrders = orders.length;

    if (serverStats) {
        totalRevenue = serverStats.totalRevenue;
        pendingCount = serverStats.pendingOrders;
        completedCount = serverStats.completedOrders;
        totalOrders = serverStats.totalOrders;
    } else {
        // Kalkulasi Mandiri jika Server belum kirim stats
        orders.forEach(o => {
            const status = (o.status || '').toLowerCase();
            if (status === 'selesai') {
                totalRevenue += (o.totalAmount || 0);
                completedCount++;
            } else if (status === 'diproses' || status === 'pending' || status === '') {
                pendingCount++;
            }
        });
    }

    const revEl = document.getElementById('stat-revenue');
    const pendEl = document.getElementById('stat-pending');
    const compEl = document.getElementById('stat-completed');
    const totEl = document.getElementById('stat-total');
    const badgeEl = document.getElementById('order-count-badge');

    if (revEl) revEl.innerText = `Rp ${totalRevenue.toLocaleString('id-ID')}`;
    if (pendEl) pendEl.innerText = pendingCount;
    if (compEl) compEl.innerText = completedCount;
    if (totEl) totEl.innerText = totalOrders;
    if (badgeEl) badgeEl.innerText = pendingCount;
}

// 3. RENDER CARD PESANAN
function renderBartenderOrders(orders) {
    const container = document.getElementById('orders-container');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-16 text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                <p class="text-4xl mb-3">☕</p>
                <p class="font-semibold text-sm">Belum ada pesanan masuk saat ini.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    orders.forEach(order => {
        const card = document.createElement('div');
        const statusLower = (order.status || 'diproses').toLowerCase();
        const isCompleted = statusLower === 'selesai';
        const isCanceled = statusLower === 'dibatalkan';

        let badgeStyle = 'bg-amber-100 text-amber-900 border-amber-300';
        if (isCompleted) badgeStyle = 'bg-emerald-100 text-emerald-800 border-emerald-300';
        if (isCanceled) badgeStyle = 'bg-rose-100 text-rose-800 border-rose-300';

        const itemsHTML = (order.items || []).map(item => `
            <li class="flex justify-between items-center text-xs py-1.5 border-b border-gray-100/80">
                <span class="font-semibold text-gray-800">${item.name} <span class="text-amber-900 font-extrabold">x${item.qty}</span></span>
                <span class="text-gray-500 font-medium">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</span>
            </li>
        `).join('');

        card.className = `bg-white rounded-3xl p-5 shadow-sm border ${isCompleted || isCanceled ? 'opacity-65 border-gray-200' : 'border-amber-900/15 ring-1 ring-amber-900/5'} flex flex-col justify-between transition hover:shadow-md`;

        card.innerHTML = `
            <div>
                <!-- Header -->
                <div class="flex justify-between items-start pb-3 border-b border-gray-100 mb-3">
                    <div>
                        <span class="text-[10px] font-bold text-gray-400 tracking-wider block">${order.id || 'ORD'} • ${order.createdAt || ''}</span>
                        <h3 class="font-bold text-gray-900 text-sm mt-0.5">${order.customerName || 'Pelanggan'} <span class="text-xs font-semibold text-amber-800">(${order.orderType || 'Dine In'})</span></h3>
                    </div>
                    <span class="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${badgeStyle}">
                        ${order.status || 'Diproses'}
                    </span>
                </div>

                <!-- Info Meja & Pembayaran -->
                <div class="flex justify-between text-[11px] bg-amber-50/70 px-3 py-2 rounded-xl mb-3 text-amber-950 font-medium border border-amber-100">
                    <span>Meja: <strong class="text-amber-900">${order.tableNo || '-'}</strong></span>
                    <span>Bayar: <strong class="text-amber-900">${order.paymentMethod || 'QRIS'}</strong></span>
                </div>

                <!-- Daftar Pesanan -->
                <ul class="mb-4 space-y-0.5">
                    ${itemsHTML}
                </ul>
            </div>

            <!-- Footer Card -->
            <div class="pt-3 border-t border-gray-100">
                <div class="flex justify-between items-center mb-3">
                    <span class="text-xs text-gray-500 font-medium">Total Tagihan</span>
                    <span class="font-extrabold text-amber-950 text-base">Rp ${(order.totalAmount || 0).toLocaleString('id-ID')}</span>
                </div>

                ${!isCompleted && !isCanceled ? `
                    <div class="grid grid-cols-2 gap-2">
                        <button onclick="updateOrderStatus('${order.id}', 'Dibatalkan')" class="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs py-2.5 rounded-xl transition cursor-pointer">
                            Batalkan
                        </button>
                        <button onclick="updateOrderStatus('${order.id}', 'Selesai')" class="bg-amber-900 hover:bg-amber-950 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer shadow-sm">
                            Selesai ✓
                        </button>
                    </div>
                ` : `
                    <div class="text-center text-[11px] font-semibold text-gray-400 py-1.5 bg-gray-50 rounded-xl">
                        Status: ${order.status}
                    </div>
                `}
            </div>
        `;

        container.appendChild(card);
    });
}

// 4. UPDATE STATUS PESANAN
async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });

        const result = await response.json();
        if (result.success) {
            fetchOrders();
        }
    } catch (error) {
        console.error('[BARTENDER ERROR]', error);
    }
}

// AUTO SYNC
document.addEventListener('DOMContentLoaded', () => {
    fetchOrders();
    setInterval(fetchOrders, 3000);
});