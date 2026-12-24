package org.sid.school_managementback.config;

import org.sid.school_managementback.Repository.AdminRepository;
import org.sid.school_managementback.Repository.ProfRepository;
import org.sid.school_managementback.entity.Admin;
import org.sid.school_managementback.entity.Professor;
import org.sid.school_managementback.entity.RoleName;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner seedDefaultAccounts(
            AdminRepository adminRepository,
            ProfRepository professorRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            seedAdmin(adminRepository, passwordEncoder);
            seedProfessor(professorRepository, passwordEncoder);
        };
    }

    private void seedAdmin(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        String email = "admin@school.com";
        if (adminRepository.findByEmail(email).isPresent()) {
            return;
        }
        Admin admin = new Admin();
        admin.setFirstName("Super");
        admin.setLastName("Admin");
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(RoleName.ADMINISTRATOR);
        admin.setPhoneNumber("0600000000");
        adminRepository.save(admin);
        log.info("Default administrator account created: {}", email);
    }

    private void seedProfessor(ProfRepository professorRepository, PasswordEncoder passwordEncoder) {
        String email = "prof@school.com";
        if (professorRepository.existsByEmail(email)) {
            return;
        }
        Professor prof = new Professor();
        prof.setFirstName("Default");
        prof.setLastName("Professor");
        prof.setEmail(email);
        prof.setPassword(passwordEncoder.encode("prof@123"));
        prof.setRole(RoleName.PROFESSOR);
        prof.setPhoneNumber("0600000001");
        professorRepository.save(prof);
        log.info("Default professor account created: {}", email);
    }
}
