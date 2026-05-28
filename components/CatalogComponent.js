export class CatalogComponent {
    constructor(containerId, actions = {}) {
        this.container = document.getElementById(containerId);
        this.actions = actions;
        this.quantities = {};
        this.items = [];
        this.cartItems = [];
        this.container.addEventListener('click', event => this.handleAction(event));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    render(items, cartItems = []) {
        this.items = items;
        this.cartItems = cartItems;
        const cartMap = new Map(cartItems.map(cartItem => [cartItem.id, cartItem.quantity]));

        if (items.length === 0) {
            this.container.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500">Belum ada merchandise.</div>';
            return;
        }

        this.container.innerHTML = items.map(item => {
            const alreadyInCart = cartMap.has(item.id);
            const quantity = alreadyInCart ? cartMap.get(item.id) : (this.quantities[item.id] || 1);
            const addButtonClass = alreadyInCart
                ? 'w-full py-3 bg-slate-300 text-slate-500 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed'
                : 'w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2';
            const addButtonDisabled = alreadyInCart ? 'disabled' : '';
            const addButtonText = alreadyInCart ? 'Sudah di Keranjang' : 'Tambah Keranjang';
            const quantityControlClass = alreadyInCart ? 'opacity-50 pointer-events-none' : '';

            return `
            <div class="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col">
                <div class="aspect-square bg-slate-100 overflow-hidden relative">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <div class="absolute top-4 right-4 bg-white/90 px-3 py-1 rounded-xl shadow font-black text-blue-600 text-sm">
                        ${this.formatCurrency(item.price)}
                    </div>
                </div>
                <div class="p-6 flex flex-col flex-grow">
                    <h3 class="font-bold text-lg mb-2">${item.name}</h3>
                    <p class="text-sm text-slate-500 mb-4 flex-grow">${item.desc}</p>
                    <div class="flex items-center justify-between gap-3 mb-4 ${quantityControlClass}">
                        <div class="flex items-center rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                            <button type="button" class="px-3 py-2 text-slate-700 hover:bg-slate-200" data-action="quantity-decrease" data-id="${item.id}">-</button>
                            <span class="px-4 text-sm font-semibold">${quantity}</span>
                            <button type="button" class="px-3 py-2 text-slate-700 hover:bg-slate-200" data-action="quantity-increase" data-id="${item.id}">+</button>
                        </div>
                        <span class="text-sm text-slate-500">Qty</span>
                    </div>
                    <div class="grid gap-3">
                        <button type="button" class="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition" data-action="detail" data-id="${item.id}">
                            <i class="fa-solid fa-circle-info mr-2"></i> Lihat Detail
                        </button>
                        <button type="button" class="${addButtonClass}" data-action="add-cart" data-id="${item.id}" ${addButtonDisabled}>
                            <i class="fa-solid fa-cart-plus"></i> ${addButtonText}
                        </button>
                        <button type="button" class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2" data-action="checkout" data-id="${item.id}">
                            <i class="fa-solid fa-credit-card"></i> Beli
                        </button>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    handleAction(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;
        const id = Number(button.dataset.id);

        if (action === 'detail' && typeof this.actions.onDetail === 'function') {
            this.actions.onDetail(id);
            return;
        }

        if (action === 'quantity-decrease') {
            this.updateQuantity(id, -1);
            return;
        }

        if (action === 'quantity-increase') {
            this.updateQuantity(id, 1);
            return;
        }

        if (action === 'add-cart' && typeof this.actions.onAddToCart === 'function') {
            const quantity = this.quantities[id] || 1;
            this.actions.onAddToCart(id, quantity);
            return;
        }

        if (action === 'checkout' && typeof this.actions.onCheckout === 'function') {
            this.actions.onCheckout(id);
        }
    }

    updateQuantity(id, delta) {
        const item = this.items.find(item => item.id === id);
        if (!item) return;

        const current = this.quantities[id] || 1;
        const next = Math.max(1, current + delta);
        this.quantities[id] = next;
        this.render(this.items, this.cartItems);
    }
}
