package models;

public class PageElement {
    private int id;
    private int pageId;
    private String type; 
    private int x;
    private int y;
    private int width;
    private int height;
    private String content; // <-- URL or text content

    public PageElement() {}

    public PageElement(String type, int x, int y, int width, int height, String content) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.content = content;
    }

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getPageId() { return pageId; }
    public void setPageId(int pageId) { this.pageId = pageId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public int getX() { return x; }
    public void setX(int x) { this.x = x; }

    public int getY() { return y; }
    public void setY(int y) { this.y = y; }

    public int getWidth() { return width; }
    public void setWidth(int width) { this.width = width; }

    public int getHeight() { return height; }
    public void setHeight(int height) { this.height = height; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}