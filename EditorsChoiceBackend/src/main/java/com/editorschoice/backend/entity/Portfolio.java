package com.editorschoice.backend.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "portfolios")
public class Portfolio {
    @Id
    private String id;
    private String userId;
    
    private PortfolioBasicInfo basicInfo;
    private String about;
    private List<String> skills;
    private List<PortfolioMedia> media;
    private PortfolioStats stats;
    private boolean availability;
    private PortfolioTheme theme;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Portfolio() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public PortfolioBasicInfo getBasicInfo() { return basicInfo; }
    public void setBasicInfo(PortfolioBasicInfo basicInfo) { this.basicInfo = basicInfo; }

    public String getAbout() { return about; }
    public void setAbout(String about) { this.about = about; }

    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }

    public List<PortfolioMedia> getMedia() { return media; }
    public void setMedia(List<PortfolioMedia> media) { this.media = media; }

    public PortfolioStats getStats() { return stats; }
    public void setStats(PortfolioStats stats) { this.stats = stats; }

    public boolean isAvailability() { return availability; }
    public void setAvailability(boolean availability) { this.availability = availability; }

    public PortfolioTheme getTheme() { return theme; }
    public void setTheme(PortfolioTheme theme) { this.theme = theme; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
