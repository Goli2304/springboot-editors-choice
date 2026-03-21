package com.editorschoice.backend.entity;

public class MessageAttachment {
    private String type;
    private String url;
    private String name;
    private String size;

    public MessageAttachment() {}

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
}
