import { MerchItem } from '../models/MerchItem.js';

export class ItemRepository {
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
            console.warn('LocalStorage data corrupt, restoring default items.', error);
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
        const index = this.items.findIndex(existing => existing.id === item.id);

        if (index >= 0) {
            this.items[index] = item;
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
