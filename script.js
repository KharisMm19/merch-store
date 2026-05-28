const STORAGE_KEY = 'VIBEMERCH_DATA';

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

class MerchItem {
    constructor({ id, name, price, desc, image }) {
        this.id = id || Date.now();
        this.name = name;
        this.price = Number(price) || 0;
        this.desc = desc;
        this.image = image;
    }
}

class ItemRepository {
    constructor(storageKey, defaultItems) {
        this.storageKey = storageKey;
        this.defaultItems = defaultItems;
        this.items = this.loadItems();
    }

    loadItems() {
        const rawData = localStorage.getItem(this.storageKey);
        if (!rawData) {
            return this.defaultItems.map(item => new MerchItem(item));
        }

        try {
            const parsed = JSON.parse(rawData);
            return parsed.map(item => new MerchItem(item));
        } catch (error) {
            console.warn('Data localStorage rusak, memulihkan default.', error);
            return this.defaultItems.map(item => new MerchItem(item));
        }
    }

    getAll() {
        return [...this.items];
    }

    findById(id) {
        return this.items.find(item => item.id === id);
    }

    save(itemData) {
        const item = new MerchItem(itemData);
        const existingIndex = this.items.findIndex(existing => existing.id === item.id);

        if (existingIndex >= 0) {
            this.items[existingIndex] = item;
        } else {
            this.items.unshift(item);
        }

        this.persist();
        return item;
    }

    deleteById(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.persist();
    }

    persist() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    }
}

class UiRenderer {
    constructor({ catalogContainer, tableBody, detailModal, modalImage, modalName, modalPrice, modalDesc }) {
        this.catalogContainer = document.getElementById(catalogContainer);
        this.tableBody = document.getElementById(tableBody);
        this.detailModal = document.getElementById(detailModal);
        this.modalImage = document.getElementById(modalImage);
        this.modalName = document.getElementById(modalName);
        this.modalPrice = document.getElementById(modalPrice);
        this.modalDesc = document.getElementById(modalDesc);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    renderCatalog(items) {
        if (items.length === 0) {
            this.catalogContainer.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500">Belum ada merchandise.</div>';
            return;
        }

        this.catalogContainer.innerHTML = items.map(item => `
            <div class="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col">
                <div class="aspect-square bg-slate-100 overflow-hidden relative">
                    <img src="${item.image}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="${item.name}">
                    <div class="absolute top-4 right-4 bg-white/90 px-3 py-1 rounded-xl shadow font-black text-blue-600 text-sm">
                        ${this.formatCurrency(item.price)}
                    </div>
                </div>
                <div class="p-6 flex flex-col flex-grow">
                    <h3 class="font-bold text-lg mb-2">${item.name}</h3>
                    <p class="text-sm text-slate-500 mb-6 flex-grow">${item.desc}</p>
                    <div class="grid gap-3">
                        <button type="button" data-action="show-detail" data-id="${item.id}" class="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition">
                            <i class="fa-solid fa-circle-info mr-2"></i> Lihat Detail
                        </button>
                        <button type="button" data-action="checkout" data-id="${item.id}" class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2">
                            <i class="fa-solid fa-cart-shopping"></i> Beli
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderTable(items) {
        if (items.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="3" class="py-6 text-center text-slate-400">Tabel kosong</td></tr>';
            return;
        }

        this.tableBody.innerHTML = items.map(item => `
            <tr class="hover:bg-slate-50 group border-b border-slate-100">
                <td class="py-4">
                    <div class="flex items-center space-x-3">
                        <img src="${item.image}" class="w-10 h-10 rounded-lg object-cover bg-slate-100 border" alt="${item.name}">
                        <span class="font-bold text-slate-800">${item.name}</span>
                    </div>
                </td>
                <td class="py-4 font-mono font-bold text-blue-800">${this.formatCurrency(item.price)}</td>
                <td class="py-4 text-right">
                    <button type="button" data-action="edit-item" data-id="${item.id}" class="text-blue-500 hover:bg-blue-50 p-2 rounded-lg"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" data-action="delete-item" data-id="${item.id}" class="text-pink-500 hover:bg-pink-50 p-2 rounded-lg ml-1"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }

    renderModal(item) {
        if (!item) return;

        this.modalImage.src = item.image;
        this.modalImage.alt = item.name;
        this.modalName.innerText = item.name;
        this.modalPrice.innerText = this.formatCurrency(item.price);
        this.modalDesc.innerText = item.desc;
        this.detailModal.classList.remove('hidden');
    }

    hideModal() {
        this.detailModal.classList.add('hidden');
    }
}

class App {
    constructor() {
        this.repository = new ItemRepository(STORAGE_KEY, DEFAULT_ITEMS);
        this.renderer = new UiRenderer({
            catalogContainer: 'catalog-container',
            tableBody: 'table-body',
            detailModal: 'item-detail-modal',
            modalImage: 'detail-image',
            modalName: 'detail-name',
            modalPrice: 'detail-price',
            modalDesc: 'detail-desc'
        });
        this.cacheElements();
        this.bindEvents();
        this.render();
    }

    cacheElements() {
        this.form = document.getElementById('item-form');
        this.idInput = document.getElementById('item-id');
        this.nameInput = document.getElementById('item-name');
        this.priceInput = document.getElementById('item-price');
        this.imageInput = document.getElementById('item-image');
        this.descInput = document.getElementById('item-desc');
        this.formTitle = document.getElementById('form-title');
        this.catalogContainer = document.getElementById('catalog-container');
        this.tableBody = document.getElementById('table-body');
        this.adminView = document.getElementById('view-admin');
        this.landingView = document.getElementById('view-landing');
        this.landingNav = document.getElementById('landing-nav');
        this.adminButton = document.getElementById('admin-toggle');
        this.detailModal = document.getElementById('item-detail-modal');
    }

    bindEvents() {
        this.form.addEventListener('submit', event => this.handleFormSubmit(event));
        this.catalogContainer.addEventListener('click', event => this.handleCatalogClick(event));
        this.tableBody.addEventListener('click', event => this.handleTableClick(event));
        this.adminButton.addEventListener('click', () => this.switchView('admin'));
        this.detailModal.addEventListener('click', event => this.handleModalClick(event));
    }

    handleFormSubmit(event) {
        event.preventDefault();

        const itemData = {
            id: this.idInput.value ? Number(this.idInput.value) : Date.now(),
            name: this.nameInput.value.trim(),
            price: Number(this.priceInput.value),
            image: this.imageInput.value.trim(),
            desc: this.descInput.value.trim()
        };

        this.repository.save(itemData);
        this.resetForm();
        this.render();
        alert('Data berhasil disimpan!');
    }

    handleCatalogClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const id = Number(button.dataset.id);

        if (button.dataset.action === 'show-detail') {
            this.showItemDetail(id);
            return;
        }

        if (button.dataset.action === 'checkout') {
            const item = this.repository.findById(id);
            if (item) {
                alert(`Checkout Item: ${item.name}`);
            }
        }
    }

    handleTableClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const id = Number(button.dataset.id);

        if (button.dataset.action === 'edit-item') {
            this.populateFormForEdit(id);
            this.switchView('admin');
            return;
        }

        if (button.dataset.action === 'delete-item') {
            this.deleteItem(id);
        }
    }

    handleModalClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        if (button.dataset.action === 'close-modal') {
            this.renderer.hideModal();
            return;
        }

        if (button.dataset.action === 'buy-detail') {
            const itemName = this.renderer.modalName.innerText;
            alert(`Checkout Item: ${itemName}`);
        }
    }

    showItemDetail(id) {
        const item = this.repository.findById(id);
        if (!item) return;
        this.renderer.renderModal(item);
    }

    populateFormForEdit(id) {
        const item = this.repository.findById(id);
        if (!item) return;

        this.idInput.value = item.id;
        this.nameInput.value = item.name;
        this.priceInput.value = item.price;
        this.imageInput.value = item.image;
        this.descInput.value = item.desc;
        this.formTitle.innerText = 'Edit Merchandise';
    }

    deleteItem(id) {
        const item = this.repository.findById(id);
        if (!item) return;

        const confirmed = confirm('Yakin ingin menghapus item ini?');
        if (!confirmed) return;

        this.repository.deleteById(id);
        this.render();
    }

    resetForm() {
        this.form.reset();
        this.idInput.value = '';
        this.formTitle.innerText = 'Tambah Item Baru';
    }

    switchView(viewName) {
        if (viewName === 'admin') {
            this.landingView.classList.add('hidden');
            this.landingNav.classList.add('hidden');
            this.adminView.classList.remove('hidden');
        } else {
            this.adminView.classList.add('hidden');
            this.landingView.classList.remove('hidden');
            this.landingNav.classList.remove('hidden');
            this.landingNav.classList.add('md:flex');
        }

        window.scrollTo(0, 0);
    }

    render() {
        const items = this.repository.getAll();
        this.renderer.renderCatalog(items);
        this.renderer.renderTable(items);
    }
}

window.app = new App();