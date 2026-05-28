import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TIPOLOGIE_LIST } from '../../../core/models/tipologia.model';

@Component({
  selector: 'app-tipologie-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tipologie-dashboard.component.html'
})
export class TipologieDashboardComponent {
  readonly tipologie = TIPOLOGIE_LIST;
}
