import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-editar',
  templateUrl: './editar.page.html',
  styleUrls: ['./editar.page.scss'],
})
export class EditarPage implements OnInit {
  user = {
    name: '',
    email: '',
  };

  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private navCtrl: NavController,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Aqui você pode carregar os dados do usuário quando a página iniciar
    this.loadUserData();
  }

  loadUserData() {
    // Implementar a lógica para carregar os dados do usuário
    this.isLoading = true;
    // Simular uma chamada de API
    setTimeout(() => {
      this.user = {
        name: 'Nome do Usuário',
        email: 'usuario@email.com'
      };
      this.isLoading = false;
    }, 1000);
  }

  salvarAlteracoes() {
    this.isLoading = true;
    // Implementar a lógica para salvar as alterações
    setTimeout(() => {
      this.successMessage = 'Alterações salvas com sucesso!';
      this.isLoading = false;
      // Voltar para a página anterior após alguns segundos
      setTimeout(() => {
        this.navCtrl.back();
      }, 2000);
    }, 1000);
  }

  excluirUsuario() {
    this.isLoading = true;
    // Implementar a lógica para excluir o usuário
    setTimeout(() => {
      this.successMessage = 'Usuário excluído com sucesso!';
      this.isLoading = false;
      // Voltar para a página anterior após alguns segundos
      setTimeout(() => {
        this.navCtrl.back();
      }, 2000);
    }, 1000);
  }
}
