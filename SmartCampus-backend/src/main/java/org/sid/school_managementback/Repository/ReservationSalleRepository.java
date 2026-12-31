package org.sid.school_managementback.Repository;

import org.sid.school_managementback.entity.ReservationSalle;
import org.sid.school_managementback.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservationSalleRepository extends JpaRepository<ReservationSalle, Long> {
    List<ReservationSalle> findByStatus(ReservationStatus status);
    List<ReservationSalle> findBySalleId(Long salleId);

    @Query("SELECT r FROM ReservationSalle r WHERE r.utilisateur.id = :userId")
    List<ReservationSalle> findByUtilisateur(@Param("userId") Long userId);

    @Query("SELECT r FROM ReservationSalle r WHERE r.salle.id = :salleId AND r.dateReservation = :date " +
           "AND r.heureDebut < :end AND r.heureFin > :start AND r.status <> 'REFUSEE'")
    List<ReservationSalle> findConflicts(@Param("salleId") Long salleId,
                                         @Param("date") LocalDate date,
                                         @Param("start") LocalTime start,
                                         @Param("end") LocalTime end);
}
