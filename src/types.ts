export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Recipe {
  id: number;
  name: string;
  imageUrl: string;
  ingredients: Ingredient[];
  instructions: string;
  rating?: number;
  category?: string;
  tags?: string[];
  prepTime?: number;
  cookTime?: number;
}
