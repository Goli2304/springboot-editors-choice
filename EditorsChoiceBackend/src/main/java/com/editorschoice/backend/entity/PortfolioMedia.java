package com.editorschoice.backend.entity;

public class PortfolioMedia {
    private String id;
    private String preview;
    private String type;
    private String title;

    public PortfolioMedia() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPreview() { return preview; }
    public void setPreview(String preview) { this.preview = preview; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
}
