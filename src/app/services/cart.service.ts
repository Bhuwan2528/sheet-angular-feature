
import {
  Injectable,
  Inject,
  PLATFORM_ID,
  signal,
  computed
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Product } from '../models/product.model';

// Product details + quantity
export type CartItem = Product & {
  quantity: number;
  size?: string;
  color?: string;
};

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly storageKey = 'shopping_cart';

  private isBrowser: boolean;

  // Cart items
  cartItems = signal<CartItem[]>([]);

  // Total quantity of products
  cartCount = computed(() =>
    this.cartItems().reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  // Total subtotal
  cartTotal = computed(() =>
    this.cartItems().reduce(
      (total, item) => total + item.price * item.quantity,
      0
    )
  );

  constructor(@Inject(PLATFORM_ID) platformId: object) {

    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      this.loadCart();
    }

  }

  // Load cart from LocalStorage
  private loadCart(): void {

    const savedCart = localStorage.getItem(this.storageKey);

    if (savedCart) {

      try {

        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          this.cartItems.set(parsedCart);
        }

      } catch (error) {

        console.error('Unable to load cart:', error);
        this.cartItems.set([]);

      }

    }

  }

  // Save cart to LocalStorage
  private saveCart(): void {

    if (this.isBrowser) {

      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.cartItems())
      );

    }

  }

  // Add product to cart
  addToCart(product: Product): void {

    this.cartItems.update(items => {

      const existingProduct = items.find(
        item => String(item.id) === String(product.id)
      );

      if (existingProduct) {

        return items.map(item =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );

      }

      return [
        ...items,
        {
          ...product,
          quantity: 1
        }
      ];

    });

    this.saveCart();

    console.log('Product added to cart:', product.name);

  }

  // Update quantity
  updateQuantity(
    productId: Product['id'],
    change: number
  ): void {

    this.cartItems.update(items =>
      items.map(item => {

        if (String(item.id) === String(productId)) {

          return {
            ...item,
            quantity: Math.max(1, item.quantity + change)
          };

        }

        return item;

      })
    );

    this.saveCart();

  }

  // Remove product
  removeFromCart(productId: Product['id']): void {

    this.cartItems.update(items =>
      items.filter(
        item => String(item.id) !== String(productId)
      )
    );

    this.saveCart();

  }

  // Clear cart
  clearCart(): void {

    this.cartItems.set([]);

    this.saveCart();

  }

}
