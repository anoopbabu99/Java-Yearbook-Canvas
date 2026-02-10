import { createPage } from './api.js';
import { PageElement } from './types.js';
import { renderElementToCanvas } from './renderer.js';

// --- State ---
let fixedElements: PageElement[] = []; // Elements already confirmed
let stagingElement: PageElement | null = null; // The one currently moving

// Dragging State
let isDragging = false;
let isResizing = false;
let dragStartX = 0;
let dragStartY = 0;

// Snapshot of element before drag starts
let initialElX = 0;
let initialElY = 0;
let initialElW = 0;
let initialElH = 0;

document.addEventListener('DOMContentLoaded', () => {
  const btnStage = document.getElementById('btnStageElement') as HTMLButtonElement;
  const btnConfirm = document.getElementById('btnConfirmElement') as HTMLButtonElement;
  const btnCancel = document.getElementById('btnCancelElement') as HTMLButtonElement;
  const btnSave = document.getElementById('btnSavePage') as HTMLButtonElement;
  

  // Button Listeners
  btnStage.addEventListener('click', stageElement);
  btnConfirm.addEventListener('click', confirmElement);
  btnCancel.addEventListener('click', cancelStage);
  btnSave.addEventListener('click', savePageToBackend);
  document.getElementById('btnEditCoords')!.addEventListener('click', toggleManualEdit);

  // Canvas Mouse Interaction
  const canvas = document.getElementById('createCanvas')!;
  
  canvas.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove); // Window to catch fast movements
  window.addEventListener('mouseup', handleMouseUp);
});

// --- 1. Staging Logic ---

function stageElement() {
    const type = (document.getElementById('elType') as HTMLSelectElement).value as 'photo'|'text';
    const content = (document.getElementById('elContent') as HTMLTextAreaElement).value;
    const errDiv = document.getElementById('addError')!;

    if (!content) {
        errDiv.textContent = "Please enter content.";
        return;
    }
    // URL Check
    if (type === 'photo' && !content.startsWith('http')) {
        errDiv.textContent = "Valid URL required for photos.";
        return;
    }

    errDiv.textContent = "";

    // create default element at 100,100 size 200x150
    stagingElement = {
        type,
        x: 100, y: 100,
        width: 200, height: 150,
        content
    };

    toggleFormState(true); // Switch buttons
    updateCoordsDisplay(100, 100, 200, 150);
    renderLivePreview();
}

function confirmElement() {
    if (stagingElement) {
        fixedElements.push(stagingElement);
        stagingElement = null;
        
        // Clear Inputs
        (document.getElementById('elContent') as HTMLTextAreaElement).value = '';
        
        toggleFormState(false); // Reset buttons
        renderLivePreview();
    }
}

function cancelStage() {
    stagingElement = null;
    toggleFormState(false);
    renderLivePreview();
}

function updateCoordsDisplay(x: number, y: number, w: number, h: number) {
    (document.getElementById('inpX') as HTMLInputElement).value = Math.round(x).toString();
    (document.getElementById('inpY') as HTMLInputElement).value = Math.round(y).toString();
    (document.getElementById('inpW') as HTMLInputElement).value = Math.round(w).toString();
    (document.getElementById('inpH') as HTMLInputElement).value = Math.round(h).toString();
}

function toggleManualEdit() {
    if (!stagingElement) return;

    const btn = document.getElementById('btnEditCoords') as HTMLButtonElement;
    const inputs = document.querySelectorAll('#liveCoords input');
    
    // Check if we are currently in "Edit" mode (by checking if inputs are enabled)
    const isEditing = !(document.getElementById('inpX') as HTMLInputElement).disabled;

    if (isEditing) {
        // --- SAVE ACTION ---
        
        // 1. Read values
        let newX = parseInt((document.getElementById('inpX') as HTMLInputElement).value);
        let newY = parseInt((document.getElementById('inpY') as HTMLInputElement).value);
        let newW = parseInt((document.getElementById('inpW') as HTMLInputElement).value);
        let newH = parseInt((document.getElementById('inpH') as HTMLInputElement).value);

        // 2. Validate/Clamp (Don't let them type crazy numbers)
        if (isNaN(newX)) newX = stagingElement.x;
        if (isNaN(newY)) newY = stagingElement.y;
        if (isNaN(newW)) newW = stagingElement.width;
        if (isNaN(newH)) newH = stagingElement.height;

        // Constraint: Keep inside canvas (600x800)
        newW = Math.max(20, Math.min(newW, 600 - newX));
        newH = Math.max(20, Math.min(newH, 800 - newY));
        newX = Math.max(0, Math.min(newX, 600 - newW));
        newY = Math.max(0, Math.min(newY, 800 - newH));

        // 3. Apply to Staging Element
        stagingElement.x = newX;
        stagingElement.y = newY;
        stagingElement.width = newW;
        stagingElement.height = newH;

        // 4. Update UI
        renderLivePreview();
        updateCoordsDisplay(newX, newY, newW, newH); // Refresh inputs with clamped values

        // 5. Lock inputs & Change Button Text
        inputs.forEach(el => (el as HTMLInputElement).disabled = true);
        btn.textContent = "Edit";
        btn.classList.remove('btn-success');
        btn.style.backgroundColor = ''; // Reset color
        
    } else {
        // --- EDIT ACTION ---
        
        // 1. Unlock inputs
        inputs.forEach(el => (el as HTMLInputElement).disabled = false);
        
        // 2. Change Button Text
        btn.textContent = "Save";
        btn.classList.add('btn-success'); // Make it green
        btn.style.backgroundColor = '#27ae60'; 
    }
}

function toggleFormState(isStaging: boolean) {
    const btnStage = document.getElementById('btnStageElement')!;
    const stageControls = document.getElementById('stageControls')!;
    const liveCoords = document.getElementById('liveCoords')!; // ⭐ Get the box
    const inputs = document.querySelectorAll('#elType, #elContent');

    if (isStaging) {
        btnStage.style.display = 'none';
        stageControls.style.display = 'block';
        liveCoords.style.display = 'block'; // ⭐ Show it
        inputs.forEach(el => (el as HTMLInputElement).disabled = true);
    } else {
        btnStage.style.display = 'block';
        stageControls.style.display = 'none';
        liveCoords.style.display = 'none'; // ⭐ Hide it
        inputs.forEach(el => (el as HTMLInputElement).disabled = false);
    }
}

// --- 2. Mouse Interaction Logic ---

function handleMouseDown(e: MouseEvent) {
    if (!stagingElement) return;

    const target = e.target as HTMLElement;
    
    // Check if we clicked the Resize Handle
    if (target.dataset.action === 'resize') {
        isResizing = true;
    } 
    // Check if we clicked the Active Element (or its children)
    else if (target.closest('.active-drag')) {
        isDragging = true;
    } else {
        return;
    }

    // Capture starting positions
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    initialElX = stagingElement.x;
    initialElY = stagingElement.y;
    initialElW = stagingElement.width;
    initialElH = stagingElement.height;
}

function handleMouseMove(e: MouseEvent) {
    if (!stagingElement) return;

    if (isDragging) {
        e.preventDefault();
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;

        let newX = initialElX + dx;
        let newY = initialElY + dy;

        // Boundaries (Canvas is 600x800)
        // Ensure element stays inside
        newX = Math.max(0, Math.min(newX, 600 - stagingElement.width));
        newY = Math.max(0, Math.min(newY, 800 - stagingElement.height));

        stagingElement.x = newX;
        stagingElement.y = newY;
        updateCoordsDisplay(stagingElement.x, stagingElement.y, stagingElement.width, stagingElement.height);
        
        renderLivePreview();
    } 
    else if (isResizing) {
        e.preventDefault();
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;

        let newW = initialElW + dx;
        let newH = initialElH + dy;

        // Min Size constraints
        newW = Math.max(50, newW);
        newH = Math.max(20, newH);

        // Max Boundary constraint (don't resize past canvas edge)
        if (stagingElement.x + newW > 600) newW = 600 - stagingElement.x;
        if (stagingElement.y + newH > 800) newH = 800 - stagingElement.y;

        stagingElement.width = newW;
        stagingElement.height = newH;
        updateCoordsDisplay(stagingElement.x, stagingElement.y, stagingElement.width, stagingElement.height);

        renderLivePreview();
    }
}

function handleMouseUp() {
    isDragging = false;
    isResizing = false;
}

// --- 3. Rendering ---

function renderLivePreview() {
    const canvas = document.getElementById('createCanvas')!;
    canvas.innerHTML = '';
    
    // 1. Render Fixed Elements (Static)
    fixedElements.forEach(el => {
        renderElementToCanvas(canvas, el, false);
    });

    // 2. Render Staging Element (Active/Interactive)
    if (stagingElement) {
        renderElementToCanvas(canvas, stagingElement, true);
    }
}

// --- 4. Saving ---

async function savePageToBackend() {
    const titleInput = document.getElementById('pageTitleInput') as HTMLInputElement;
    const msg = document.getElementById('saveMsg')!;

    if (stagingElement) {
        alert("You have an active element not yet fixed to the page. Please click 'Fix to Page' or 'Cancel'.");
        return;
    }

    if (!titleInput.value || fixedElements.length === 0) {
        alert("Please enter a title and add at least one element.");
        return;
    }

    msg.textContent = "Saving...";
    try {
        const res = await createPage({ 
            title: titleInput.value, 
            elements: fixedElements 
        });
        
        msg.textContent = `Page Saved! ID: ${res.id}`;
        
        // Reset
        titleInput.value = '';
        fixedElements = [];
        renderLivePreview();
        
        setTimeout(() => msg.textContent = '', 3000);
    } catch (e: any) {
        msg.textContent = "Error saving page.";
        alert(e.message);
    }
}