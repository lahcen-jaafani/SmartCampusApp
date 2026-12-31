package org.sid.school_managementback.controler;

import org.sid.school_managementback.Repository.ReservationSalleRepository;
import org.sid.school_managementback.Repository.SalleRepository;
import org.sid.school_managementback.Repository.UserRepository;
import org.sid.school_managementback.controler.dto.ReservationRequest;
import org.sid.school_managementback.entity.ReservationSalle;
import org.sid.school_managementback.entity.ReservationStatus;
import org.sid.school_managementback.entity.Salle;
import org.sid.school_managementback.entity.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "*")
public class ReservationController {
    private final ReservationSalleRepository reservationRepository;
    private final SalleRepository salleRepository;
    private final UserRepository userRepository;

    public ReservationController(ReservationSalleRepository reservationRepository,
                                 SalleRepository salleRepository,
                                 UserRepository userRepository) {
        this.reservationRepository = reservationRepository;
        this.salleRepository = salleRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<ReservationSalle> getAll() {
        return reservationRepository.findAll();
    }

    @GetMapping("/status/{status}")
    public List<ReservationSalle> getByStatus(@PathVariable String status) {
        return reservationRepository.findByStatus(ReservationStatus.valueOf(status));
    }

    @GetMapping("/user/{userId}")
    public List<ReservationSalle> getByUser(@PathVariable Long userId) {
        return reservationRepository.findByUtilisateur(userId);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody ReservationRequest req) {
        if (req.getSalleId() == null) {
            return ResponseEntity.badRequest().body("Salle requise");
        }
        Salle salle = salleRepository.findById(req.getSalleId()).orElse(null);
        if (salle == null) {
            return ResponseEntity.badRequest().body("Salle introuvable");
        }

        if (req.getUtilisateurId() == null) {
            return ResponseEntity.badRequest().body("Utilisateur requis");
        }
        User user = userRepository.findById(req.getUtilisateurId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Utilisateur introuvable");
        }

        if (req.getDateReservation() == null || req.getHeureDebut() == null
                || req.getHeureFin() == null) {
            return ResponseEntity.badRequest().body("Date et heures requises");
        }

        List<ReservationSalle> conflicts = reservationRepository.findConflicts(
                salle.getId(), req.getDateReservation(),
                req.getHeureDebut(), req.getHeureFin());
        if (!conflicts.isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Salle déjà réservée pour ce créneau");
        }

        ReservationSalle reservation = new ReservationSalle();
        reservation.setSalle(salle);
        reservation.setUtilisateur(user);
        reservation.setDateReservation(req.getDateReservation());
        reservation.setHeureDebut(req.getHeureDebut());
        reservation.setHeureFin(req.getHeureFin());
        reservation.setMotif(req.getMotif());
        reservation.setStatus(ReservationStatus.EN_ATTENTE);
        return ResponseEntity.ok(reservationRepository.save(reservation));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ReservationSalle> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return reservationRepository.findById(id).map(r -> {
            if (!status.equals("ACCEPTEE") && !status.equals("REFUSEE")) {
                return ResponseEntity.badRequest().<ReservationSalle>build();
            }
            r.setStatus(ReservationStatus.valueOf(status));
            return ResponseEntity.ok(reservationRepository.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reservationRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
