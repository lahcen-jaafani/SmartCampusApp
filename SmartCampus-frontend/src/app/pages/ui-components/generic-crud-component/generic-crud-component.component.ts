import { Directive, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GenericService } from 'src/app/services/generic.service';
import { escapeHtml } from 'src/app/shared/academic-options';
import Swal from 'sweetalert2';

@Directive()
export abstract class GenericCrudComponent<T> implements OnInit {
  items: T[] = [];
  selectedItem: T | null = null;
  isEditing = false;

  constructor(protected service: GenericService<T, number>) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.service.getAll().subscribe((data) => {
      this.items = data;
    });
  }

  viewItem(id: number): void {
    this.service.getById(id).subscribe((item) => {
      this.selectedItem = item;
      this.isEditing = false;
    });
  }

  editItem(id: number): void {
    this.service.getById(id).subscribe((item: any) => {
      this.selectedItem = item;
      this.isEditing = true;

      const editableKeys = Object.keys(item).filter(
        (key) => key !== 'id' && typeof item[key] !== 'object'
      );

      const formHtml = `
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${editableKeys
            .map((key) => {
              const safeKey = escapeHtml(key);
              const safeVal = escapeHtml(item[key] ?? '');
              return `
                <div style="display: flex; flex-direction: column; align-items: flex-start;">
                  <label for="swal-input-${safeKey}" style="font-weight: bold; margin-bottom: 3px;">${safeKey}</label>
                  <input id="swal-input-${safeKey}" class="swal2-input" value="${safeVal}" style="width: 100%;">
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      Swal.fire({
        title: 'Modifier',
        html: formHtml,
        width: 600,
        showCancelButton: true,
        confirmButtonText: 'Enregistrer',
        cancelButtonText: 'Annuler',
        focusConfirm: false,
        preConfirm: async () => {
          const updatedItem: any = { ...item };
          editableKeys.forEach((key) => {
            const input = document.getElementById(`swal-input-${key}`) as HTMLInputElement | null;
            if (input) {
              updatedItem[key] = input.value;
            }
          });

          try {
            await firstValueFrom(this.service.update(id, updatedItem));
            this.loadItems();
            Swal.fire('Succès', 'Élément mis à jour.', 'success');
          } catch {
            Swal.fire('Erreur', 'Échec de la mise à jour.', 'error');
          }
        },
      });
    });
  }

  saveItem(item: T, id?: number): void {
    const request$ =
      this.isEditing && id != null
        ? this.service.update(id, item)
        : this.service.create(item);

    request$.subscribe(() => {
      this.loadItems();
      this.cancel();
    });
  }

  deleteItem(id: number): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action est irréversible !',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.delete(id).subscribe(() => {
          this.loadItems();
          Swal.fire('Supprimé !', "L'élément a été supprimé.", 'success');
        });
      }
    });
  }

  cancel(): void {
    this.selectedItem = null;
    this.isEditing = false;
  }
}
