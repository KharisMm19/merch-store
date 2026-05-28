export class MerchItem {
    constructor({ id, name, price, desc, image }) {
        this.id = id || Date.now();
        this.name = name || '';
        this.price = Number(price) || 0;
        this.desc = desc || '';
        this.image = image || '';
    }
}
