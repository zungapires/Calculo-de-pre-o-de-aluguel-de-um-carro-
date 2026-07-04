import { Component, AfterViewInit, ViewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements AfterViewInit {
  carType: string = '';
  days: number | null = null;
  totalKm: number | null = null;
  canNavigate = false;
  showFooter: boolean = false;
  @ViewChild(IonContent) content!: IonContent;
  loggedUser: any = null;

  constructor(
    private toastCtrl: ToastController,
    private router: Router,
    private localStorageService: LocalStorageService
  ) {
    this.loggedUser = this.localStorageService.getItem('user');
  }

  async validarInputs() {
    if (!this.carType || !this.days || !this.totalKm) {
      const toast = await this.toastCtrl.create({
        message: 'Por favor, preencha todos os campos!',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      await toast.present();
      this.canNavigate = false;
      return;
    }
    this.canNavigate = true;
  }

  onContentScroll(event: any) {
    const scrolled = event?.detail?.scrollTop || 0;
    this.showFooter = scrolled > 120;
  }

  async ngAfterViewInit() {
    try {
      const scrollEl = await this.content.getScrollElement();
      if (scrollEl) {
        this.showFooter = scrollEl.scrollHeight <= scrollEl.clientHeight + 4;
      }
    } catch (e) {}
  }

  // Volta para a dashboard apropriada (admin ou user)
  goBackToDashboard() {
    if (this.loggedUser && this.loggedUser.role === 'admin') {
      this.router.navigate(['/admin-dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}
