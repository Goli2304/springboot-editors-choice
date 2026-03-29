package com.editorschoice.backend.repository;

import com.editorschoice.backend.entity.Gig;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GigRepository extends MongoRepository<Gig, String> {
    List<Gig> findAllByOrderByCreatedAtDesc();
}
