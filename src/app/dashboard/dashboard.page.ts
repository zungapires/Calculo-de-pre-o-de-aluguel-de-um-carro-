import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss']
})
export class DashboardPage implements OnInit {
  user: any; // Dados do usuário logado
  allUsers: any[] = []; // Lista de todos os usuários (apenas para administradores)
  isAdmin: boolean = false; // Flag para verificar se o usuário é administrador
  isProcessing: boolean = false; // Flag para mostrar o spinner
  images: string[] = []; // Lista de URLs de imagens


  constructor(private router: Router, private localStorageService: LocalStorageService) {}

  ngOnInit() {
     

    // Obtém o usuário logado do Local Storage
    this.user = this.localStorageService.getItem('user');

    // Caso nenhum usuário esteja logado, redireciona para a tela de login
    if (!this.user) {
      this.router.navigate(['/login']);
    } else {
      // Verifica se o usuário logado é um administrador
      this.isAdmin = this.user.role === 'admin';

      if (this.isAdmin) {
        // Obtém todos os usuários do Local Storage para exibição
        this.allUsers = this.localStorageService.getItem('users') || [];
      }
    }
  }

  // Função para simular o processamento ao clicar em um botão
  simulateProcessing(action: string) {
    this.isProcessing = true; // Exibe o spinner

    // Simula um tempo de processamento (por exemplo, 3 segundos)
    setTimeout(() => {
      this.isProcessing = false; // Esconde o spinner

      // Realiza a ação dependendo do botão clicado
      if (action === 'home') {
        this.router.navigate(['/home']); // Navega para a página inicial
      } else if (action === 'visualizar') {
        this.router.navigate(['/visualizar']); // Navega para a página de visualizar dados
      } else if (action === 'calculo') {
        this.router.navigate(['/home']); // Navega para a página de cálculo
      } else if (action === 'recibos') {
        this.router.navigate(['/recibos']); // Navega para a página de recibos do usuário
      }
    }, 3000); // Simulação de 3 segundos de processamento
  }

  logout() {
    // Remove todos os dados relacionados ao login
    this.localStorageService.removeItem('user');
    this.localStorageService.removeItem('isLoggedIn'); // Opcional, caso usado em outros lugares

    // Redireciona para a página de login
    this.router.navigate(['/login']);
  }
}
