package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Like;
import com.editorschoice.backend.repository.LikeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/likes")
public class LikeController {

    @Autowired
    private LikeRepository likeRepository;

    @GetMapping
    public ResponseEntity<List<Like>> getLikes(
            @RequestParam(required = false) String postId,
            @RequestParam(required = false) String userId) {
        
        if (postId != null && userId != null) {
            return ResponseEntity.ok(likeRepository.findByPostIdAndUserId(postId, userId));
        } else if (postId != null) {
            return ResponseEntity.ok(likeRepository.findByPostId(postId));
        } else if (userId != null) {
            return ResponseEntity.ok(likeRepository.findByUserId(userId));
        }
        return ResponseEntity.ok(likeRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Like> createLike(@RequestBody Like like) {
        // Prevent duplicate likes
        var existing = likeRepository.findOneByPostIdAndUserId(like.getPostId(), like.getUserId());
        if (existing.isPresent()) {
            return ResponseEntity.ok(existing.get());
        }
        return ResponseEntity.ok(likeRepository.save(like));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLike(@PathVariable String id) {
        likeRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
