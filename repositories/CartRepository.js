export class CartRepository {
    constructor(storageKey) {
        this.storageKey = storageKey;
        this.items = this.loadCart();
    }

    loadCart() {
        const rawData = localStorage.getItem(this.storageKey);
        if (!rawData) {
            return [];
        }

        try {
            return JSON.parse(rawData);
        } catch (error) {
            console.warn('Cart data invalid, clearing cart.', error);
            return [];
        }
    }

    getAll() {
        return [...this.items];
    }

    has(id) {
        return this.items.some(cartItem => cartItem.id === id);
    }

    add(item, quantity = 1) {
        if (this.has(item.id) || quantity <= 0) {
            return false;
        }

        this.items.push({ ...item, quantity });
        this.persist();
        return true;
    }

    incrementQuantity(id) {
        const item = this.items.find(cartItem => cartItem.id === id);
        if (!item) return false;

        item.quantity += 1;
        this.persist();
        return true;
    }

    decrementQuantity(id) {
        const item = this.items.find(cartItem => cartItem.id === id);
        if (!item) return false;

        if (item.quantity <= 1) {
            this.remove(id);
            return true;
        }

        item.quantity -= 1;
        this.persist();
        return true;
    }

    remove(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.persist();
    }

    clear() {
        this.items = [];
        this.persist();
    }

    getTotalAmount() {
        return this.items.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    persist() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    }
}
