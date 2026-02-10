// Matches the backend PageElement model
export interface PageElement {
    type: 'photo' | 'text';
    x: number;
    y: number;
    width: number;
    height: number;
    content: string;
}


export interface PageSummary {
    id: number;
    title: string;
}


export interface PageDetails {
    id: number;
    title: string;
    created_at: string;
    elements: PageElement[];
}


export interface CreatePagePayload {
    title: string;
    elements: PageElement[];
}