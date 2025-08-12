import React, { useState } from 'react';
import { Recipe, Ingredient } from '../types';
import { ListGroup, Form, Button } from 'react-bootstrap';

interface Props {
  selectedRecipes: Recipe[];
}

interface ShoppingItem extends Ingredient {
  checked: boolean;
  recipes: string[];
}

const ShoppingList: React.FC<Props> = ({ selectedRecipes }) => {
  const [checkedItems, setCheckedItems] = useState<{[key: string]: boolean}>({});

  const categorizeIngredient = (ingredientName: string): string => {
    const name = ingredientName.toLowerCase();
    
    // 野菜
    if (name.includes('玉ねぎ') || name.includes('たまねぎ') || name.includes('人参') || name.includes('にんじん') || 
        name.includes('じゃがいも') || name.includes('大根') || name.includes('キャベツ') || name.includes('きゃべつ') ||
        name.includes('レタス') || name.includes('トマト') || name.includes('きゅうり') || name.includes('なす') ||
        name.includes('ピーマン') || name.includes('もやし') || name.includes('白菜') || name.includes('ほうれん草') ||
        name.includes('小松菜') || name.includes('ネギ') || name.includes('ねぎ') || name.includes('にんにく') ||
        name.includes('生姜') || name.includes('しょうが') || name.includes('ごぼう') || name.includes('れんこん') ||
        name.includes('かぼちゃ') || name.includes('ブロッコリー') || name.includes('アスパラ')) {
      return '野菜';
    }
    
    // 肉類
    if (name.includes('豚') || name.includes('牛') || name.includes('鶏') || name.includes('肉') || 
        name.includes('ベーコン') || name.includes('ハム') || name.includes('ソーセージ') || name.includes('ひき肉')) {
      return '肉類';
    }
    
    // 魚類
    if (name.includes('魚') || name.includes('鮭') || name.includes('さけ') || name.includes('まぐろ') ||
        name.includes('鯖') || name.includes('さば') || name.includes('あじ') || name.includes('いわし') ||
        name.includes('たら') || name.includes('海老') || name.includes('えび') || name.includes('いか') ||
        name.includes('たこ') || name.includes('貝') || name.includes('刺身') || name.includes('切り身')) {
      return '魚類';
    }
    
    // 調味料
    if (name.includes('醤油') || name.includes('みりん') || name.includes('酒') || name.includes('塩') ||
        name.includes('胡椒') || name.includes('こしょう') || name.includes('砂糖') || name.includes('味噌') ||
        name.includes('酢') || name.includes('油') || name.includes('オイル') || name.includes('だし') ||
        name.includes('コンソメ') || name.includes('ソース') || name.includes('ケチャップ') || name.includes('マヨネーズ') ||
        name.includes('片栗粉') || name.includes('小麦粉') || name.includes('薄力粉') || name.includes('強力粉')) {
      return '調味料';
    }
    
    return 'その他';
  };

  const parseQuantity = (quantityStr: string) => {
    // 数値と単位を抽出
    const match = quantityStr.match(/(\d+(?:\.\d+)?)\s*([gグラムkg個こ本枚匹パック袋缶瓶ml].*)?/i);
    if (match) {
      const value = parseFloat(match[1]);
      const unit = match[2] ? match[2].toLowerCase().replace(/[グラム]/g, 'g') : '';
      return { value, unit, original: quantityStr };
    }
    return { value: 0, unit: '', original: quantityStr };
  };

  const combineQuantities = (quantities: string[]): string => {
    const parsed = quantities.map(q => parseQuantity(q));
    const unitGroups: { [unit: string]: number } = {};
    const others: string[] = [];

    parsed.forEach(({ value, unit, original }) => {
      if (value > 0 && unit) {
        const normalizedUnit = unit.replace(/[個こ]/g, '個').replace(/[本]/g, '本').replace(/[枚]/g, '枚');
        if (!unitGroups[normalizedUnit]) {
          unitGroups[normalizedUnit] = 0;
        }
        unitGroups[normalizedUnit] += value;
      } else {
        others.push(original);
      }
    });

    const combined: string[] = [];
    
    // グラム単位をキログラムに変換
    if (unitGroups['g']) {
      if (unitGroups['g'] >= 1000) {
        combined.push(`${(unitGroups['g'] / 1000).toFixed(1).replace('.0', '')}kg`);
      } else {
        combined.push(`${unitGroups['g']}g`);
      }
      delete unitGroups['g'];
    }
    
    // その他の単位
    Object.entries(unitGroups).forEach(([unit, value]) => {
      if (unit !== 'g') {
        combined.push(`${value}${unit}`);
      }
    });

    // 合計できない分量
    combined.push(...others);

    return combined.join(', ');
  };

  const getShoppingList = (): { [category: string]: ShoppingItem[] } => {
    const ingredientMap = new Map<string, { quantities: string[], recipes: string[], name: string }>();
    
    selectedRecipes.forEach((recipe) => {
      recipe.ingredients.forEach((ingredient) => {
        const key = ingredient.name.toLowerCase();
        if (ingredientMap.has(key)) {
          const existing = ingredientMap.get(key)!;
          existing.quantities.push(ingredient.quantity);
          if (!existing.recipes.includes(recipe.name)) {
            existing.recipes.push(recipe.name);
          }
        } else {
          ingredientMap.set(key, {
            quantities: [ingredient.quantity],
            recipes: [recipe.name],
            name: ingredient.name
          });
        }
      });
    });
    
    const items = Array.from(ingredientMap.entries()).map(([key, data]) => ({
      name: data.name,
      quantity: combineQuantities(data.quantities),
      checked: checkedItems[key] || false,
      recipes: data.recipes
    }));

    const categorized: { [category: string]: ShoppingItem[] } = {};
    
    items.forEach(item => {
      const category = categorizeIngredient(item.name);
      if (!categorized[category]) {
        categorized[category] = [];
      }
      categorized[category].push(item);
    });
    
    // カテゴリ内をアルファベット順にソート
    Object.keys(categorized).forEach(category => {
      categorized[category].sort((a, b) => a.name.localeCompare(b.name));
    });
    
    return categorized;
  };

  const handleCheckChange = (itemName: string) => {
    const key = itemName.toLowerCase();
    setCheckedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const clearCheckedItems = () => {
    setCheckedItems({});
  };

  const shoppingListByCategory = getShoppingList();
  const categoryOrder = ['野菜', '肉類', '魚類', '調味料', 'その他'];
  const allItems = Object.values(shoppingListByCategory).flat();
  const checkedCount = allItems.filter(item => checkedItems[item.name.toLowerCase()]).length;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>買い物リスト</h2>
        {allItems.length > 0 && (
          <Button variant="outline-secondary" size="sm" onClick={clearCheckedItems}>
            チェックをクリア
          </Button>
        )}
      </div>
      
      {selectedRecipes.length === 0 ? (
        <p className="text-muted">レシピを選択すると買い物リストが表示されます</p>
      ) : (
        <>
          <div className="mb-2 text-muted small">
            {allItems.length}項目 ({checkedCount}個完了)
          </div>
          
          {categoryOrder.map(categoryName => {
            const items = shoppingListByCategory[categoryName];
            if (!items || items.length === 0) return null;
            
            return (
              <div key={categoryName} className="mb-4">
                <h5 className="mb-2">
                  {categoryName === '野菜' && '🥬'} 
                  {categoryName === '肉類' && '🥩'} 
                  {categoryName === '魚類' && '🐟'} 
                  {categoryName === '調味料' && '🧂'} 
                  {categoryName === 'その他' && '📦'} 
                  {categoryName} ({items.length}項目)
                </h5>
                <ListGroup className="mb-3">
                  {items.map((item, index) => {
                    const isChecked = checkedItems[item.name.toLowerCase()] || false;
                    return (
                      <ListGroup.Item key={`${item.name}-${index}`} className={isChecked ? 'text-muted' : ''}>
                        <Form.Check 
                          type="checkbox"
                          id={`${categoryName}-ingredient-${index}`}
                          checked={isChecked}
                          onChange={() => handleCheckChange(item.name)}
                          label={
                            <div>
                              <div style={{ textDecoration: isChecked ? 'line-through' : 'none' }}>
                                <strong>{item.name}</strong> ({item.quantity})
                              </div>
                              <small className="text-muted">
                                使用レシピ: {item.recipes.join(', ')}
                              </small>
                            </div>
                          }
                        />
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default ShoppingList;