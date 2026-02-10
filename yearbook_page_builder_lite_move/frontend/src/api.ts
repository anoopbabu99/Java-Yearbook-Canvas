import { PageSummary, PageDetails, CreatePagePayload } from './types.js';

const API_URL = 'http://localhost:8080';

// --- Page API --- (communication with backend endpoints)

export async function fetchAllPages(): Promise<PageSummary[]> { // GET /pages
    const res = await fetch(`${API_URL}/pages`);
    if (!res.ok) throw new Error('Failed to load pages');
    return res.json();
}

export async function fetchPageDetails(id: number): Promise<PageDetails> {// GET /pages/{id}
    const res = await fetch(`${API_URL}/pages?id=${id}`);
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to load page details');
    }
    return res.json();
}

export async function createPage(payload: CreatePagePayload): Promise<{ id: number, message: string }> { //  POST /pages
    const res = await fetch(`${API_URL}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save page');
    }
    return res.json();
}