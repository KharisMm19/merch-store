export class AdminComponent {
    constructor(config = {}, callbacks = {}) {
        this.form = document.getElementById(config.formId);
        this.idInput = document.getElementById(config.idInput);
        this.nameInput = document.getElementById(config.nameInput);
        this.priceInput = document.getElementById(config.priceInput);
        this.imageInput = document.getElementById(config.imageInput);
        this.descInput = document.getElementById(config.descInput);
        this.formTitle = document.getElementById(config.formTitle);
        this.tableBody = document.getElementById(config.tableBody);
        this.callbacks = callbacks;

        this.form.addEventListener('submit', event => this.handleSubmit(event));
        this.form.addEventListener('click', event => this.handleFormClick(event));
        this.tableBody.addEventListener('click', event => this.handleTableClick(event));
    }

    handleFormClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;

        if (action === 'cancel') {
            this.resetForm();
        }
    }

    handleSubmit(event) {
        event.preventDefault();

        const itemData = {
            id: this.idInput.value ? Number(this.idInput.value) : Date.now(),
            name: this.nameInput.value.trim(),
            price: Number(this.priceInput.value),
            image: this.imageInput.value.trim(),
            desc: this.descInput.value.trim()
        };

        if (typeof this.callbacks.onSave === 'function') {
            this.callbacks.onSave(itemData);
        }
    }

    handleTableClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;
        const id = Number(button.dataset.id);

        if (action === 'edit' && typeof this.callbacks.onEdit === 'function') {
            this.callbacks.onEdit(id);
            return;
        }

        if (action === 'delete' && typeof this.callbacks.onDelete === 'function') {
            this.callbacks.onDelete(id);
        }
    }

    render(items, formatCurrency) {
        if (items.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="3" class="py-6 text-center text-slate-400">Tabel kosong</td></tr>';
            return;
        }

        this.tableBody.innerHTML = items.map(item => `
            <tr class="hover:bg-slate-50 group border-b border-slate-100">
                <td class="py-4">
                    <div class="flex items-center space-x-3">
                        <img src="${item.image}" alt="${item.name}" class="w-10 h-10 rounded-lg object-cover bg-slate-100 border">
                        <span class="font-bold text-slate-800">${item.name}</span>
                    </div>
                </td>
                <td class="py-4 font-mono font-bold text-blue-800">${formatCurrency(item.price)}</td>
                <td class="py-4 text-right">
                    <button type="button" class="text-blue-500 hover:bg-blue-50 p-2 rounded-lg" data-action="edit" data-id="${item.id}"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" class="text-pink-500 hover:bg-pink-50 p-2 rounded-lg ml-1" data-action="delete" data-id="${item.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }

    populateForm(item) {
        if (!item) return;

        this.idInput.value = item.id;
        this.nameInput.value = item.name;
        this.priceInput.value = item.price;
        this.imageInput.value = item.image;
        this.descInput.value = item.desc;
        this.formTitle.innerText = 'Edit Merchandise';
    }

    resetForm() {
        this.form.reset();
        this.idInput.value = '';
        this.formTitle.innerText = 'Tambah Item Baru';
    }
}
