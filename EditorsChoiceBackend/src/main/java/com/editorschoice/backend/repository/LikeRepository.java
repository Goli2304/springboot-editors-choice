package com.editorschoice.backend.repository;

import com.editorschoice.backend.entity.Like;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikeRepository extends MongoRepository<Like, String> {
    List<Like> findByPostId(String postId);
    List<Like> findByUserId(String userId);
    List<Like> findByPostIdAndUserId(String postId, String userId);
    Optional<Like> findOneByPostIdAndUserId(String postId, String userId);
    void deleteByPostId(String postId);
}
