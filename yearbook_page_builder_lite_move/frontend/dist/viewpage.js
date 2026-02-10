import { fetchAllPages, fetchPageDetails } from './api.js';
import { renderElementToCanvas } from './renderer.js';
document.addEventListener('DOMContentLoaded', () => {
    const btnLoad = document.getElementById('btnLoadPage');
    const dropdown = document.getElementById('pageSelectDropdown');
    loadPageDropdown();
    // Reload the list (fresh data, no need to reload webpage!)
    dropdown.addEventListener('mousedown', () => {
        loadPageDropdown();
    });
    btnLoad.addEventListener('click', async () => {
        const pageId = dropdown.value;
        if (!pageId)
            return;
        await renderPageCanvas(parseInt(pageId));
    });
});
async function loadPageDropdown() {
    try {
        const pages = await fetchAllPages();
        const dropdown = document.getElementById('pageSelectDropdown');
        const currentSelection = dropdown.value;
        dropdown.innerHTML = '<option value="">-- Select a Page --</option>';
        pages.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id.toString();
            opt.textContent = `${p.title} (ID: ${p.id})`;
            dropdown.appendChild(opt);
        });
        if (currentSelection) {
            dropdown.value = currentSelection;
        }
    }
    catch (e) {
        console.error(e);
    }
}
async function renderPageCanvas(pageId) {
    const canvas = document.getElementById('pageCanvas');
    const metaDiv = document.getElementById('pageMeta');
    canvas.innerHTML = 'Loading...';
    metaDiv.textContent = '';
    try {
        const data = await fetchPageDetails(pageId);
        canvas.innerHTML = '';
        if (data.created_at) {
            const dateObj = new Date(data.created_at);
            metaDiv.textContent = `Last edit: ${dateObj.toLocaleString('en-US')}`;
        }
        if (data.elements) {
            data.elements.forEach(el => {
                renderElementToCanvas(canvas, el);
            });
        }
        else {
            canvas.innerHTML = '<i>Page is empty</i>';
        }
    }
    catch (e) {
        canvas.textContent = "Error loading page.";
        console.error(e);
    }
}
