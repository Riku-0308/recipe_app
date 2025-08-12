import React, { useState, useEffect } from 'react';
import { Recipe, Ingredient } from '../types';
import { Form, Button, Col, Row } from 'react-bootstrap';

interface Props {
  onAddRecipe: (recipe: Omit<Recipe, 'id'>) => void;
  onUpdateRecipe: (recipe: Recipe) => void;
  editingRecipe: Recipe | null;
  setEditingRecipe: (recipe: Recipe | null) => void;
}

const RecipeForm: React.FC<Props> = ({ onAddRecipe, onUpdateRecipe, editingRecipe, setEditingRecipe }) => {
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', quantity: '' }]);
  const [instructions, setInstructions] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [prepTime, setPrepTime] = useState<number>(0);
  const [cookTime, setCookTime] = useState<number>(0);

  useEffect(() => {
    if (editingRecipe) {
      setName(editingRecipe.name);
      setImageUrl(editingRecipe.imageUrl);
      setIngredients(editingRecipe.ingredients);
      setInstructions(editingRecipe.instructions);
      setRating(editingRecipe.rating || 0);
      setCategory(editingRecipe.category || '');
      setTags(editingRecipe.tags || []);
      setPrepTime(editingRecipe.prepTime || 0);
      setCookTime(editingRecipe.cookTime || 0);
    } else {
      setName('');
      setImageUrl('');
      setIngredients([{ name: '', quantity: '' }]);
      setInstructions('');
      setRating(0);
      setCategory('');
      setTags([]);
      setPrepTime(0);
      setCookTime(0);
    }
  }, [editingRecipe]);

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '' }]);
  };

  const removeIngredient = (indexToRemove: number) => {
    setIngredients(ingredients.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recipeData = { 
      name, 
      imageUrl, 
      ingredients, 
      instructions,
      rating: rating > 0 ? rating : undefined,
      category: category || undefined,
      tags: tags.length > 0 ? tags : undefined,
      prepTime: prepTime > 0 ? prepTime : undefined,
      cookTime: cookTime > 0 ? cookTime : undefined
    };
    
    if (editingRecipe) {
      onUpdateRecipe({
        ...editingRecipe,
        ...recipeData,
      });
    } else {
      onAddRecipe(recipeData);
    }
    setEditingRecipe(null);
  };

  const handleTagsChange = (tagsString: string) => {
    setTags(tagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0));
  };

  const handleCancelEdit = () => {
    setEditingRecipe(null);
  };

  return (
    <div>
      <h2>{editingRecipe ? 'レシピの編集' : '新しいレシピを追加'}</h2>
      <Form onSubmit={handleSubmit}>
        <Form.Group as={Row} className="mb-3">
          <Form.Label column sm={2}>料理名</Form.Label>
          <Col sm={10}>
            <Form.Control type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </Col>
        </Form.Group>

        <Form.Group as={Row} className="mb-3">
          <Form.Label column sm={2}>画像URL</Form.Label>
          <Col sm={10}>
            <Form.Control type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </Col>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>材料</Form.Label>
          {ingredients.map((ing, index) => (
            <Row key={index} className="mb-2 align-items-center">
              <Col>
                <Form.Control
                  type="text"
                  placeholder="材料名"
                  value={ing.name}
                  onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                  required
                />
              </Col>
              <Col>
                <Form.Control
                  type="text"
                  placeholder="分量"
                  value={ing.quantity}
                  onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                  required
                />
              </Col>
              <Col xs="auto">
                <Button variant="outline-danger" size="sm" onClick={() => removeIngredient(index)}>
                  削除
                </Button>
              </Col>
            </Row>
          ))}
          <Button variant="secondary" size="sm" onClick={addIngredient}>
            材料を追加
          </Button>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>作り方</Form.Label>
          <Form.Control as="textarea" rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="作り方を入力してください（任意）" />
        </Form.Group>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>評価 (1-5)</Form.Label>
              <Form.Control 
                type="number" 
                min="0" 
                max="5" 
                step="0.1"
                value={rating} 
                onChange={(e) => setRating(parseFloat(e.target.value) || 0)} 
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>カテゴリ</Form.Label>
              <Form.Control 
                type="text" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                placeholder="例: 和食, 洋食, 中華"
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3">
          <Form.Label>タグ (カンマ区切り)</Form.Label>
          <Form.Control 
            type="text" 
            value={tags.join(', ')} 
            onChange={(e) => handleTagsChange(e.target.value)}
            placeholder="例: 簡単, 定番, 人気"
          />
        </Form.Group>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>準備時間 (分)</Form.Label>
              <Form.Control 
                type="number" 
                min="0"
                value={prepTime} 
                onChange={(e) => setPrepTime(parseInt(e.target.value) || 0)} 
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label>調理時間 (分)</Form.Label>
              <Form.Control 
                type="number" 
                min="0"
                value={cookTime} 
                onChange={(e) => setCookTime(parseInt(e.target.value) || 0)} 
              />
            </Form.Group>
          </Col>
        </Row>

        <Button type="submit" variant="primary" className="me-2">{editingRecipe ? 'レシピを更新' : 'レシピを追加'}</Button>
        {editingRecipe && (
          <Button type="button" variant="secondary" onClick={handleCancelEdit}>
            キャンセル
          </Button>
        )}
      </Form>
    </div>
  );
};

export default RecipeForm;
