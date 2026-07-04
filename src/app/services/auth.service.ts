import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  // Função para fazer login
  login(username: string, password: string): boolean {
    const users = JSON.parse(localStorage.getItem('users') || '[]'); // Recupera os usuários armazenados
    const user = users.find((user: any) => user.email === username && user.password === password); // Verifica se existe um usuário com as credenciais fornecidas
    
    if (user) {
      localStorage.setItem('loggedInUser', JSON.stringify(user)); // Armazena o usuário logado
      return true;
    } else {
      return false;
    }
  }

  // Função para fazer registro
  register(name: string, email: string, password: string): void {
    const users = JSON.parse(localStorage.getItem('users') || '[]'); // Recupera os usuários
    users.push({ name, email, password }); // Adiciona o novo usuário
    localStorage.setItem('users', JSON.stringify(users)); // Salva os usuários atualizados
  }

  // Verifica se o usuário está logado
  isLoggedIn(): boolean {
    return localStorage.getItem('loggedInUser') !== null;
  }

  // Recupera os dados do usuário logado
  getLoggedInUser(): any {
    return JSON.parse(localStorage.getItem('loggedInUser') || '{}');
  }

  // Faz logout do usuário
  logout(): void {
    localStorage.removeItem('loggedInUser');
  }
}
