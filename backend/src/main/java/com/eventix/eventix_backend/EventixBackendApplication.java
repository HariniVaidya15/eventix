package com.eventix.eventix_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EventixBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(EventixBackendApplication.class, args);
		System.out.println("Application Running on Port: 8080, Open URL: http://localhost:8080");
	}

}
