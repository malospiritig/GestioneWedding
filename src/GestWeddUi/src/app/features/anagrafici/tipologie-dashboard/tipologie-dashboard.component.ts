import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TIPOLOGIE_LIST } from '../../../core/models/tipologia.model';

@Component({
  selector: 'app-tipologie-dashboard',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './tipologie-dashboard.component.html'
})
export class TipologieDashboardComponent {
  readonly tipologie = TIPOLOGIE_LIST;
}
