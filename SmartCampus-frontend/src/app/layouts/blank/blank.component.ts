import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CoreService } from 'src/app/services/core.service';
import { MaterialModule } from 'src/app/material.module';

@Component({
  selector: 'app-blank',
  standalone: true,
  templateUrl: './blank.component.html',
  styleUrls: [],
  imports: [MaterialModule, CommonModule, RouterOutlet],
})
export class BlankComponent {
  options = this.settings.getOptions();

  constructor(private settings: CoreService) {}
}
