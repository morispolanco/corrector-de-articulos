import React from 'react';
import type { ErrorDetail } from '../types';
import { TrashIcon } from './Icons';

interface ErrorCardProps {
  error: ErrorDetail;
  index: number;
  isReviewMode: boolean;
  onDelete?: (index: number) => void;
}

const ErrorCard: React.FC<ErrorCardProps> = ({ error, index, isReviewMode, onDelete }) => {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-md transform hover:-translate-y-1 transition-transform duration-300 relative animate-fade-in">
      {isReviewMode && onDelete && (
        <button
          onClick={() => onDelete(index)}
          className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full -mt-1 -mr-1"
          aria-label="Eliminar error"
        >
          <TrashIcon />
        </button>
      )}
      <blockquote className="border-l-4 border-red-400 pl-4 italic text-gray-600 my-2 text-lg">
        "{error.citaOriginal}"
      </blockquote>
      <p className="text-sm text-gray-500 mb-4">
        <strong>Fuente:</strong> <a href={error.fuenteURL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{error.fuenteURL || 'No proporcionada'}</a>
      </p>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-4 mt-4">
        <div>
          <h4 className="font-semibold text-red-700 mb-2">Explicación del Error:</h4>
          <p className="text-gray-700 bg-red-50 p-4 rounded-md border border-red-100">{error.explicacionError}</p>
        </div>
        <div>
          <h4 className="font-semibold text-green-700 mb-2">Sugerencia de Corrección:</h4>
          <p className="text-green-900 bg-green-100 p-4 rounded-md border border-green-200 font-medium">{error.sugerenciaCorreccion}</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorCard;
