import { Component } from '@angular/core';
import { LocalStorageService } from '../services/local-storage.service'; // Importando o serviço
import { Router } from '@angular/router';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
})
export class RegistroPage {
  name = '';
  email = '';
  password = ''; // Adicionando o campo de senha

  constructor(private localStorageService: LocalStorageService, private router: Router) {}

  register() {
    if (this.name && this.email && this.password) {
      const users = this.localStorageService.getUsers();

      // Verificar se já existe um administrador
      const existingAdmin = users.find((user: any) => user.role === 'admin');
      
      // Se não houver administrador, tornar este o primeiro administrador
      const role = existingAdmin ? 'user' : 'admin';
      
      // Verificar se o e-mail já está registrado
      const userExists = users.some(user => user.email === this.email);
      
      if (!userExists) {
        // Registra o novo usuário com o respectivo papel (admin ou user)
        users.push({ name: this.name, email: this.email, password: this.password, role });
        this.localStorageService.setItem('users', users); // Armazena no localStorage
        this.router.navigate(['/visualizar']); // Redireciona para a página de login
      } else {
        alert('Este e-mail já está registrado.');
      }
    } else {
      alert('Por favor, preencha todos os campos.');
    }
  }
  voltar() {
   
    const user = this.localStorageService.getItem('user');
  
  if (user.role === 'admin') {
    this.router.navigate(['/admin-dashboard']);
  } else {
    this.router.navigate(['/dashboard']);
  }


}
}
