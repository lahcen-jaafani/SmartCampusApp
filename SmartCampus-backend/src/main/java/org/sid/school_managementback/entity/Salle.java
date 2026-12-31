package org.sid.school_managementback.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Salle extends BaseEntity {
    private String nom;
    private int capacite;
    private String description;
    private String localisation;
}
