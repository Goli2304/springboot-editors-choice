package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Follow;
import com.editorschoice.backend.repository.FollowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/followers")
public class FollowController {

    @Autowired
    private FollowRepository followRepository;

    @GetMapping
    public ResponseEntity<List<Follow>> getFollowers(
            @RequestParam(required = false) String followerId,
            @RequestParam(required = false) String followingId) {
        
        if (followerId != null && followingId != null) {
            Optional<Follow> follow = followRepository.findByFollowerIdAndFollowingId(followerId, followingId);
            return follow.map(f -> ResponseEntity.ok(List.of(f))).orElseGet(() -> ResponseEntity.ok(List.of()));
        } else if (followingId != null) {
            return ResponseEntity.ok(followRepository.findByFollowingId(followingId));
        } else if (followerId != null) {
            return ResponseEntity.ok(followRepository.findByFollowerId(followerId));
        }
        return ResponseEntity.ok(followRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Follow> followUser(@RequestBody Follow follow) {
        Optional<Follow> existing = followRepository.findByFollowerIdAndFollowingId(follow.getFollowerId(), follow.getFollowingId());
        if (existing.isPresent()) {
            return ResponseEntity.ok(existing.get());
        }
        return ResponseEntity.ok(followRepository.save(follow));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> unfollowUser(@PathVariable String id) {
        followRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
