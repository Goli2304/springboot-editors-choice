package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.Gig;
import com.editorschoice.backend.repository.GigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class GigService {

    @Autowired
    private GigRepository gigRepository;

    public List<Gig> getAllGigs() {
        return gigRepository.findAllByOrderByCreatedAtDesc();
    }

    public Gig getGigById(String id) {
        return gigRepository.findById(id).orElseThrow(() -> new RuntimeException("Gig not found"));
    }

    public Gig createGig(Gig gig) {
        gig.setCreatedAt(LocalDateTime.now());
        return gigRepository.save(gig);
    }

    public Gig updateGig(String id, Gig updateData) {
        Gig existing = getGigById(id);
        if (updateData.getTitle() != null) existing.setTitle(updateData.getTitle());
        if (updateData.getBudget() != null) existing.setBudget(updateData.getBudget());
        if (updateData.getType() != null) existing.setType(updateData.getType());
        if (updateData.getDuration() != null) existing.setDuration(updateData.getDuration());
        if (updateData.getTags() != null) existing.setTags(updateData.getTags());
        if (updateData.getDescription() != null) existing.setDescription(updateData.getDescription());
        existing.setRemote(updateData.isRemote());
        return gigRepository.save(existing);
    }

    public void deleteGig(String id) {
        gigRepository.deleteById(id);
    }
}
