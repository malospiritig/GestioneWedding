export interface UiMessage {
  type: 'success' | 'danger' | 'warning' | 'info';
  title: string;
  detail: string;
}
