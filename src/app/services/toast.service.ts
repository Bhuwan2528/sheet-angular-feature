import { Injectable, signal } from '@angular/core';

export interface ToastData {
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  toast = signal<ToastData | null>(null);

  private timer: ReturnType<typeof setTimeout> | undefined;

  show(
    title: string,
    message: string,
    type: ToastData['type'] = 'success'
  ): void {

    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.toast.set({ title, message, type });

    this.timer = setTimeout(() => {
      this.toast.set(null);
    }, 3000);

  }

  success(message: string): void {
    this.show('Added to your bag', message, 'success');
  }

  error(message: string): void {
    this.show('Something went wrong', message, 'error');
  }

  info(message: string): void {
    this.show('Just so you know', message, 'info');
  }

  dismiss(): void {

    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.toast.set(null);
  }

}