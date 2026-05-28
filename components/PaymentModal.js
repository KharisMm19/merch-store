export class PaymentModal {
    constructor(modalId, callbacks = {}) {
        this.modal = document.getElementById(modalId);
        this.form = this.modal.querySelector('form');
        this.name = this.modal.querySelector('[data-payment-name]');
        this.total = this.modal.querySelector('[data-payment-total]');
        this.callbacks = callbacks;

        this.modal.addEventListener('click', event => this.handleClick(event));
        this.form.addEventListener('submit', event => this.handleSubmit(event));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    render({ title, totalAmount }) {
        this.name.innerText = title;
        this.total.innerText = this.formatCurrency(totalAmount);
        this.modal.classList.remove('hidden');
    }

    hide() {
        this.modal.classList.add('hidden');
    }

    handleClick(event) {
        if (event.target === this.modal || event.target.closest('button[data-action="close"]')) {
            this.hide();
        }
    }

    handleSubmit(event) {
        event.preventDefault();
        const formData = new FormData(this.form);
        const paymentData = {
            name: formData.get('name').trim(),
            email: formData.get('email').trim(),
            card: formData.get('card').trim()
        };

        if (typeof this.callbacks.onPay === 'function') {
            this.callbacks.onPay(paymentData);
        }
    }
}
