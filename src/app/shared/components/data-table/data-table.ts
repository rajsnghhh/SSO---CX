import { Component, Input, Output, EventEmitter, signal, computed, OnChanges, SimpleChanges } from '@angular/core';
import { Pagination } from '../pagination/pagination';

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'image' | 'link' | 'badge' | 'date';
  sortable?: boolean;
}

export interface TableAction {
  label: string;
  type: 'edit' | 'delete' | 'view';
  icon?: string;
}

@Component({
  selector: 'app-data-table',
  imports: [Pagination],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss'
})
export class DataTable implements OnChanges {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() actions: TableAction[] = [];
  @Input() pageSize = 10;
  @Input() searchable = true;

  @Output() onEdit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Output() onView = new EventEmitter<any>();
  @Output() onToggle = new EventEmitter<any>();

  search = signal('');
  currentPage = signal(1);
  sortKey = signal('');
  sortAsc = signal(true);

  private _data = signal<any[]>([]);

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data']) {
      this._data.set(changes['data'].currentValue ?? []);
      this.currentPage.set(1);
    }
  }

  filtered = computed(() => {
    let result = [...this._data()];

    const q = this.search().toLowerCase().trim();
    if (q) {
      result = result.filter(row =>
        this.columns.some(col =>
          String(this.getCellValue(row, col.key) ?? '').toLowerCase().includes(q)
        )
      );
    }

    const key = this.sortKey();
    if (key) {
      result.sort((a, b) => {
        const av = String(this.getCellValue(a, key) ?? '');
        const bv = String(this.getCellValue(b, key) ?? '');
        return this.sortAsc() ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }

    return result;
  });

  paginated = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  onSearch(e: Event) {
    this.search.set((e.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  setSort(key: string, sortable?: boolean) {
    if (!sortable) return;
    this.sortKey() === key
      ? this.sortAsc.set(!this.sortAsc())
      : (this.sortKey.set(key), this.sortAsc.set(true));
    this.currentPage.set(1);
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
  }

  handleAction(action: TableAction, row: any) {
    if (action.type === 'edit') this.onEdit.emit(row);
    if (action.type === 'delete') this.onDelete.emit(row);
    if (action.type === 'view') this.onView.emit(row); 
  }

  getCellValue(row: any, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  formatDate(value: any): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  hideImage(event: any) {
    event.target.style.display = 'none';
  }

  getActionTooltip(action: TableAction, row: any): string {
    switch (action.type) {
      case 'edit':
        return 'Edit';

      case 'delete':
        return 'Delete';

      case 'view':
        // ✅ Special case for subscription
        if (action.label === 'Manage Product Access') {
          return 'Manage Product Access';
        }
        return 'View details'; 

      default:
        return '';
    }
  }

}