export class AboutComponent {
    constructor(sectionId, descriptionId) {
        this.section = document.getElementById(sectionId);
        this.description = document.getElementById(descriptionId);
    }

    render(descriptionText) {
        this.description.innerText = descriptionText;
    }
}
