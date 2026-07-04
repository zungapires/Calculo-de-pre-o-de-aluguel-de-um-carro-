import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private localStorageService: LocalStorageService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const user = this.localStorageService.getItem('user');

    if (user) {
      // Verifica se a rota exige um papel específico (por exemplo, admin)
      if (route.data['role'] && route.data['role'] !== user.role) {
        // Se o usuário não tem o papel necessário, redireciona para o dashboard comum
        this.router.navigate(['/dashboard']);
        return false;
      }
      // Se o usuário está autenticado e tem o papel adequado, permite o acesso
      return true;
    } else {
      // Se não estiver autenticado, redireciona para o login
      this.router.navigate(['/login']);
      return false;
    }
  }
}
