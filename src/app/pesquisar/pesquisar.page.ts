import { Component } from '@angular/core';
import { LocalStorageService } from '../services/local-storage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pesquisar',
  templateUrl: './pesquisar.page.html',
  styleUrls: ['./pesquisar.page.scss']

})
export class PesquisarPage {
  query: string = '';
  result: any[] = []; // Agora result é uma lista de usuários encontrados
  notFoundMessage: string = ''; // Variável para a mensagem de "não encontrado"
 

  constructor(private localStorageService: LocalStorageService,private router: Router) {}

 
  // Método de pesquisa
  Pesquisar() {
    const users = this.localStorageService.getUsers(); // Pega todos os usuários
    this.result = users.filter(user =>
      user.name.toLowerCase().includes(this.query.toLowerCase()) || 
      user.email.toLowerCase().includes(this.query.toLowerCase())
    );
    

    if (this.result.length > 0) {
      this.notFoundMessage = ''; // Limpa a mensagem se encontrar resultados
    } else {
      this.notFoundMessage = 'Nenhum Usuario encontrado .'; // Define a mensagem de erro
     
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

