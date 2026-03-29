package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.GigApplication;
import com.editorschoice.backend.service.GigApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gigApplications")
public class GigApplicationController {

    @Autowired
    private GigApplicationService applicationService;

    @GetMapping
    public ResponseEntity<List<GigApplication>> getAllApplications() {
        return ResponseEntity.ok(applicationService.getAllApplications());
    }

    @PostMapping
    public ResponseEntity<GigApplication> createApplication(@RequestBody GigApplication application) {
        return ResponseEntity.ok(applicationService.createApplication(application));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<GigApplication> updateApplication(@PathVariable String id, @RequestBody GigApplication application) {
        return ResponseEntity.ok(applicationService.updateApplication(id, application));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable String id) {
        applicationService.deleteApplication(id);
        return ResponseEntity.ok().build();
    }
}
