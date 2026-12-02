export interface ProductRequest {
  name: string;
  brand: string;
  category: string;
  description: string | null;
  specs: string | null;
  imageUrl?: string | null;
  price: number;
  stockQuantity: number;
}

export interface Product extends ProductRequest {
  id: number;
  createdAt: string | null;
  updatedAt: string | null;
}
