export class SettingsRepository {
    constructor(storageKey, defaultSettings = {}) {
        this.storageKey = storageKey;
        this.settings = this.loadSettings(defaultSettings);
    }

    loadSettings(defaultSettings) {
        const rawData = localStorage.getItem(this.storageKey);
        if (!rawData) {
            return defaultSettings;
        }

        try {
            return JSON.parse(rawData);
        } catch (error) {
            console.warn('Settings data invalid, restoring defaults.', error);
            return defaultSettings;
        }
    }

    get(key) {
        return this.settings[key];
    }

    update(key, value) {
        this.settings[key] = value;
        this.persist();
    }

    persist() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
    }
}
