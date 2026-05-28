export class CartComponent {
    constructor(modalId, countId, actions = {}) {
        this.modal = document.getElementById(modalId);
        this.countElement = document.getElementById(countId);
        this.actions = actions;
        this.body = this.modal.querySelector('[data-cart-body]');
        this.total = this.modal.querySelector('[data-cart-total]');

        this.modal.addEventListener('click', event => this.handleModalClick(event));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    render(items) {
        const count = items.reduce((total, item) => total + item.quantity, 0);
        this.countElement.innerText = String(count);

        if (items.length === 0) {
            this.body.innerHTML = '<p class="text-slate-500">Keranjang kosong.</p>';
            this.total.innerText = this.formatCurrency(0);
            return;
        }

        this.body.innerHTML = items.map(item => `
            <div class="flex flex-col gap-4 py-4 border-b border-slate-100">
                <div class="flex items-center gap-3">
                    <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-2xl object-cover">
                    <div>
                        <p class="font-bold text-slate-900">${item.name}</p>
                        <p class="text-slate-500 text-sm">Harga satuan: ${this.formatCurrency(item.price)}</p>
                    </div>
                </div>
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2 bg-slate-100 rounded-full px-2 py-1">
                        <button type="button" data-action="decrease" data-id="${item.id}" class="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-200">-</button>
                        <span class="px-3 text-sm font-semibold">${item.quantity}</span>
                        <button type="button" data-action="increase" data-id="${item.id}" class="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-200">+</button>
                    </div>
                    <div class="text-right">
                        <p class="font-bold text-blue-600">${this.formatCurrency(item.price * item.quantity)}</p>
                        <button type="button" data-action="remove" data-id="${item.id}" class="text-pink-500 text-xs mt-2 hover:underline">Hapus</button>
                    </div>
                </div>
            </div>
        `).join('');

        this.total.innerText = this.formatCurrency(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
    }

    show() {
        this.modal.classList.remove('hidden');
    }

    hide() {
        this.modal.classList.add('hidden');
    }

    handleModalClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) {
            if (event.target === this.modal) {
                this.hide();
            }
            return;
        }

        const action = button.dataset.action;
        const id = Number(button.dataset.id);

        if (action === 'close') {
            this.hide();
            return;
        }

        if (action === 'checkout' && typeof this.actions.onCheckout === 'function') {
            this.actions.onCheckout();
            return;
        }

        if (action === 'increase' && typeof this.actions.onIncrease === 'function') {
            this.actions.onIncrease(id);
            return;
        }

        if (action === 'decrease' && typeof this.actions.onDecrease === 'function') {
            this.actions.onDecrease(id);
            return;
        }

        if (action === 'remove' && typeof this.actions.onRemove === 'function') {
            this.actions.onRemove(id);
        }
    }
}
