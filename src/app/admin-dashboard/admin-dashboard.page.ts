import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard-custom.page.html',
  styleUrls: ['./admin-dashboard-custom.page.scss'],
})
export class AdminDashboardPage implements OnInit {
  loggedUserName: string = ''; // Nome do usuário logado

  constructor(private router: Router, private localStorageService: LocalStorageService) {}

  ngOnInit() {
    const user = this.localStorageService.getItem('user'); // Recupera o usuário logado

    if (!user) {
      // Redireciona para o login se nenhum usuário estiver logado
      this.router.navigate(['/login']);
      return;
    }

    if (user.role !== 'admin') {
      // Redireciona para o login se o usuário não for administrador
      this.router.navigate(['/login']);
      return;
    }

    // Define o nome do administrador logado
    this.loggedUserName = user.username || 'Administrador Desconhecido';
  }

  // Função de logout
  logout() {
    this.localStorageService.removeItem('user'); // Remove os dados do usuário do LocalStorage
    this.router.navigate(['/login']); // Redireciona para a página de login
  }
}
