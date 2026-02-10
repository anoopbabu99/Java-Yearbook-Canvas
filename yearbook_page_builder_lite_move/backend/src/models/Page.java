package models;

import java.util.List;

public class Page {
    private int id;
    private String title;
    private String createdAt;
    private List<PageElement> elements; 

    
    public Page() {}

    public Page(int id, String title, String createdAt) {
        this.id = id;
        this.title = title;
        this.createdAt = createdAt;
    }

    public Page(String title, List<PageElement> elements) {
        this.title = title;
        this.elements = elements;
    }

    
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public List<PageElement> getElements() { return elements; }
    public void setElements(List<PageElement> elements) { this.elements = elements; }
}