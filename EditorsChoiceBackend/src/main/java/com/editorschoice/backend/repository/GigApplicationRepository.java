package com.editorschoice.backend.repository;

import com.editorschoice.backend.entity.GigApplication;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GigApplicationRepository extends MongoRepository<GigApplication, String> {
    List<GigApplication> findByGigId(String gigId);
}
