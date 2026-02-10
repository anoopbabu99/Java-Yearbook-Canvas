const API_URL = 'http://localhost:8080';
// --- Page API --- (communication with backend endpoints)
export async function fetchAllPages() {
    const res = await fetch(`${API_URL}/pages`);
    if (!res.ok)
        throw new Error('Failed to load pages');
    return res.json();
}
export async function fetchPageDetails(id) {
    const res = await fetch(`${API_URL}/pages?id=${id}`);
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to load page details');
    }
    return res.json();
}
export async function createPage(payload) {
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
