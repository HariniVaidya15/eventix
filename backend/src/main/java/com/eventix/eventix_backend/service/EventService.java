package com.eventix.eventix_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.eventix.eventix_backend.entity.Event;
import com.eventix.eventix_backend.repository.EventRepository;

import java.util.List;

@Service
public class EventService {

    @Autowired
    private EventRepository repo;

    public List<Event> getAll() {
        return repo.findAll();
    }

    // ✅ Get events by organizer
    public List<Event> getByUser(String user) {
        return repo.findByOrganizer(user); // ✅ FIXED (not createdBy)
    }

    // ✅ SAVE EVENT (FIXED)
    public Event save(Event e) {

        // 🚨 1. Prevent duplicate events (same title + date + organizer)
        List<Event> existing = repo.findByTitleAndDateAndOrganizer(
                e.getTitle(),
                e.getDate(),
                e.getOrganizer()
        );

        if (!existing.isEmpty()) {
            return existing.get(0); // avoid crash for now
        }

        // 🚨 2. Ensure organizer is not null
        if (e.getOrganizer() == null || e.getOrganizer().isEmpty()) {
            throw new RuntimeException("Organizer is required");
        }

        return repo.save(e);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
