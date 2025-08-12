import React, { useState } from 'react';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { Recipe } from '../types';

interface Props {
  show: boolean;
  onHide: () => void;
  onImport: (recipe: Omit<Recipe, 'id'>) => void;
}

const RecipeImporter: React.FC<Props> = ({ show, onHide, onImport }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewRecipe, setPreviewRecipe] = useState<Omit<Recipe, 'id'> | null>(null);

  const extractRecipeFromText = (text: string): Omit<Recipe, 'id'> => {
    const lines = text.split('\n').filter(line => line.trim());
    
    // タイトルを抽出（最初の行または<title>タグ）
    let name = 'インポートされたレシピ';
    const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      name = titleMatch[1].replace(/レシピ|作り方|料理/g, '').trim();
    } else if (lines.length > 0) {
      name = lines[0].substring(0, 50);
    }

    // 材料を抽出
    const ingredients = [];
    const ingredientPatterns = [
      /材料[:：]?\s*(.*?)(?=作り方|手順|調理|工程)/si,
      /【材料】(.*?)【/si,
      /＜材料＞(.*?)＜/si
    ];

    let ingredientText = '';
    for (const pattern of ingredientPatterns) {
      const match = text.match(pattern);
      if (match) {
        ingredientText = match[1];
        break;
      }
    }

    if (ingredientText) {
      const ingredientLines = ingredientText.split('\n').filter(line => line.trim());
      for (const line of ingredientLines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.match(/^[【＜]/)) {
          const parts = trimmed.split(/[：:\s]+/);
          if (parts.length >= 2) {
            ingredients.push({
              name: parts[0].replace(/[・•-]/g, '').trim(),
              quantity: parts.slice(1).join(' ').trim()
            });
          } else if (trimmed.length < 50) {
            ingredients.push({
              name: trimmed.replace(/[・•-]/g, '').trim(),
              quantity: '適量'
            });
          }
        }
      }
    }

    // 作り方を抽出
    let instructions = '作り方の詳細はWebサイトをご確認ください。';
    const instructionPatterns = [
      /作り方[:：]?\s*(.*?)(?=コツ|ポイント|備考|$)/si,
      /【作り方】(.*?)(?=【|$)/si,
      /＜作り方＞(.*?)(?=＜|$)/si,
      /手順[:：]?\s*(.*?)(?=$)/si
    ];

    for (const pattern of instructionPatterns) {
      const match = text.match(pattern);
      if (match && match[1].trim().length > 10) {
        instructions = match[1].trim().substring(0, 500);
        break;
      }
    }

    return {
      name: name.substring(0, 100),
      imageUrl: 'https://via.placeholder.com/150',
      ingredients: ingredients.slice(0, 20), // 最大20個まで
      instructions,
      category: '洋食', // デフォルト
      rating: 3.0,
      tags: ['インポート'],
      prepTime: 15,
      cookTime: 30
    };
  };

  const handleImport = async () => {
    if (!url.trim()) {
      setError('URLを入力してください');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 複数のプロキシサービスを試す
      const proxyUrls = [
        `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
        `https://corsproxy.io/?${encodeURIComponent(url)}`,
        `https://cors-anywhere.herokuapp.com/${url}`
      ];

      let htmlContent = '';
      let success = false;

      for (const proxyUrl of proxyUrls) {
        try {
          const response = await fetch(proxyUrl);
          if (response.ok) {
            const data = await response.json();
            htmlContent = data.contents || data;
            success = true;
            break;
          }
        } catch (proxyErr) {
          console.warn(`プロキシ ${proxyUrl} でエラー:`, proxyErr);
          continue;
        }
      }

      if (!success) {
        // プロキシが全て失敗した場合、手動入力モードを提供
        setError('自動取得に失敗しました。以下のテンプレートを使用して手動で入力してください。');
        const templateRecipe = {
          name: 'インポートしたレシピ',
          imageUrl: 'https://via.placeholder.com/150',
          ingredients: [
            { name: '材料1', quantity: '分量1' },
            { name: '材料2', quantity: '分量2' }
          ],
          instructions: 'こちらに作り方を入力してください。',
          category: '洋食',
          rating: 3.0,
          tags: ['インポート'],
          prepTime: 15,
          cookTime: 30
        };
        setPreviewRecipe(templateRecipe);
        return;
      }

      const recipe = extractRecipeFromText(htmlContent);
      
      if (recipe.ingredients.length === 0) {
        // 材料が抽出できない場合もテンプレートを提供
        const fallbackRecipe = {
          ...recipe,
          ingredients: [
            { name: '材料1', quantity: '分量1' },
            { name: '材料2', quantity: '分量2' }
          ]
        };
        setPreviewRecipe(fallbackRecipe);
        setError('材料の自動抽出に失敗しました。後で編集してください。');
      } else {
        setPreviewRecipe(recipe);
      }
    } catch (err) {
      setError(`取得エラー: ${err instanceof Error ? err.message : '不明なエラー'}`);
      console.error('Import error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (previewRecipe) {
      onImport(previewRecipe);
      handleClose();
    }
  };

  const handleClose = () => {
    setUrl('');
    setError(null);
    setPreviewRecipe(null);
    setLoading(false);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>レシピをWebから取り込み</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!previewRecipe ? (
          <>
            <Form.Group className="mb-3">
              <Form.Label>レシピページのURL</Form.Label>
              <Form.Control
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/recipe"
                disabled={loading}
              />
              <Form.Text className="text-muted">
                クックパッド、楽天レシピ、その他レシピサイトのURLを入力してください
              </Form.Text>
            </Form.Group>

            {error && (
              <Alert variant={previewRecipe ? "warning" : "danger"}>
                {error}
              </Alert>
            )}

            <div className="d-grid gap-2">
              <Button 
                variant="primary" 
                onClick={handleImport}
                disabled={loading || !url.trim()}
              >
                {loading && <Spinner as="span" animation="border" size="sm" className="me-2" />}
                {loading ? '取り込み中...' : 'レシピを取り込む'}
              </Button>
              
              <Button 
                variant="outline-secondary" 
                onClick={() => {
                  const templateRecipe = {
                    name: 'テンプレートレシピ',
                    imageUrl: 'https://via.placeholder.com/150',
                    ingredients: [
                      { name: '材料1', quantity: '分量1' },
                      { name: '材料2', quantity: '分量2' },
                      { name: '材料3', quantity: '分量3' }
                    ],
                    instructions: '1. 手順1を入力\n2. 手順2を入力\n3. 手順3を入力',
                    category: 'その他',
                    rating: 3.0,
                    tags: ['手動入力'],
                    prepTime: 15,
                    cookTime: 30
                  };
                  setPreviewRecipe(templateRecipe);
                }}
                disabled={loading}
              >
                📝 手動でテンプレート作成
              </Button>
            </div>
          </>
        ) : (
          <>
            <h5>レシピプレビュー</h5>
            <Alert variant="info">
              以下の内容でレシピを追加します。必要に応じて後から編集できます。
            </Alert>
            
            <div className="mb-3">
              <strong>料理名:</strong> {previewRecipe.name}
            </div>
            
            <div className="mb-3">
              <strong>材料 ({previewRecipe.ingredients.length}個):</strong>
              <ul className="mt-2">
                {previewRecipe.ingredients.slice(0, 5).map((ing, idx) => (
                  <li key={idx}>{ing.name} - {ing.quantity}</li>
                ))}
                {previewRecipe.ingredients.length > 5 && (
                  <li>...他{previewRecipe.ingredients.length - 5}個</li>
                )}
              </ul>
            </div>

            <div className="mb-3">
              <strong>作り方:</strong>
              <p className="mt-1" style={{ maxHeight: '100px', overflow: 'auto' }}>
                {previewRecipe.instructions.substring(0, 200)}
                {previewRecipe.instructions.length > 200 && '...'}
              </p>
            </div>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          キャンセル
        </Button>
        {previewRecipe && (
          <Button variant="primary" onClick={handleConfirmImport}>
            レシピを追加
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default RecipeImporter;