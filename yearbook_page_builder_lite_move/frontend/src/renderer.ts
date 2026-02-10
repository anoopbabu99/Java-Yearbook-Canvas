import { PageElement } from './types.js';

export function renderElementToCanvas(container: HTMLElement, el: PageElement, isActive: boolean = false) {
    let elementNode: HTMLElement;

    if (el.type === 'photo') {
        // Wrap img in a div so we can add the resize handle easily
        const wrapper = document.createElement('div');
        wrapper.classList.add('canvas-item', 'item-photo');
        
        const img = document.createElement('img');
        img.src = el.content;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.draggable = false; // Disable native browser image dragging
        
        wrapper.appendChild(img);
        elementNode = wrapper;
    } else {
        const div = document.createElement('div');
        div.classList.add('canvas-item', 'item-text');
        div.textContent = el.content;
        elementNode = div;
    }

    // Apply Coordinates
    elementNode.style.left = `${el.x}px`;
    elementNode.style.top = `${el.y}px`;
    elementNode.style.width = `${el.width}px`;
    elementNode.style.height = `${el.height}px`;

    // ⭐ NEW: Active State Logic
    if (isActive) {
        elementNode.classList.add('active-drag');
        
        // Add Resize Handle
        const handle = document.createElement('div');
        handle.classList.add('resize-handle');
        // We add a specific ID or class to identify it during mouse events
        handle.dataset.action = 'resize'; 
        elementNode.appendChild(handle);
    }
    
    container.appendChild(elementNode);

    // Auto-size text (only if not resizing currently to save performance, or always)
    if (el.type === 'text') {
        autoSizeText(elementNode);
    }
}

function autoSizeText(element: HTMLElement) {
    // (Keep your existing autoSize logic here)
    let size = Math.min(element.clientHeight, 60); 
    element.style.fontSize = size + 'px';
    element.style.lineHeight = '1.1';
    
    // Simple overflow check
    // Note: Use textContent container if using the wrapper approach for text too, 
    // but for now text is direct div so this works.
    while (element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth) {
        size--;
        element.style.fontSize = size + 'px';
        if (size <= 8) break; 
    }
}