
import {
  Component,
  inject,
  ViewChild,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';

import { UserDetailsModalComponent } from '../../checkout/checkout';
import type { UserDetails } from '../../checkout/checkout';


@Component({
  selector: 'app-cart',
  standalone: true,

  imports: [
    RouterLink,
    UserDetailsModalComponent
  ],

  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})

export class CartComponent {

  cartService = inject(CartService);

  private platformId = inject(PLATFORM_ID);

  cartItems = this.cartService.cartItems;
  cartTotal = this.cartService.cartTotal;

  // WhatsApp business number
  private whatsappNumber = '919034756551';
  // private whatsappNumber = '917082764710';


  // Access checkout popup
  @ViewChild(UserDetailsModalComponent)
  private userDetailsModal?: UserDetailsModalComponent;


  // ==================================
  // CART OPERATIONS
  // ==================================

  increaseQuantity(id: Product['id']): void {

    this.cartService.updateQuantity(id, 1);

  }


  decreaseQuantity(id: Product['id']): void {

    this.cartService.updateQuantity(id, -1);

  }


  removeProduct(id: Product['id']): void {

    this.cartService.removeFromCart(id);

  }


  // ==================================
  // PROCEED TO BUY
  // ==================================

  proceedToBuy(): void {

    const items = this.cartItems();

    // Empty cart check
    if (!items.length) return;

    // Check customer details
    const userDetails = this.getSavedUserDetails();

    if (!userDetails) {

      // Details missing -> Open popup
      this.userDetailsModal?.openForCheckout();

      return;

    }

    // Details exist -> Direct WhatsApp checkout
    this.sendOrderToWhatsApp(userDetails);

  }


  // ==================================
  // GET USER DETAILS FROM LOCAL STORAGE
  // ==================================

  private getSavedUserDetails(): UserDetails | null {

    if (!isPlatformBrowser(this.platformId)) return null;

    try {

      const savedData = localStorage.getItem('vybe_user_details');

      if (!savedData) return null;

      const details = JSON.parse(savedData) as Partial<UserDetails>;

      const fullName =
        typeof details.fullName === 'string'
          ? details.fullName.trim()
          : '';

      const mobile =
        typeof details.mobile === 'string'
          ? details.mobile.trim()
          : '';

      const email =
        typeof details.email === 'string'
          ? details.email.trim()
          : '';

      const address =
        typeof details.address === 'string'
          ? details.address.trim()
          : '';

      // Validate all saved details
      if (
        fullName.length < 2 ||
        !/^[6-9]\d{9}$/.test(mobile) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        address.length < 10
      ) {

        return null;

      }

      return {
        fullName,
        mobile,
        email,
        address
      };

    } catch (error) {

      console.error('Unable to read customer details:', error);

      return null;

    }

  }


  // ==================================
  // POPUP SAVE CALLBACK
  // ==================================

  onCheckoutDetailsSaved(details: UserDetails): void {

    // Check cart again
    if (!this.cartItems().length) return;

    // Continue checkout
    this.sendOrderToWhatsApp(details);

  }


  // ==================================
  // SEND ORDER TO WHATSAPP
  // ==================================

  private sendOrderToWhatsApp(details: UserDetails): void {

    if (!isPlatformBrowser(this.platformId)) return;

    const items = this.cartItems();

    if (!items.length) return;


    // Currency formatting
    const formatPrice = (amount: number): string => {

      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
      }).format(amount);

    };


    // Product-wise order details
    const orderDetails = items.map((item, index) => {

      const itemTotal = item.price * item.quantity;

      return [

        `*${String(index + 1).padStart(2, '0')}. ${item.name}*`,

        `   Size: ${item.size || 'Not selected'}`,

        `   Quantity: ${item.quantity}`,

        `   Unit Price: ${formatPrice(item.price)}`,

        `   Item Total: ${formatPrice(itemTotal)}`

      ].join('\n');

    }).join('\n\n');


    // Total product quantity
    const totalItems = items.reduce(
      (total, item) => total + item.quantity,
      0
    );


    // Order date and time
    const orderDate = new Date().toLocaleString('en-IN', {

      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata'

    });


    // Professional order message
    const message = [

      '🛍️ *Website | NEW ORDER REQUEST*',

      '━━━━━━━━━━━━━━━━━━━━',

      `📅 *Order Date:* ${orderDate}`,

      '',

      '👤 *CUSTOMER DETAILS*',

      `Name: ${details.fullName}`,

      `Mobile: ${details.mobile}`,

      `Email: ${details.email}`,

      '',

      '📍 *DELIVERY ADDRESS*',

      details.address,

      '',

      '━━━━━━━━━━━━━━━━━━━━',

      '📦 *ORDER SUMMARY*',

      '',

      orderDetails,

      '',

      '━━━━━━━━━━━━━━━━━━━━',

      `🧾 *Total Items:* ${totalItems}`,

      `💰 *TOTAL AMOUNT: ${formatPrice(this.cartTotal())}*`,

      '',

      '━━━━━━━━━━━━━━━━━━━━',

      '❤️ Thank you for choosing Us!',

      'Kindly confirm the order and availability.'

    ].join('\n');


    // WhatsApp URL
    const url =
      `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;


    // Open WhatsApp
    const whatsappWindow = window.open(url, '_blank');

    if (whatsappWindow) {

      whatsappWindow.opener = null;

    } else {

      // Fallback if popup is blocked
      window.location.href = url;

    }

  }

}
