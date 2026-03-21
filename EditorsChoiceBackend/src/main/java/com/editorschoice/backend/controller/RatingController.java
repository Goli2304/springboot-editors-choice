package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Rating;
import com.editorschoice.backend.repository.RatingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    @Autowired
    private RatingRepository ratingRepository;

    @GetMapping
    public ResponseEntity<List<Rating>> getRatings(@RequestParam(required = false) String creatorId) {
        if (creatorId != null && !creatorId.isEmpty()) {
            return ResponseEntity.ok(ratingRepository.findByCreatorId(creatorId));
        }
        return ResponseEntity.ok(ratingRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Rating> createRating(@RequestBody Rating rating) {
        return ResponseEntity.ok(ratingRepository.save(rating));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Rating> updateRating(@PathVariable String id, @RequestBody Rating updates) {
        return ratingRepository.findById(id).map(existing -> {
            if (updates.getRating() > 0) existing.setRating(updates.getRating());
            if (updates.getFeedback() != null) existing.setFeedback(updates.getFeedback());
            return ResponseEntity.ok(ratingRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRating(@PathVariable String id) {
        ratingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
