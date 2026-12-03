package com.methum.shopco.controller;

import java.sql.Connection;
import java.util.Map;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class StatusController {

    private final DataSource dataSource;

    @GetMapping("/api/status")
    public Map<String, String> status() {
        return Map.of("status", "ok", "database", databaseUp() ? "up" : "down");
    }

    private boolean databaseUp() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.isValid(2);
        } catch (Exception ex) {
            return false;
        }
    }
}
