export interface Home {
  _id?: string;      // ← MongoDB uses _id as string, not id as number
  homeName: string;
  src: string;
  description: string;
  price: string;
  location?: string;
  bedrooms?: number;
  bathrooms?: number;
  type?: string;
}