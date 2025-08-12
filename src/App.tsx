import React, { useState, useEffect } from 'react';
import RecipeList from './components/RecipeList';
import RecipeForm from './components/RecipeForm';
import ShoppingList from './components/ShoppingList';
import RecipeDetailModal from './components/RecipeDetailModal';
import SearchFilter from './components/SearchFilter';
import RecipeImporter from './components/RecipeImporter';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Recipe } from './types';

const initialRecipes: Recipe[] = [
  {
    id: 1,
    name: '豚の生姜焼き',
    imageUrl: 'https://via.placeholder.com/150',
    ingredients: [
      { name: '豚ロース肉', quantity: '300g' },
      { name: '玉ねぎ', quantity: '1/2個' },
      { name: '生姜', quantity: '1かけ' },
      { name: '醤油', quantity: '大さじ3' },
      { name: 'みりん', quantity: '大さじ2' },
      { name: '酒', quantity: '大さじ2' },
    ],
    instructions: '豚肉と玉ねぎを炒め、調味料を加えて絡める。',
    rating: 4.5,
    category: '和食',
    tags: ['簡単', '定番'],
    prepTime: 10,
    cookTime: 15,
  },
  {
    id: 2,
    name: '鶏の唐揚げ',
    imageUrl: 'https://via.placeholder.com/150',
    ingredients: [
      { name: '鶏もも肉', quantity: '500g' },
      { name: '醤油', quantity: '大さじ3' },
      { name: 'にんにく', quantity: '1かけ' },
      { name: '生姜', quantity: '1かけ' },
      { name: '片栗粉', quantity: '適量' },
    ],
    instructions: '鶏肉に下味をつけ、片栗粉をまぶして揚げる。',
    rating: 4.8,
    category: '和食',
    tags: ['人気', '揚げ物'],
    prepTime: 20,
    cookTime: 10,
  },
];

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('recipes');
    return saved ? JSON.parse(saved) : initialRecipes;
  });
  const [selectedRecipes, setSelectedRecipes] = useState<Recipe[]>([]);
  const [, setShowDetailModal] = useState(false);
  const [selectedRecipeForDetail, setSelectedRecipeForDetail] = useState<Recipe | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showImporter, setShowImporter] = useState(false);

  useEffect(() => {
    localStorage.setItem('recipes', JSON.stringify(recipes));
  }, [recipes]);

  const handleAddRecipe = (recipe: Omit<Recipe, 'id'>) => {
    setRecipes((prevRecipes) => [
      ...prevRecipes,
      { ...recipe, id: Date.now() }, // 新しいIDを付与
    ]);
  };

  const handleUpdateRecipe = (updatedRecipe: Recipe) => {
    setRecipes((prevRecipes) =>
      prevRecipes.map((recipe) =>
        recipe.id === updatedRecipe.id ? updatedRecipe : recipe
      )
    );
    setEditingRecipe(null); // 編集モードを終了
  };

  const handleDeleteRecipe = (recipeId: number) => {
    setRecipes((prevRecipes) => prevRecipes.filter((recipe) => recipe.id !== recipeId));
    setSelectedRecipes((prevSelected) => prevSelected.filter((recipe) => recipe.id !== recipeId));
  };

  const handleRecipeSelect = (recipe: Recipe) => {
    setSelectedRecipes((prevSelected) => {
      if (prevSelected.some((r) => r.id === recipe.id)) {
        return prevSelected.filter((r) => r.id !== recipe.id);
      } else {
        return [...prevSelected, recipe];
      }
    });
  };

  const handleShowDetail = (recipe: Recipe) => {
    setSelectedRecipeForDetail(recipe);
    setShowDetailModal(true);
  };

  const handleCloseDetail = () => {
    setShowDetailModal(false);
    setSelectedRecipeForDetail(null);
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
  };

  const handleImportRecipe = (importedRecipe: Omit<Recipe, 'id'>) => {
    const newRecipe: Recipe = {
      ...importedRecipe,
      id: Date.now()
    };
    setRecipes(prevRecipes => [...prevRecipes, newRecipe]);
    setShowImporter(false);
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.ingredients.some(ing => ing.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === '' || recipe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(recipes.map(recipe => recipe.category).filter(Boolean) as string[]));

  return (
    <Container>
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center my-4">
            <h1>レシピ＆買い物リストアプリ</h1>
            <Button 
              variant="outline-success" 
              onClick={() => setShowImporter(true)}
            >
              📥 Webからレシピ取り込み
            </Button>
          </div>
        </Col>
      </Row>
      <Row>
        <Col md={8}>
          <RecipeForm onAddRecipe={handleAddRecipe} onUpdateRecipe={handleUpdateRecipe} editingRecipe={editingRecipe} setEditingRecipe={setEditingRecipe} />
          <hr />
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            categories={categories}
          />
          <RecipeList
            recipes={filteredRecipes}
            selectedRecipes={selectedRecipes}
            onRecipeSelect={handleRecipeSelect}
            onShowDetail={handleShowDetail}
            onEdit={handleEditRecipe}
            onDelete={handleDeleteRecipe}
          />
        </Col>
        <Col md={4}>
          <ShoppingList selectedRecipes={selectedRecipes} />
        </Col>
      </Row>
      <RecipeDetailModal recipe={selectedRecipeForDetail} onHide={handleCloseDetail} />
      <RecipeImporter 
        show={showImporter}
        onHide={() => setShowImporter(false)}
        onImport={handleImportRecipe}
      />
    </Container>
  );
}

export default App;