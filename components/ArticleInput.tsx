
import React from 'react';
import type { Article } from '../types';
import { TrashIcon } from './Icons';

interface ArticleInputProps {
  article: Article;
  index: number;
  onUpdate: (id: string, field: 'url' | 'text', value: string) => void;
  onRemove: (id: string) => void;
  isRemovable: boolean;
}

const ArticleInput: React.FC<ArticleInputProps> = ({ article, index, onUpdate, onRemove, isRemovable }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 relative animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-700">Artículo #{index + 1}</h3>
        {isRemovable && (
          <button
            onClick={() => onRemove(article.id)}
            className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full -mr-2 -mt-2"
            aria-label="Eliminar artículo"
          >
            <TrashIcon />
          </button>
        )}
      </div>
      <div className="space-y-4">
        <div>
          <label htmlFor={`url-${article.id}`} className="block text-sm font-medium text-gray-600 mb-1">
            URL del Artículo (Fuente)
          </label>
          <input
            id={`url-${article.id}`}
            type="text"
            value={article.url}
            onChange={(e) => onUpdate(article.id, 'url', e.target.value)}
            placeholder="https://ejemplo.com/mi-articulo"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>
        <div>
          <label htmlFor={`text-${article.id}`} className="block text-sm font-medium text-gray-600 mb-1">
            Pegar texto del artículo aquí
          </label>
          <textarea
            id={`text-${article.id}`}
            value={article.text}
            onChange={(e) => onUpdate(article.id, 'text', e.target.value)}
            placeholder="Escribe o pega el contenido del artículo de opinión..."
            rows={10}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 transition resize-y"
          />
        </div>
      </div>
    </div>
  );
};

export default ArticleInput;
