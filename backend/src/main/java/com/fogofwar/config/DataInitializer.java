package com.fogofwar.config;

import com.fogofwar.model.*;
import com.fogofwar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepo;
    private final KnowledgeMapRepository mapRepo;
    private final MapNodeRepository nodeRepo;
    private final PasswordEncoder encoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepo.count() > 0) return;

        User teacher = userRepo.save(User.builder()
            .username("teacher1")
            .passwordHash(encoder.encode("demo123"))
            .name("Mrs. Sharma")
            .role(User.Role.TEACHER)
            .createdAt(LocalDateTime.now())
            .build());

        userRepo.save(User.builder()
            .username("student1")
            .passwordHash(encoder.encode("demo123"))
            .name("Ahmed Khan")
            .role(User.Role.STUDENT)
            .createdAt(LocalDateTime.now())
            .build());

        KnowledgeMap map = mapRepo.save(KnowledgeMap.builder()
            .title("Unit 3: Photosynthesis")
            .subject("Biology")
            .grade("Grade 10")
            .description("Core photosynthesis concepts from light reactions to glucose synthesis.")
            .teacher(teacher)
            .active(true)
            .createdAt(LocalDateTime.now())
            .build());

        MapNode root  = nodeRepo.save(MapNode.builder().map(map).label("Photosynthesis").subLabel("").parentId(null).posX(400).posY(50).displayOrder(0).build());
        MapNode light = nodeRepo.save(MapNode.builder().map(map).label("Light Reactions").subLabel("").parentId(root.getId()).posX(220).posY(180).displayOrder(1).build());
        MapNode dark  = nodeRepo.save(MapNode.builder().map(map).label("Dark Reactions").subLabel("(Calvin Cycle)").parentId(root.getId()).posX(580).posY(180).displayOrder(2).build());
        nodeRepo.save(MapNode.builder().map(map).label("Chlorophyll &").subLabel("Light Absorption").parentId(light.getId()).posX(120).posY(340).displayOrder(3).build());
        nodeRepo.save(MapNode.builder().map(map).label("ATP & NADPH").subLabel("Production").parentId(light.getId()).posX(320).posY(340).displayOrder(4).build());
        nodeRepo.save(MapNode.builder().map(map).label("Carbon Fixation").subLabel("").parentId(dark.getId()).posX(480).posY(340).displayOrder(5).build());
        nodeRepo.save(MapNode.builder().map(map).label("Glucose Synthesis").subLabel("").parentId(dark.getId()).posX(680).posY(340).displayOrder(6).build());

        System.out.println("\n========================================");
        System.out.println("  ✅ Fog of War — Demo data seeded");
        System.out.println("  Teacher : teacher1 / demo123");
        System.out.println("  Student : student1 / demo123");
        System.out.println("  Server  : http://localhost:8080");
        System.out.println("========================================\n");
    }
}
