package com.editorschoice.backend.entity;

public class PortfolioStats {
    private int views;
    private int saves;
    private int projectsCount;

    public PortfolioStats() {}

    public int getViews() { return views; }
    public void setViews(int views) { this.views = views; }

    public int getSaves() { return saves; }
    public void setSaves(int saves) { this.saves = saves; }

    public int getProjectsCount() { return projectsCount; }
    public void setProjectsCount(int projectsCount) { this.projectsCount = projectsCount; }
}
