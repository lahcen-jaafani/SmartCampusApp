package org.sid.school_managementback.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationSalle extends BaseEntity {
    @ManyToOne
    @JoinColumn(name = "salle_id")
    private Salle salle;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User utilisateur;

    private LocalDate dateReservation;
    private LocalTime heureDebut;
    private LocalTime heureFin;

    @Enumerated(EnumType.STRING)
    private ReservationStatus status = ReservationStatus.EN_ATTENTE;

    private String motif;

    @Transient
    private Long utilisateurId;

    public Long getUtilisateurId() {
        return utilisateurId != null ? utilisateurId : (utilisateur != null ? utilisateur.getId() : null);
    }

    public void setUtilisateurId(Long utilisateurId) {
        this.utilisateurId = utilisateurId;
    }
}

