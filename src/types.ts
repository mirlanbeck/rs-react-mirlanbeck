export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

export type CartItem = {
  id: number;
  quantity: number;
};

export type ListState = {
  items: Product[];
  status: 'idle' | 'succeeded' | 'loading' | 'failed';
  error: string | null;
};

export type CartState = {
  items: CartItem[];
};
