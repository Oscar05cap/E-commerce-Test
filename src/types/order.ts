// ERR-08 (Intencional para KintsuGit Code): Uso explícito de `any` en DTOs de orden
export interface CreateOrderItemDTO {
  productId: number;
  quantity: number;
  unitPrice?: any;
}

export interface CreateOrderDTO {
  shippingAddress: string;
  paymentMethod: string;
  couponCode?: string | null;
  items: CreateOrderItemDTO[];
  clientTotal?: any;
  extraMetadata?: any;
}

export interface OrderRecord {
  id: number;
  folio: string;
  user_id: number;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total: number;
  coupon_code: string | null;
  status: string;
  created_at: string;
}
