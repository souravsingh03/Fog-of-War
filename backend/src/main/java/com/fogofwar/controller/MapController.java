package com.fogofwar.controller;

import com.fogofwar.dto.*;
import com.fogofwar.service.MapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/maps")
@RequiredArgsConstructor
public class MapController {
    private final MapService mapService;

    @PostMapping
    public ResponseEntity<MapResponse> create(@Valid @RequestBody MapRequest req, Principal principal) {
        return ResponseEntity.ok(mapService.createMap(req, principal.getName()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<MapResponse>> myMaps(Principal principal) {
        return ResponseEntity.ok(mapService.getTeacherMaps(principal.getName()));
    }

    @GetMapping("/active")
    public ResponseEntity<List<MapResponse>> activeMaps() {
        return ResponseEntity.ok(mapService.getActiveMaps());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MapResponse> getMap(@PathVariable Long id) {
        return ResponseEntity.ok(mapService.getMap(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMap(@PathVariable Long id) {
        mapService.deleteMap(id);
        return ResponseEntity.noContent().build();
    }
}
