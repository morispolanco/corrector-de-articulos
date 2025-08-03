import React from 'react';
import type { AnalysisResult, ErrorDetail } from '../types';
import { DownloadIcon } from './Icons';
import ErrorCard from './ErrorCard';

interface ReportProps {
  appState: 'input' | 'review' | 'report';
  reportData: AnalysisResult | null;
  reviewData: ErrorDetail[] | null;
  onDeleteError: (index: number) => void;
  onExport: () => void;
}

const Report: React.FC<ReportProps> = ({ appState, reportData, reviewData, onDeleteError, onExport }) => {
  if (appState === 'input') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-8">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-xl font-semibold">El informe del análisis aparecerá aquí.</h3>
        <p className="mt-2 max-w-md">Completa los campos de la izquierda y haz clic en "Analizar Artículos" para comenzar.</p>
      </div>
    );
  }

  if (appState === 'review') {
    return (
      <div id="review-content" className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 h-full overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Revisar Errores Detectados</h2>
          <p className="text-gray-600 mt-2">Elimina las fichas que no consideres errores. Cuando termines, haz clic en "Generar Informe" para obtener el resumen final.</p>
        </div>
        {reviewData && reviewData.length > 0 ? (
          <div className="space-y-6">
            {reviewData.map((error, index) => (
              <ErrorCard key={index} error={error} index={index} isReviewMode={true} onDelete={onDeleteError} />
            ))}
          </div>
        ) : (
          <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 p-6 rounded-lg text-center">
            <p className="text-lg font-medium">No se encontraron errores potenciales o ya has eliminado todos.</p>
            <p className="text-sm mt-1">Puedes generar el informe para confirmarlo.</p>
          </div>
        )}
      </div>
    );
  }

  if (appState === 'report' && reportData) {
    return (
      <div id="report-content" className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 h-full overflow-y-auto">
        <div className="flex justify-between items-start mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Informe de Análisis Final</h2>
          {reportData.errores.length > 0 && (
            <button
              onClick={onExport}
              className="flex items-center justify-center px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <DownloadIcon />
              Exportar HTML
            </button>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg mb-8 shadow-sm">
          <h3 className="text-2xl font-semibold text-blue-800 mb-3">Resumen General</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{reportData.informeGeneral}</p>
        </div>
        
        <div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-6">Errores Confirmados</h3>
          {reportData.errores.length > 0 ? (
            <div className="space-y-6">
              {reportData.errores.map((error, index) => (
                <ErrorCard key={index} error={error} index={index} isReviewMode={false} />
              ))}
            </div>
          ) : (
            <div className="bg-green-100 border border-green-200 text-green-800 p-6 rounded-lg text-center">
              <p className="text-lg font-medium">¡Excelente! No se incluyeron errores en el informe final.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null; // Fallback
};

export default Report;
