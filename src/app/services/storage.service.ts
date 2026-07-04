import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  constructor() {}

  // Salva um item no Local Storage
  setItem(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Recupera um item do Local Storage
  getItem(key: string): any {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }

  // Remove um item do Local Storage
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  // Limpa todos os itens do Local Storage
  clear(): void {
    localStorage.clear();
  }
}
