import React from 'react';
import { Recipe } from '../types';
import { Card, Form, Button } from 'react-bootstrap';

interface Props {
  recipes: Recipe[];
  selectedRecipes: Recipe[];
  onRecipeSelect: (recipe: Recipe) => void;
  onShowDetail: (recipe: Recipe) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (recipeId: number) => void;
}

const RecipeList: React.FC<Props> = ({ recipes, selectedRecipes, onRecipeSelect, onShowDetail, onEdit, onDelete }) => {
  return (
    <div>
      <h2>レシピ一覧</h2>
      {recipes.map((recipe) => (
        <Card key={recipe.id} className="mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center flex-grow-1">
                <Form.Check 
                  type="checkbox"
                  id={`recipe-${recipe.id}`}
                  checked={selectedRecipes.some((r) => r.id === recipe.id)}
                  onChange={() => onRecipeSelect(recipe)}
                  className="me-3"
                />
                <div className="flex-grow-1">
                  <div onClick={() => onShowDetail(recipe)} style={{ cursor: 'pointer', fontWeight: 'bold' }}>
                    {recipe.name}
                  </div>
                  <div className="d-flex align-items-center text-muted small">
                    {recipe.rating && (
                      <span className="me-2">
                        {'⭐'.repeat(Math.floor(recipe.rating))} {recipe.rating}
                      </span>
                    )}
                    {recipe.category && (
                      <span className="badge bg-secondary me-2">{recipe.category}</span>
                    )}
                    {recipe.prepTime && recipe.cookTime && (
                      <span>🕐 {recipe.prepTime + recipe.cookTime}分</span>
                    )}
                  </div>
                  {recipe.tags && recipe.tags.length > 0 && (
                    <div className="mt-1">
                      {recipe.tags.map(tag => (
                        <span key={tag} className="badge bg-info me-1">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <Button variant="outline-primary" size="sm" className="me-2" onClick={() => onEdit(recipe)}>編集</Button>
                <Button variant="outline-danger" size="sm" onClick={() => onDelete(recipe.id)}>削除</Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      ))}
    </div>
  );
};

export default RecipeList;
