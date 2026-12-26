import { Locator, Page } from '@playwright/test';
import { InteractiveGrid } from '../components/InteractiveGrid';
import { PopupLOV } from '../components/PopupLOV';
import { ApexModal } from '../components/ApexModal';

export interface CreditFormData {
  appCode: string;
  clientSearch?: string;
  amount: number;
  termMonths: number;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export class CreditsGridPage {
  readonly grid: InteractiveGrid;
  readonly clientLov: PopupLOV;
  readonly modal: ApexModal;
  readonly appCodeInput: Locator;
  readonly amountInput: Locator;
  readonly termInput: Locator;
  readonly statusSelect: Locator;

  constructor(private readonly page: Page) {
    this.grid = new InteractiveGrid(page);
    this.clientLov = new PopupLOV(page);
    this.modal = new ApexModal(page);
    this.appCodeInput = page.locator('#P10_APP_CODE');
    this.amountInput = page.locator('#P10_AMOUNT');
    this.termInput = page.locator('#P10_TERM');
    this.statusSelect = page.locator('#P10_STATUS');
  }

  async goto(): Promise<void> {
    await this.page.goto('/credits');
  }

  async fillCreditForm(data: CreditFormData): Promise<void> {
    await this.appCodeInput.fill(data.appCode);
    if (data.clientSearch) {
      await this.clientLov.selectByText(data.clientSearch);
    }
    await this.amountInput.fill(String(data.amount));
    await this.termInput.fill(String(data.termMonths));
    if (data.status) {
      await this.statusSelect.selectOption(data.status);
    }
  }

  async createCredit(data: CreditFormData): Promise<void> {
    await this.grid.clickAddRow();
    await this.modal.waitForOpen();
    await this.fillCreditForm(data);
    await this.modal.save();
  }
}
