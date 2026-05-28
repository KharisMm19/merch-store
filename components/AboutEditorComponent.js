export class AboutEditorComponent {
    constructor(config = {}, callbacks = {}) {
        this.textarea = document.getElementById(config.textareaId);
        this.saveButton = document.getElementById(config.saveButtonId);
        this.callbacks = callbacks;

        this.saveButton.addEventListener('click', () => this.handleSave());
    }

    handleSave() {
        if (typeof this.callbacks.onSave !== 'function') return;
        this.callbacks.onSave(this.textarea.value.trim());
    }

    render(description) {
        this.textarea.value = description;
    }
}
