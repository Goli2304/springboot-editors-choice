package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Comment;
import com.editorschoice.backend.repository.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    @Autowired
    private CommentRepository commentRepository;

    @GetMapping
    public ResponseEntity<List<Comment>> getComments(@RequestParam(required = false) String postId) {
        if (postId != null && !postId.isEmpty()) {
            return ResponseEntity.ok(commentRepository.findByPostIdOrderByCreatedAtDesc(postId));
        }
        return ResponseEntity.ok(commentRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Comment> createComment(@RequestBody Comment comment) {
        return ResponseEntity.ok(commentRepository.save(comment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteComment(@PathVariable String id) {
        commentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
