import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { GenericCrudComponent } from '../generic-crud-component/generic-crud-component.component';
import { AnounceService } from 'src/app/services/anounce.service';
import { Anounce } from 'src/app/models/Anounce.model';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-anounces',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    RouterModule,
    MatMenuModule,
  ],
  templateUrl: './anounces.component.html',
  styleUrls: ['./anounces.component.scss'],
})
export class AnouncesComponent extends GenericCrudComponent<Anounce> {
  backendUrl = environment.apiUrl;

  allItems: Anounce[] = [];
  actualites: Anounce[] = [];
  evenements: Anounce[] = [];
  currentFilter = 'all';
  currentPage = 0;
  itemsPerPage = 3;

  constructor(
    protected override service: AnounceService,
    protected authService: AuthService
  ) {
    super(service);
  }

  override loadItems(): void {
    this.service.getAll().subscribe((data) => {
      this.allItems = data;
      this.actualites = this.sortByPinned(data.filter((item) => item.type === 'ACTUALITE')).slice(0, 6);
      this.evenements = this.sortByPinned(data.filter((item) => item.type === 'EVENEMENT')).slice(0, 6);
    });
  }

  private sortByPinned(items: Anounce[]): Anounce[] {
    return [...items].sort((a, b) => (b.pinned === a.pinned ? 0 : b.pinned ? 1 : -1));
  }

  togglePin(item: Anounce): void {
    const newPinned = !item.pinned;
    this.service.http.patch(`${this.backendUrl}/api/posts/${item.id}/pin`, {}).subscribe({
      next: () => {
        item.pinned = newPinned;
        this.actualites = this.sortByPinned(this.actualites);
        this.evenements = this.sortByPinned(this.evenements);
      },
    });
  }

  setFilter(filter: string): void {
    this.currentFilter = filter;
    this.currentPage = 0;
  }

  getFilteredItems(): Anounce[] {
    if (this.currentFilter === 'all') {
      return [...this.actualites, ...this.evenements];
    }
    if (this.currentFilter === 'actualite') {
      return this.actualites;
    }
    if (this.currentFilter === 'evenement') {
      return this.evenements;
    }
    return this.allItems;
  }

  getPaginatedItems(): Anounce[] {
    const start = this.currentPage * this.itemsPerPage;
    return this.getFilteredItems().slice(start, start + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.getFilteredItems().length / this.itemsPerPage);
  }

  hasNextPage(): boolean {
    return (this.currentPage + 1) * this.itemsPerPage < this.getFilteredItems().length;
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.currentPage++;
    }
  }

  isFilterActive(filter: string): boolean {
    return this.currentFilter === filter;
  }
}
