package com.eventix.eventix_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.eventix.eventix_backend.entity.Booking;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // 👤 USER → get only their bookings
    List<Booking> findByUserName(String userName);

    // 🧑‍💼 ORGANIZER → get bookings for their events
    List<Booking> findByOrganizer(String organizer);
}
