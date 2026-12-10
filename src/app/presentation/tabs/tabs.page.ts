import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { albumsOutline, checkboxOutline } from 'ionicons/icons';

import { FeatureFlagsService } from '@app/infrastructure/services/feature-flags.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [NgIf, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
})
export class TabsPage {
  readonly flags = inject(FeatureFlagsService);

  constructor() {
    addIcons({ albumsOutline, checkboxOutline });
  }
}
