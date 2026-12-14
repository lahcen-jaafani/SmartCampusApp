export interface Anounce {
  type: string;
    id?: number;
    titre: string;
    contenu: string;
    imageUrl?: string;
    dateCreation?: Date;

    pinned?: boolean;


  }
