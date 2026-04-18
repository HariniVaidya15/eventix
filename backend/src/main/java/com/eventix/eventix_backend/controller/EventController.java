package com.eventix.eventix_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventix.eventix_backend.entity.Event;
import com.eventix.eventix_backend.service.EventService;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin
public class EventController {

    @Autowired
    private EventService service;

    // ✅ GET ALL EVENTS
    @GetMapping
    public List<Event> getAll() {
        return service.getAll();
    }

    // ✅ GET EVENTS BY ORGANIZER (THIS IS WHAT YOU ADD)
    @GetMapping("/organizer/{user}")
    public List<Event> getByOrganizer(@PathVariable String user) {
        return service.getByUser(user);
    }

    // ✅ SAVE EVENT
    @PostMapping
    public Event save(@RequestBody Event e) {
        return service.save(e);
    }

    // ✅ DELETE EVENT
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
