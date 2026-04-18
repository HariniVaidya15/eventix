package com.eventix.eventix_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventix.eventix_backend.entity.Booking;
import com.eventix.eventix_backend.service.BookingService;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin
public class BookingController {

    @Autowired
    private BookingService service;

    @GetMapping
    public List<Booking> getAll() {
        return service.getAll();
    }

    @PostMapping
    public Booking save(@RequestBody Booking b) {
        return service.save(b);
    }
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
    	service.delete(id);

    }
    @GetMapping("/user/{username}")
    public List<Booking> getUserBookings(@PathVariable String username) {
        return service.getByUser(username);
    }

    @GetMapping("/organizer/{organizer}")
    public List<Booking> getOrganizerBookings(@PathVariable String organizer) {
        return service.getByOrganizer(organizer);
    }


}