package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.Portfolio;
import com.editorschoice.backend.repository.PortfolioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PortfolioService {

    @Autowired
    private PortfolioRepository portfolioRepository;

    public Portfolio createPortfolio(Portfolio portfolio) {
        portfolio.setCreatedAt(LocalDateTime.now());
        portfolio.setUpdatedAt(LocalDateTime.now());
        return portfolioRepository.save(portfolio);
    }

    public List<Portfolio> getAllPortfolios() {
        return portfolioRepository.findAll();
    }

    public List<Portfolio> getPortfoliosByUserId(String userId) {
        return portfolioRepository.findByUserId(userId);
    }

    public Optional<Portfolio> getPortfolioById(String id) {
        return portfolioRepository.findById(id);
    }

    public Portfolio updatePortfolio(String id, Portfolio newPortfolioData) {
        return portfolioRepository.findById(id).map(existingPortfolio -> {
            if (newPortfolioData.getBasicInfo() != null) existingPortfolio.setBasicInfo(newPortfolioData.getBasicInfo());
            if (newPortfolioData.getAbout() != null) existingPortfolio.setAbout(newPortfolioData.getAbout());
            if (newPortfolioData.getSkills() != null) existingPortfolio.setSkills(newPortfolioData.getSkills());
            if (newPortfolioData.getMedia() != null) existingPortfolio.setMedia(newPortfolioData.getMedia());
            if (newPortfolioData.getStats() != null) existingPortfolio.setStats(newPortfolioData.getStats());
            existingPortfolio.setAvailability(newPortfolioData.isAvailability());
            if (newPortfolioData.getTheme() != null) existingPortfolio.setTheme(newPortfolioData.getTheme());
            
            existingPortfolio.setUpdatedAt(LocalDateTime.now());
            return portfolioRepository.save(existingPortfolio);
        }).orElseThrow(() -> new RuntimeException("Portfolio not found with id " + id));
    }

    public void deletePortfolio(String id) {
        portfolioRepository.deleteById(id);
    }
}
