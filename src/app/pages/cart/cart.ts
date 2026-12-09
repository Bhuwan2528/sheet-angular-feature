
import { Component, inject } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent {

  cartService = inject(CartService);

  cartItems = this.cartService.cartItems;
  cartTotal = this.cartService.cartTotal;

  // Your WhatsApp business number
  private whatsappNumber = '917082764710';

  // Increase quantity
  increaseQuantity(id: Product['id']): void {
    this.cartService.updateQuantity(id, 1);
  }

  // Decrease quantity
  decreaseQuantity(id: Product['id']): void {
    this.cartService.updateQuantity(id, -1);
  }

  // Remove product
  removeProduct(id: Product['id']): void {
    this.cartService.removeFromCart(id);
  }

  // WhatsApp checkout
proceedToBuy(): void {

  const items = this.cartItems();

  if (!items.length) return;

  const orderDetails = items.map((item, index) => {
    const itemTotal = item.price * item.quantity;

    return `${index + 1}. ${item.name}
Price: Rs. ${item.price}
Size: ${item.size || 'Not selected'}
Quantity: ${item.quantity}
Total: Rs. ${itemTotal}`;

  }).join('\n\n');

  const message = `Hello, I want to place an order:

${orderDetails}

Total Amount: Rs. ${this.cartTotal()}`;

  const url = `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;

  // Open WhatsApp
  window.open(url, '_blank');

  // Clear cart and LocalStorage
  this.cartService.clearCart();

}

}
