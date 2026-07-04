import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  username = '';
  password = '';
  name = ''; // Novo campo para o nome do usuário
  errorMessage = ''; // Mensagem de erro para login e registro
  successMessage = ''; // Mensagem de sucesso para login
  isRegistering = false; // Flag para alternar entre login e registro
  isProcessing = false; // Flag para simular o processamento

  constructor(private router: Router, private localStorageService: LocalStorageService) {}

  // Função para login
  login() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Por favor, preencha todos os campos.';
      return;
    }

    this.isProcessing = true; // Ativa o spinner
    setTimeout(() => {
      const users = this.localStorageService.getItem('users') || [];
      const user = users.find(
        (user: any) => user.email === this.username && user.password === this.password
      );

      // Verifica se existe um administrador
  const adminExists = users.some((user: any) => user.role === 'admin');

  if (!adminExists) {
    users.push({
      name: 'Dylen Ataide',
      email: 'dylen@gmail.com',
      password: '1234',
      role: 'admin',
    });

    this.localStorageService.setItem('users', users);
    console.log('Novo administrador criado: Email: novoadmin@example.com | Senha: admin123');
  }


      if (user) {
        // Salva o usuário logado no LocalStorage
        this.localStorageService.setItem('user', {
          username: user.name,
          email: this.username,
          role: user.role,
        });

       
        // Redireciona com base no papel do usuário
        setTimeout(() => {
          if (user.role === 'admin') {
            this.router.navigate(['/admin-dashboard']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        }, 1000);
      } else {
        this.errorMessage = 'Usuário ou senha inválidos. Tente novamente.';
        this.successMessage = '';
      }

      this.isProcessing = false; // Desativa o spinner
    }, 3000); // Simula 3 segundos de processamento
  }

  // Função para registro
  register() {
    if (!this.username || !this.password || !this.name) {
      this.errorMessage = 'Por favor, preencha todos os campos.';
      return;
    }

    this.isProcessing = true; // Ativa o spinner
    setTimeout(() => {
      const users = this.localStorageService.getItem('users') || [];

      // Verifica se o e-mail já foi registrado
      const existingUser = users.find((user: any) => user.email === this.username);
      if (existingUser) {
        this.errorMessage = 'Este e-mail já está registrado. Tente outro.';
        this.successMessage = '';
        this.isProcessing = false; // Desativa o spinner
        return;
      }

      // Se for o primeiro usuário, define como administrador
      const role = users.length === 0 ? 'admin' : 'user';

      // Adiciona o novo usuário ao LocalStorage
      users.push({ name: this.name, email: this.username, password: this.password, role });
      this.localStorageService.setItem('users', users);

      this.errorMessage = '';
      this.successMessage = 'Conta criada com sucesso!';
      this.isRegistering = false; // Volta para o formulário de login
      this.isProcessing = false; // Desativa o spinner
    }, 3000); // Simula 3 segundos de processamento
  }

  // Função para alternar entre login e registro
  toggleRegister() {
    this.isRegistering = !this.isRegistering;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Função para limpar dados de teste (recibos antigos, cache, etc)
  clearTestData() {
    const confirm = window.confirm('Tem a certeza que deseja limpar TODOS os dados de teste (recibos, usuários, etc)?');
    if (confirm) {
      this.localStorageService.clear();
      this.successMessage = 'Dados de teste limpos com sucesso! Recarregue a página.';
      this.errorMessage = '';
      setTimeout(() => {
        window.location.reload(); // Recarrega a página
      }, 2000);
    }
  }
}
