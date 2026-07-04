import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-resultado',
  templateUrl: './resultado.page.html',
  styleUrls: ['./resultado.page.scss'],
})
export class ResultadoPage implements OnInit, AfterViewInit {
  carType: string = '';
  days: number = 0;
  totalKm: number = 0;

  // Novas variáveis
  dailyRate: number = 0;
  baseCost: number = 0;
  allowedKm: number = 0;
  precoFinal: number = 0;
  showFooter: boolean = false;
  loggedUser: any = null;
  @ViewChild(IonContent) content!: IonContent;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private localStorageService: LocalStorageService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.carType = params['carType'] || '';
      this.days = +params['days'] || 0;
      this.totalKm = +params['totalKm'] || 0;

      this.calcularPreco();
    });

    // Obter usuário logado para determinar dashboard de volta
    this.loggedUser = this.localStorageService.getItem('user');
  }

  async ngAfterViewInit() {
    // Se o conteúdo for curto (sem scroll), mostramos o footer por padrão
    try {
      const scrollEl = await this.content.getScrollElement();
      if (scrollEl) {
        this.showFooter = scrollEl.scrollHeight <= scrollEl.clientHeight + 4; // pequeno buffer
      }
    } catch (e) {
      // ignore
    }
  }

  calcularPreco() {
    // Definir preços e limites por tipo
    if (this.carType === 'Todo Terreno') {
      this.dailyRate = 4000;   // taxa diária
      // taxa por km extra removida: penalidade é percentual do aluguer
      this.allowedKm = 50 * this.days; // 50 km por dia
    } else {
      this.dailyRate = 2500;
      this.allowedKm = 50 * this.days; // 50 km por dia
    }

    // custo base só pelos dias
    this.baseCost = this.days * this.dailyRate;

    // km extra só se ultrapassar os permitidos
    const extraKm = Math.max(0, this.totalKm - this.allowedKm);

    if (extraKm > 0 && this.allowedKm > 0) {
      // calcular razão de excesso em relação aos km permitidos
      const excessRatio = extraKm / this.allowedKm; // e.g., 0.5 = 50% excedido

      // cada bloco de 50% (0.5) gera 15% do custo base. Usamos ceil para que
      // qualquer fração de bloco conte como um bloco (conforme requisito "por cada 50% excedido").
      const blocks = Math.ceil(excessRatio / 0.5);

      const penaltyPerBlock = 0.15 * this.baseCost; // 15% do valor do aluguer (base)
      const penalty = blocks * penaltyPerBlock;

      this.precoFinal = this.baseCost + penalty;
    } else {
      this.precoFinal = this.baseCost;
    }
  }

  // helpers para a view
  computeBlocks(): number {
    const extraKm = Math.max(0, this.totalKm - this.allowedKm);
    if (extraKm <= 0 || this.allowedKm <= 0) return 0;
    const excessRatio = extraKm / this.allowedKm;
    return Math.ceil(excessRatio / 0.5);
  }

  computePenalty(): number {
    const blocks = this.computeBlocks();
    return blocks * 0.15 * this.baseCost;
  }

  computeBlocksDisplay(): string {
    const blocks = this.computeBlocks();
    return blocks + (blocks === 1 ? ' bloco' : ' blocos');
  }

  // botão "Imprimir"
  printPage() {
    window.print();
  }

  // Cria e salva um recibo no localStorage com os dados atuais do cálculo
  async saveReceipt(): Promise<void> {
    try {
      const loggedUser = this.localStorageService.getItem('user') || { name: 'Convidado', email: '' };

      const extraKm = Math.max(0, this.totalKm - this.allowedKm);
      const blocks = this.computeBlocks();
      const penalty = this.computePenalty();

      const receipt: any = {
        id: 'r_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        userName: loggedUser.name || loggedUser.username || 'Convidado',
        userEmail: loggedUser.email || '',
        date: new Date().toISOString(),
        carType: this.carType,
        days: this.days,
        totalKm: this.totalKm,
        dailyRate: this.dailyRate,
        baseCost: this.baseCost,
        allowedKm: this.allowedKm,
        extraKm: extraKm,
        blocks: blocks,
        penalty: penalty,
        precoFinal: this.precoFinal,
        detalhes: {
          descricao: `Aluguel de ${this.carType} por ${this.days} dia(s)`
        },
        valores: {
          precoTotal: this.precoFinal,
          baseCost: this.baseCost,
          penalty: penalty,
          iva: 0
        }
      };

      const receipts = this.localStorageService.getItem('receipts') || [];
      receipts.unshift(receipt);
      this.localStorageService.setItem('receipts', receipts);

      // Armazenar o recibo atual para impressão
      this.currentReceipt = receipt;

      // Mostrar alerta com opção de imprimir
      const alert = await this.alertController.create({
        header: 'Recibo Emitido',
        message: `Recibo emitido com sucesso! Deseja imprimir agora?`,
        buttons: [
          {
            text: 'Não',
            role: 'cancel',
            handler: () => {
              console.log('Usuário optou por não imprimir');
            }
          },
          {
            text: 'Sim, Imprimir',
            handler: () => {
              this.printCurrentReceipt(receipt);
            }
          }
        ]
      });

      await alert.present();
    } catch (e) {
      console.error('Erro ao salvar recibo', e);
      const errorAlert = await this.alertController.create({
        header: 'Erro',
        message: 'Houve um erro ao emitir o recibo. Tente novamente.',
        buttons: ['OK']
      });
      await errorAlert.present();
    }
  }

  // Variável para armazenar o recibo atual para impressão
  currentReceipt: any = null;

  // Imprime o recibo recém-criado
  private printCurrentReceipt(receipt: any) {
    try {
      // Criar container temporário com a mesma estrutura de impressão
      const temp = document.createElement('div');
      temp.className = 'preview-panel print-temp';
      temp.innerHTML = `
        <div class="preview-body">
          <div class="resultado-card">
            <h2>Recibo de Aluguel de Veículo</h2>
            <div class="meta-row">
              <div>Data: <b>${new Date(receipt.date).toLocaleString()}</b></div>
              <div>Emitido por: <b>${receipt.userName || ''}</b></div>
            </div>
            <hr />
            <div class="resumo-row">
              <div>
                <div>Veículo: <b>${receipt.carType || ''}</b></div>
                <div>Dias: <b>${receipt.days || 0}</b></div>
                <div>Quilómetros Percorridos: <b>${receipt.totalKm || 0} km</b></div>
              </div>
              <div>
                <div>Taxa Diária: <b>${Number(receipt.dailyRate||0).toFixed(0)} MT</b></div>
                <div>Custo Base: <b>${Number(receipt.baseCost||0).toFixed(2)} MT</b></div>
                <div>Quilómetros Permitidos: <b>${receipt.allowedKm || 0} km</b></div>
                <div>Quilómetros Extra: <b>${receipt.extraKm || 0} km</b></div>
                <div>Blocos (50%): <b>${receipt.blocks || 0}</b></div>
                <div>Penalidade: <b>${Number(receipt.penalty||0).toFixed(2)} MT</b></div>
              </div>
            </div>
            <hr />
            <div class="custos-section">
              <div class="custos-item"><span>Subtotal</span><span>${Number(receipt.valores?.baseCost||0).toFixed(2)} MT</span></div>
              <div class="custos-item"><span>Penalidade</span><span>${Number(receipt.valores?.penalty||0).toFixed(2)} MT</span></div>
              <div class="custos-item"><span>IVA</span><span>${Number(receipt.valores?.iva||0).toFixed(2)} MT</span></div>
              <div class="total-row"><span>Total a Pagar</span><span>${Number(receipt.valores?.precoTotal||0).toFixed(2)} MT</span></div>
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
      console.error('Erro ao imprimir recibo', e);
    }
  }

  // Handler para ionScroll do ion-content
  onContentScroll(event: any) {
    const scrolled = event?.detail?.scrollTop || 0;
    this.showFooter = scrolled > 120;
  }

  // Volta para a dashboard apropriada (admin ou user)
  goBackToHome() {
    if (this.loggedUser && this.loggedUser.role === 'admin') {
      this.router.navigate(['/home']);
    } else {
      this.router.navigate(['/home']);
    }
  }
}

