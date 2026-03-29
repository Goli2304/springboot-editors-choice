package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.GigApplication;
import com.editorschoice.backend.repository.GigApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class GigApplicationService {

    @Autowired
    private GigApplicationRepository applicationRepository;

    public List<GigApplication> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<GigApplication> getApplicationsByGigId(String gigId) {
        return applicationRepository.findByGigId(gigId);
    }

    public GigApplication createApplication(GigApplication application) {
        application.setCreatedAt(LocalDateTime.now());
        if (application.getStatus() == null) {
            application.setStatus("pending");
        }
        return applicationRepository.save(application);
    }

    public GigApplication updateApplication(String id, GigApplication updateData) {
        GigApplication existing = applicationRepository.findById(id).orElseThrow(() -> new RuntimeException("Application not found"));
        if (updateData.getStatus() != null) existing.setStatus(updateData.getStatus());
        if (updateData.getWorkDescription() != null) existing.setWorkDescription(updateData.getWorkDescription());
        if (updateData.getVideoUrl() != null) existing.setVideoUrl(updateData.getVideoUrl());
        return applicationRepository.save(existing);
    }

    public void deleteApplication(String id) {
        applicationRepository.deleteById(id);
    }
}
