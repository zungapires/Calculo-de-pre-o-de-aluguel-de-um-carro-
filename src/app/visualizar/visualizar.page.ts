import { Component } from '@angular/core';
import { LocalStorageService } from '../services/local-storage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-visualizar',
  templateUrl: './visualizar.page.html',
  styleUrls: ['./visualizar.page.scss'],
})
export class VisualizarPage {
  users: { name: string; email: string; role: string; password: string }[] = []; // Lista completa de usuários
  filteredUsers: { name: string; email: string; role: string; password: string }[] = []; // Lista filtrada
  searchTerm: string = ''; // Termo de busca
  isEditing: number | null = null; // Agora armazena o índice do usuário ou `null` quando não estiver editando
  loggedUser: any; // Dados do usuário logado
  isAdmin: boolean = false; // Flag para verificar se o usuário é administrador

  constructor(private localStorageService: LocalStorageService, private router: Router) {}

  ionViewWillEnter() {
    // Recuperar dados do Local Storage
    this.loggedUser = this.localStorageService.getItem('user');
    if (!this.loggedUser) {
      this.router.navigate(['/login']); // Redireciona para login se não estiver logado
      return;
    }

    // Verifica se o usuário logado é um administrador
    this.isAdmin = this.loggedUser.role === 'admin';

    // Recupera todos os usuários para admin ou apenas os próprios dados para usuários comuns
    this.users = this.localStorageService.getItem('users') || [];
    if (this.isAdmin) {
      this.filteredUsers = [...this.users]; // Administrador pode ver todos
    } else {
      this.filteredUsers = this.users.filter(user => user.email === this.loggedUser.email); // Usuário comum vê apenas seus dados
    }
  }

  filterList() {
    // Filtrar usuários com base no termo de busca
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      (user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term)) &&
      (this.isAdmin || user.email === this.loggedUser.email) // Admin vê todos, comum vê apenas ele mesmo
    );
  }

  startEditing(index: number) {
    // Ativar modo de edição e armazenar o índice do usuário
    this.isEditing = index;
  }

  saveEdit(index: number) {
    // Salvar as alterações feitas no usuário
    const updatedUser = this.filteredUsers[index];
    const originalIndex = this.users.findIndex(user => user.email === updatedUser.email);
    this.users[originalIndex] = { ...updatedUser };
    this.localStorageService.setItem('users', this.users);
    this.isEditing = null; // Desativar o modo de edição
    alert('Alterações salvas com sucesso!');
  }

  cancelEdit() {
    // Cancelar a edição e desmarcar o índice de edição
    this.isEditing = null;
    this.filteredUsers = [...this.users]; // Restaurar os dados originais
  }

  deleteUser(index: number) {
    const userToDelete = this.filteredUsers[index];

    // Permitir que o admin exclua qualquer conta
    if (this.isAdmin || userToDelete.email === this.loggedUser.email) {
      const confirmDelete = confirm(
        this.isAdmin
          ? `Tem certeza que deseja excluir a conta de ${userToDelete.name}?`
          : 'Tem certeza que deseja apagar sua conta?'
      );

      if (confirmDelete) {
        // Remove o usuário da lista
        this.users = this.users.filter(user => user.email !== userToDelete.email);
        this.localStorageService.setItem('users', this.users);
        alert(this.isAdmin ? 'Conta excluída com sucesso!' : 'Sua conta foi excluída com sucesso!');

        // Redireciona para o login se o próprio usuário excluir sua conta
        if (userToDelete.email === this.loggedUser.email) {
          this.localStorageService.removeItem('user'); // Remove o usuário logado do LocalStorage
          this.router.navigate(['/login']);
        }

        this.filterList(); // Atualizar a lista filtrada
      }
    } else {
      alert('Você não tem permissão para excluir esta conta.');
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
