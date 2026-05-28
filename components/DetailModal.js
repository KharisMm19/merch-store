export class DetailModal {
    constructor(config = {}) {
        this.modal = document.getElementById(config.modalId);
        this.image = document.getElementById(config.imageId);
        this.name = document.getElementById(config.nameId);
        this.price = document.getElementById(config.priceId);
        this.desc = document.getElementById(config.descId);
        this.addCartButton = this.modal.querySelector('button[data-action="add-cart"]');
        this.callbacks = config.callbacks || {};
        this.currentItem = null;

        this.modal.addEventListener('click', event => this.handleClick(event));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    render(item, isInCart = false) {
        if (!item) return;

        this.currentItem = item;
        this.image.src = item.image;
        this.image.alt = item.name;
        this.name.innerText = item.name;
        this.price.innerText = this.formatCurrency(item.price);
        this.desc.innerText = item.desc;

        if (this.addCartButton) {
            this.addCartButton.disabled = isInCart;
            this.addCartButton.innerText = isInCart ? 'Sudah di Keranjang' : 'Tambah Keranjang';
            this.addCartButton.classList.toggle('bg-slate-300', isInCart);
            this.addCartButton.classList.toggle('text-slate-500', isInCart);
            this.addCartButton.classList.toggle('cursor-not-allowed', isInCart);
            this.addCartButton.classList.toggle('bg-slate-800', !isInCart);
            this.addCartButton.classList.toggle('hover:bg-slate-900', !isInCart);
        }

        this.modal.classList.remove('hidden');
    }

    hide() {
        this.modal.classList.add('hidden');
    }

    handleClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;

        if (action === 'close-modal' && typeof this.callbacks.onClose === 'function') {
            this.callbacks.onClose();
        }

        if (action === 'add-cart' && typeof this.callbacks.onAddToCart === 'function' && this.currentItem) {
            this.callbacks.onAddToCart(this.currentItem.id);
            return;
        }

        if (action === 'buy-detail' && typeof this.callbacks.onBuy === 'function' && this.currentItem) {
            this.callbacks.onBuy(this.currentItem.id);
        }
    }
}
