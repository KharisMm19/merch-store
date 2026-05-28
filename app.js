import { ItemRepository } from './repositories/ItemRepository.js';
import { CartRepository } from './repositories/CartRepository.js';
import { SettingsRepository } from './repositories/SettingsRepository.js';
import { CatalogComponent } from './components/CatalogComponent.js';
import { AdminComponent } from './components/AdminComponent.js';
import { AboutComponent } from './components/AboutComponent.js';
import { AboutEditorComponent } from './components/AboutEditorComponent.js';
import { DetailModal } from './components/DetailModal.js';
import { CartComponent } from './components/CartComponent.js';
import { PaymentModal } from './components/PaymentModal.js';

const DEFAULT_ITEMS = [
    {
        id: 1,
        name: 'Aura Blue Premium T-Shirt',
        price: 149000,
        desc: 'Kaos katun combed 30s premium warna navy royal blue.',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600'
    },
    {
        id: 2,
        name: 'Pink Neon Pastel Hoodie',
        price: 289000,
        desc: 'Hoodie oversized hangat berwarna merah muda estetik.',
        image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600'
    }
];

const DEFAULT_SETTINGS = {
    aboutDescription: 'VibeMerch menghadirkan merchandise berkualitas dengan desain original untuk melengkapi gaya kreatif Anda.'
};

class App {
    constructor() {
        this.repository = new ItemRepository('VIBEMERCH_DATA', DEFAULT_ITEMS);
        this.settings = new SettingsRepository('VIBEMERCH_SETTINGS', DEFAULT_SETTINGS);
        this.cartRepository = new CartRepository('VIBEMERCH_CART');

        this.catalog = new CatalogComponent('catalog-container', {
            onDetail: id => this.showItemDetail(id),
            onAddToCart: (id, quantity) => this.addToCart(id, quantity),
            onCheckout: id => this.buyNow(id)
        });

        this.admin = new AdminComponent(
            {
                formId: 'item-form',
                idInput: 'item-id',
                nameInput: 'item-name',
                priceInput: 'item-price',
                imageInput: 'item-image',
                descInput: 'item-desc',
                formTitle: 'form-title',
                tableBody: 'table-body'
            },
            {
                onSave: itemData => this.saveItem(itemData),
                onEdit: id => this.prepareEdit(id),
                onDelete: id => this.deleteItem(id)
            }
        );

        this.about = new AboutComponent('about', 'about-description');
        this.aboutEditor = new AboutEditorComponent(
            {
                textareaId: 'about-editor',
                saveButtonId: 'about-save'
            },
            {
                onSave: description => this.saveAboutDescription(description)
            }
        );

        this.detailModal = new DetailModal({
            modalId: 'item-detail-modal',
            imageId: 'detail-image',
            nameId: 'detail-name',
            priceId: 'detail-price',
            descId: 'detail-desc',
            callbacks: {
                onClose: () => this.detailModal.hide(),
                onAddToCart: id => this.addToCart(id),
                onBuy: id => this.buyNow(id)
            }
        });

        this.cartComponent = new CartComponent('cart-modal', 'cart-count', {
            onCheckout: () => this.openPaymentModal(),
            onRemove: id => this.removeFromCart(id),
            onIncrease: id => this.changeCartQuantity(id, 1),
            onDecrease: id => this.changeCartQuantity(id, -1)
        });

        this.paymentModal = new PaymentModal('payment-modal', {
            onPay: paymentData => this.processPayment(paymentData)
        });

        this.adminToggle = document.getElementById('admin-toggle');
        this.adminToggle.addEventListener('click', () => this.switchView('admin'));

        this.brandLink = document.getElementById('brand-link');
        this.brandLink.addEventListener('click', () => this.switchView('landing'));

        this.cartToggle = document.getElementById('cart-toggle');
        this.cartToggle.addEventListener('click', () => this.cartComponent.show());
        this.sidebarCartCount = document.getElementById('sidebar-cart-count');

        this.adminMenuButtons = document.querySelectorAll('[data-admin-target]');
        this.adminContent = document.getElementById('admin-content');
        this.adminEmpty = document.getElementById('admin-empty');
        this.itemPanel = document.getElementById('panel-merch');
        this.aboutPanel = document.getElementById('panel-about');
        this.checkoutPanel = document.getElementById('panel-checkout');
        this.checkoutCount = document.getElementById('checkout-item-count');
        this.checkoutTotal = document.getElementById('checkout-total-amount');

        this.adminMenuButtons.forEach(button => {
            button.addEventListener('click', () => this.selectAdminPanel(button.dataset.adminTarget));
        });

        this.checkoutOpenButton = document.getElementById('checkout-open-button');
        if (this.checkoutOpenButton) {
            this.checkoutOpenButton.addEventListener('click', () => this.cartComponent.show());
        }

        this.currentAdminPanel = null;

        this.render();
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    saveItem(itemData) {
        this.repository.save(itemData);
        this.admin.resetForm();
        this.render();
        alert('Data berhasil disimpan!');
    }

    prepareEdit(id) {
        const item = this.repository.findById(id);
        if (!item) return;
        this.admin.populateForm(item);
        this.switchView('admin');
    }

    deleteItem(id) {
        const item = this.repository.findById(id);
        if (!item) return;

        if (!confirm('Yakin ingin menghapus item ini?')) {
            return;
        }

        this.repository.deleteById(id);
        this.render();
    }

    saveAboutDescription(description) {
        if (!description) {
            alert('Deskripsi About Us tidak boleh kosong.');
            return;
        }

        this.settings.update('aboutDescription', description);
        this.about.render(description);
        alert('Deskripsi About Us berhasil diperbarui.');
    }

    showItemDetail(id) {
        const item = this.repository.findById(id);
        const alreadyInCart = this.cartRepository.has(id);
        this.detailModal.render(item, alreadyInCart);
    }

    addToCart(id, quantity = 1) {
        const item = this.repository.findById(id);
        if (!item) return;

        if (this.cartRepository.has(id)) {
            alert(`"${item.name}" sudah ada di keranjang.`);
            return;
        }

        if (this.cartRepository.add(item, quantity)) {
            this.render();
            if (this.detailModal.currentItem && this.detailModal.currentItem.id === id) {
                this.detailModal.render(item, true);
            }
            alert(`"${item.name}" ditambahkan ke keranjang.`);
        }
    }

    removeFromCart(id) {
        const item = this.repository.findById(id);
        this.cartRepository.remove(id);
        this.render();
        if (this.detailModal.currentItem && this.detailModal.currentItem.id === id) {
            this.detailModal.render(item, false);
        }
    }

    buyNow(id) {
        const item = this.repository.findById(id);
        if (!item) return;

        this.paymentModal.render({
            title: item.name,
            totalAmount: item.price
        });
    }

    changeCartQuantity(id, delta) {
        const item = this.repository.findById(id);
        if (!item) return;

        if (delta > 0) {
            this.cartRepository.incrementQuantity(id);
        } else {
            this.cartRepository.decrementQuantity(id);
        }

        this.render();
        if (this.detailModal.currentItem && this.detailModal.currentItem.id === id) {
            const alreadyInCart = this.cartRepository.has(id);
            this.detailModal.render(item, alreadyInCart);
        }
    }

    openPaymentModal() {
        const cartItems = this.cartRepository.getAll();
        if (cartItems.length === 0) {
            alert('Keranjang kosong. Tambahkan produk terlebih dahulu.');
            return;
        }

        this.paymentModal.render({
            title: 'Keranjang Checkout',
            totalAmount: this.cartRepository.getTotalAmount()
        });
    }

    processPayment(paymentData) {
        if (!paymentData.name || !paymentData.email || !paymentData.card) {
            alert('Lengkapi semua data pembayaran.');
            return;
        }

        this.cartRepository.clear();
        this.render();
        this.paymentModal.hide();
        alert(`Pembayaran berhasil. Terima kasih, ${paymentData.name}!`);
    }

    switchView(viewName) {
        const landing = document.getElementById('view-landing');
        const admin = document.getElementById('view-admin');
        const nav = document.getElementById('landing-nav');

        if (viewName === 'admin') {
            landing.classList.add('hidden');
            nav.classList.add('hidden');
            admin.classList.remove('hidden');
        } else {
            admin.classList.add('hidden');
            landing.classList.remove('hidden');
            nav.classList.remove('hidden');
            nav.classList.add('md:flex');
        }

        window.scrollTo(0, 0);
    }

    selectAdminPanel(target) {
        this.currentAdminPanel = target;
        this.adminEmpty.classList.add('hidden');
        this.adminContent.classList.remove('hidden');

        this.itemPanel.classList.add('hidden');
        this.aboutPanel.classList.add('hidden');
        this.checkoutPanel.classList.add('hidden');

        this.adminMenuButtons.forEach(button => {
            button.classList.toggle('bg-blue-50', button.dataset.adminTarget === target);
            button.classList.toggle('text-blue-900', button.dataset.adminTarget === target);
            button.classList.toggle('text-slate-800', button.dataset.adminTarget !== target);
        });

        if (target === 'merch') {
            this.itemPanel.classList.remove('hidden');
        }

        if (target === 'about') {
            this.aboutPanel.classList.remove('hidden');
        }

        if (target === 'checkout') {
            this.checkoutPanel.classList.remove('hidden');
        }

        this.updateCheckoutSummary();
    }

    updateCheckoutSummary() {
        const cartItems = this.cartRepository.getAll();
        const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalAmount = this.cartRepository.getTotalAmount();

        if (this.checkoutCount) {
            this.checkoutCount.innerText = String(totalCount);
        }

        if (this.checkoutTotal) {
            this.checkoutTotal.innerText = this.formatCurrency(totalAmount);
        }
    }

    render() {
        const items = this.repository.getAll();
        const aboutText = this.settings.get('aboutDescription');
        const cartItems = this.cartRepository.getAll();

        this.about.render(aboutText);
        this.aboutEditor.render(aboutText);
        this.catalog.render(items, cartItems);
        this.admin.render(items, amount => this.formatCurrency(amount));
        this.cartComponent.render(cartItems);

        if (this.sidebarCartCount) {
            this.sidebarCartCount.innerText = String(cartItems.reduce((total, item) => total + item.quantity, 0));
        }

        if (this.currentAdminPanel) {
            this.updateCheckoutSummary();
        }
    }
}

window.app = new App();
