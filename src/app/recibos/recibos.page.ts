import { Component } from '@angular/core';
import { LocalStorageService } from '../services/local-storage.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-recibos',
  templateUrl: './recibos.page.html',
  styleUrls: ['./recibos.page.scss'],
})
export class RecibosPage {
  allReceipts: any[] = [];
  receipts: any[] = [];
  loggedUser: any = null;
  searchTerm: string = '';

  constructor(
    private localStorageService: LocalStorageService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ionViewWillEnter() {
    // aceitar queryParam 'open' para abrir automaticamente um recibo recém-criado
    const openId = this.route.snapshot.queryParamMap.get('open');

    this.loggedUser = this.localStorageService.getItem('user');
    this.allReceipts = this.localStorageService.getItem('receipts') || [];

    if (this.loggedUser && this.loggedUser.role === 'admin') {
      // administrador vê todos
      this.receipts = [...this.allReceipts].reverse();
    } else if (this.loggedUser) {
      // usuário comum vê apenas seus recibos
      this.receipts = (this.allReceipts || []).filter(r => r.userEmail === this.loggedUser.email).reverse();
    } else if (openId) {
      // se há um id a abrir, permite visualizar esse recibo mesmo sem sessão
      this.receipts = [...this.allReceipts].reverse();
    } else {
      // não logado: redireciona para login
      this.router.navigate(['/login']);
      return;
    }

    // se foi passado ?open=ID, abrir o preview desse recibo
    if (openId) {
      const found = (this.allReceipts || []).find((r: any) => r.id === openId);
      if (found) {
        // abrir preview com o recibo encontrado
        this.viewDetails(found);
      }
    }
  }

  // retorna a lista filtrada pelo termo de busca (nome, email, local ou data)
  get filteredReceipts() {
    const term = (this.searchTerm || '').toLowerCase().trim();
    if (!term) return this.receipts;
    return (this.receipts || []).filter(r => {
      const name = (r.userName || '').toString().toLowerCase();
      const email = (r.userEmail || '').toString().toLowerCase();
      const location = (r.location || '').toString().toLowerCase();
      const date = r.date ? new Date(r.date).toLocaleString().toLowerCase() : '';
      return name.includes(term) || email.includes(term) || location.includes(term) || date.includes(term);
    });
  }

  // Abre o recibo selecionado no painel de preview interno (na própria página)
  selectedReceipt: any = null;
  previewOpen: boolean = false;

  viewDetails(receipt: any) {
    if (!receipt || !receipt.id) {
      console.warn('Recibo inválido para visualização', receipt);
      return;
    }
    // tente carregar a versão mais recente do recibo diretamente do LocalStorage
    try {
      const receipts = this.localStorageService.getItem('receipts') || [];
      const found = (receipts || []).find((r: any) => r.id === receipt.id);
      if (found) {
        this.selectedReceipt = found;
      } else {
        // fallback para o objeto recebido
        console.warn('Recibo não encontrado no LocalStorage, usando objeto recebido');
        this.selectedReceipt = receipt;
      }
    } catch (e) {
      console.error('Erro ao ler recibos do LocalStorage', e);
      this.selectedReceipt = receipt;
    }

    console.log('Abrindo preview do recibo', this.selectedReceipt);
    this.previewOpen = true;
    // rolar para o topo do preview
    setTimeout(() => {
      const el = document.querySelector('.preview-panel');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }

  closePreview() {
    this.previewOpen = false;
    this.selectedReceipt = null;
  }

  // Imprimir apenas o painel do recibo usando uma classe de impressão específica
  printReceipt() {
    try {
      document.body.classList.add('print-only-receipt');
      // pequena espera para aplicar estilos
      setTimeout(() => {
        window.print();
        // remover classe após impressão
        setTimeout(() => document.body.classList.remove('print-only-receipt'), 300);
      }, 80);
    } catch (e) {
      console.error('Erro ao imprimir recibo', e);
      document.body.classList.remove('print-only-receipt');
    }
  }

  // Imprime diretamente um recibo pelo id (busca no LocalStorage)
  printReceiptById(id: string) {
    try {
      const receipts = this.localStorageService.getItem('receipts') || [];
      const r = (receipts || []).find((x: any) => x.id === id);
      if (!r) {
        console.warn('Recibo para imprimir não encontrado', id);
        alert('Recibo não encontrado para impressão.');
        return;
      }

      // criar container temporário com estrutura de recibo de aluguer de carro
      const temp = document.createElement('div');
      temp.className = 'preview-panel print-temp';
      temp.innerHTML = `
        <div class="preview-body">
          <div class="resultado-card">
            <h2>Recibo de Aluguel de Veículo</h2>
            <div class="meta-row">
              <div>Data: <b>${new Date(r.date).toLocaleString()}</b></div>
              <div>Emitido por: <b>${r.userName || ''}</b></div>
            </div>
            <hr />
            <div class="resumo-row">
              <div>
                <div>Veículo: <b>${r.carType || ''}</b></div>
                <div>Dias: <b>${r.days || 0}</b></div>
                <div>Quilómetros Percorridos: <b>${r.totalKm || 0} km</b></div>
              </div>
              <div>
                <div>Taxa Diária: <b>${Number(r.dailyRate||0).toFixed(0)} MT</b></div>
                <div>Custo Base: <b>${Number(r.baseCost||0).toFixed(2)} MT</b></div>
                <div>Quilómetros Permitidos: <b>${r.allowedKm || 0} km</b></div>
                <div>Quilómetros Extra: <b>${r.extraKm || 0} km</b></div>
                <div>Blocos (50%): <b>${r.blocks || 0}</b></div>
                <div>Penalidade: <b>${Number(r.penalty||0).toFixed(2)} MT</b></div>
              </div>
            </div>
            <hr />
            <div class="custos-section">
              <div class="custos-item"><span>Subtotal</span><span>${Number(r.valores?.baseCost||0).toFixed(2)} MT</span></div>
              <div class="custos-item"><span>Penalidade</span><span>${Number(r.valores?.penalty||0).toFixed(2)} MT</span></div>
              <div class="custos-item"><span>IVA</span><span>${Number(r.valores?.iva||0).toFixed(2)} MT</span></div>
              <div class="total-row"><span>Total a Pagar</span><span>${Number(r.valores?.precoTotal||0).toFixed(2)} MT</span></div>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(temp);
      // aplicar classe que faz o print mostrar apenas .preview-panel
      document.body.classList.add('print-only-receipt');
      setTimeout(() => {
        window.print();
        // cleanup
        setTimeout(() => {
          document.body.classList.remove('print-only-receipt');
          if (temp && temp.parentNode) temp.parentNode.removeChild(temp);
        }, 300);
      }, 120);

    } catch (e) {
      console.error('Erro ao imprimir recibo por id', e);
      alert('Erro ao imprimir recibo. Veja o console para mais detalhes.');
    }
  }
}
