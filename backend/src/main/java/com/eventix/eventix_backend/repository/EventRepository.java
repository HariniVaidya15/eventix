package com.eventix.eventix_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.eventix.eventix_backend.entity.Event;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByOrganizer(String organizer);

    List<Event> findByTitleAndDateAndOrganizer(String title, String date, String organizer);
}
