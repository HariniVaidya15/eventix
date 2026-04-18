package com.eventix.eventix_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.eventix.eventix_backend.entity.Booking;
import com.eventix.eventix_backend.repository.BookingRepository;

import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository repo;

    public List<Booking> getAll() {
        return repo.findAll();
    }

    public Booking save(Booking b) {
        return repo.save(b);
    }
    public void delete(Long id) {
        repo.deleteById(id);
    }
    public List<Booking> getByUser(String username) {
        return repo.findByUserName(username);
    }

    public List<Booking> getByOrganizer(String organizer) {
        return repo.findByOrganizer(organizer);
    }


}