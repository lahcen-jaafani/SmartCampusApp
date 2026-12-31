export interface Salle {
  id: number;
  nom: string;
  capacite: number;
  description?: string;
  localisation?: string;
}

export interface ReservationSalle {
  id?: number;
  salle?: Salle;
  salleId?: number;
  utilisateurId?: number;
  dateReservation: string;
  heureDebut: string;
  heureFin: string;
  status?: string;
  motif?: string;
}
