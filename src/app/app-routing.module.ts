import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './services/auth.guard'; // Importe a guarda de autenticação


const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardPageModule),
    canActivate: [AuthGuard] // Protege a rota do dashboard
  },
  {
    path: 'registro',
    loadChildren: () => import('./registro/registro.module').then(m => m.RegistroPageModule),
    canActivate: [AuthGuard] // Protege a rota de registro
  },
  {
    path: 'editar/:id',
    loadChildren: () => import('./editar/editar.module').then(m => m.EditarPageModule),
    canActivate: [AuthGuard] // Protege a rota de edição
  },
  {
    path: 'visualizar', // Corrigido o caminho da rota
    loadChildren: () => import('./visualizar/visualizar.module').then(m => m.VisualizarPageModule),
    canActivate: [AuthGuard] // Protege a rota de visualização
  },
  {
    path: 'pesquisar',
    loadChildren: () => import('./pesquisar/pesquisar.module').then(m => m.PesquisarPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then(m => m.HomePageModule)
  },

  {
    path: 'resultado',
    loadChildren: () => import('./resultado/resultado.module').then(m => m.ResultadoPageModule)
  },
  {
    path: 'recibos',
    loadChildren: () => import('./recibos/recibos.module').then(m => m.RecibosPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin-dashboard',
    loadChildren: () => import('./admin-dashboard/admin-dashboard.module').then(m => m.AdminDashboardPageModule),
    canActivate: [AuthGuard],
    data: { role: 'admin' } // Somente administradores podem acessar
  }
  // Adicione outras rotas conforme necessário
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
