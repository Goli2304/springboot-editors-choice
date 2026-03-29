package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Gig;
import com.editorschoice.backend.service.GigService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gigs")
public class GigController {

    @Autowired
    private GigService gigService;

    @GetMapping
    public ResponseEntity<List<Gig>> getAllGigs() {
        return ResponseEntity.ok(gigService.getAllGigs());
    }

    @PostMapping
    public ResponseEntity<Gig> createGig(@RequestBody Gig gig) {
        return ResponseEntity.ok(gigService.createGig(gig));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Gig> updateGig(@PathVariable String id, @RequestBody Gig gig) {
        return ResponseEntity.ok(gigService.updateGig(id, gig));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGig(@PathVariable String id) {
        gigService.deleteGig(id);
        return ResponseEntity.ok().build();
    }
}
