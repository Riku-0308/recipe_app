import React from 'react';
import { Recipe } from '../types';
import { Modal, Button } from 'react-bootstrap';

interface Props {
  recipe: Recipe | null;
  onHide: () => void;
}

const RecipeDetailModal: React.FC<Props> = ({ recipe, onHide }) => {
  if (!recipe) {
    return null;
  }

  return (
    <Modal show={!!recipe} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{recipe.name}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <img src={recipe.imageUrl} alt={recipe.name} className="img-fluid mb-3" />
        <h5>材料</h5>
        <ul>
          {recipe.ingredients.map((ing, index) => (
            <li key={index}>{ing.name} ({ing.quantity})</li>
          ))}
        </ul>
        <h5>作り方</h5>
        <p>{recipe.instructions}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          閉じる
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RecipeDetailModal;
