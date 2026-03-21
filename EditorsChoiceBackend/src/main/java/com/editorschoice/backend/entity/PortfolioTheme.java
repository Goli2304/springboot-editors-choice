package com.editorschoice.backend.entity;

public class PortfolioTheme {
    private String themeColor;
    private String font;
    private String layout;
    private String background;

    public PortfolioTheme() {}

    public String getThemeColor() { return themeColor; }
    public void setThemeColor(String themeColor) { this.themeColor = themeColor; }

    public String getFont() { return font; }
    public void setFont(String font) { this.font = font; }

    public String getLayout() { return layout; }
    public void setLayout(String layout) { this.layout = layout; }

    public String getBackground() { return background; }
    public void setBackground(String background) { this.background = background; }
}
