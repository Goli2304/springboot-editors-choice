package com.editorschoice.backend.repository;

import com.editorschoice.backend.entity.Follow;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FollowRepository extends MongoRepository<Follow, String> {
    List<Follow> findByFollowingId(String followingId);
    List<Follow> findByFollowerId(String followerId);
    Optional<Follow> findByFollowerIdAndFollowingId(String followerId, String followingId);
}
