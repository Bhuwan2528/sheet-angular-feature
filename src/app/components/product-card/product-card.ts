
import { Component, Input, inject } from '@angular/core';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCardComponent {

  @Input({ required: true }) product!: Product;

  private cartService = inject(CartService);
  private toastr = inject(ToastrService);

  addToCart(): void {

    this.cartService.addToCart(this.product);

    // this.toastr.success(
    //   'Product successfully added to cart!',
    //   'Added to Cart'
    // );

  }

}
