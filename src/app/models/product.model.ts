export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  currency: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  currency?: string;
}

export interface UpdateProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  currency?: string;
}

export interface PaginatedProducts {
  items: Product[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface ApiError {
  title: string;
  status: number;
  errors?: { [field: string]: string[] };
}
