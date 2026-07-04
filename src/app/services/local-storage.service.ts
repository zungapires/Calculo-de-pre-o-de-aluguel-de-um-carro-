import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() {}

  // Salva um item no LocalStorage
  setItem(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Obtém um item do LocalStorage
  getItem(key: string): any {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  }

  // Remove um item do LocalStorage
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  // Limpa todo o LocalStorage
  clear(): void {
    localStorage.clear();
  }

  // Retorna todos os itens
  getAllItems(): any[] {
    const items = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        items.push({ key, value: this.getItem(key) });
      }
    }
    return items;
  }

  // Retorna os usuários armazenados
  getUsers(): any[] {
    return this.getItem('users') || [];
  }
}
