package com.eventix.eventix_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.eventix.eventix_backend.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByUsername(String username);
}