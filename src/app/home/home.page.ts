import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular';
import { FeatureFlagsService } from '../services/feature-flags.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [NgIf, IonHeader, IonToolbar, IonTitle, IonContent],
})
export class HomePage {
  readonly flags = inject(FeatureFlagsService);
  constructor() {}
}
