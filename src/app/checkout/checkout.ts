
import {
  Component,
  EventEmitter,
  Output,
  inject,
  PLATFORM_ID,
  OnInit
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

// Customer details ka interface
export interface UserDetails {
  fullName: string;
  mobile: string;
  email: string;
  address: string;
}

@Component({
  selector: 'app-user-details-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})

export class UserDetailsModalComponent implements OnInit {

  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);

  private storageKey = 'vybe_user_details';

  // Details save hone ke baad CartComponent ko emit karenge
  @Output() checkoutCompleted = new EventEmitter<UserDetails>();

  isOpen = false;
  saveError = '';

  // Customer details form
  userForm = this.fb.nonNullable.group({

    fullName: ['', [
      Validators.required,
      Validators.minLength(2)
    ]],

    mobile: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    address: ['', [
      Validators.required,
      Validators.minLength(10)
    ]]

  });


  ngOnInit(): void {
    this.loadSavedDetails();
  }


  // Existing details form mein load karna
  private loadSavedDetails(): void {

    if (!isPlatformBrowser(this.platformId)) return;

    try {

      const savedData = localStorage.getItem(this.storageKey);

      if (!savedData) return;

      const details = JSON.parse(savedData) as Partial<UserDetails>;

      this.userForm.patchValue({

        fullName: details.fullName ?? '',
        mobile: details.mobile ?? '',
        email: details.email ?? '',
        address: details.address ?? ''

      });

    } catch (error) {

      console.error('Unable to load customer details:', error);

    }
  }


  // CartComponent se popup open karna
  openForCheckout(): void {

    this.saveError = '';
    this.loadSavedDetails();
    this.isOpen = true;

  }


  // Popup close karna
  closeModal(): void {

    this.isOpen = false;
    this.saveError = '';

  }


  // Background click par close
  closeOnBackdrop(event: MouseEvent): void {

    if (event.target === event.currentTarget) {
      this.closeModal();
    }

  }


  // Save details and continue checkout
  saveDetails(): void {

    if (this.userForm.invalid) {

      this.userForm.markAllAsTouched();
      return;

    }

    if (!isPlatformBrowser(this.platformId)) return;

    try {

      const userDetails: UserDetails = this.userForm.getRawValue();

      // LocalStorage mein customer details save
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(userDetails)
      );

      // Popup close
      this.isOpen = false;

      // Parent CartComponent ko details send
      this.checkoutCompleted.emit(userDetails);

    } catch (error) {

      console.error('Unable to save customer details:', error);

      this.saveError = 'Unable to save your details. Please try again.';

    }

  }

}
