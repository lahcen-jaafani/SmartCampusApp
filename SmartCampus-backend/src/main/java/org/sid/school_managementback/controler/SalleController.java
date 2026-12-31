package org.sid.school_managementback.controler;

import org.sid.school_managementback.Repository.SalleRepository;
import org.sid.school_managementback.entity.Salle;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salles")
@CrossOrigin(origins = "*")
public class SalleController {
    private final SalleRepository salleRepository;

    public SalleController(SalleRepository salleRepository) {
        this.salleRepository = salleRepository;
    }

    @GetMapping
    public List<Salle> getAll() {
        return salleRepository.findAll();
    }

    @PostMapping
    public Salle create(@RequestBody Salle salle) {
        return salleRepository.save(salle);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        salleRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
