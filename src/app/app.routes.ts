
import { Routes } from '@angular/router';
import { ShopComponent } from './pages/shop/shop';
import { CartComponent } from './pages/cart/cart';


export const routes: Routes = [

  {
    path: '',
    redirectTo: 'shop',
    pathMatch: 'full'
  },

  {
    path: 'shop',
    component: ShopComponent
  },

  {
    path: 'cart',
    component: CartComponent
  },

//   {
//     path: '**',
//     redirectTo: 'shop'
//   }

];
