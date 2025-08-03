import React, { useState, useCallback } from 'react';
import type { Article, AnalysisResult, ErrorDetail } from './types';
import { findErrorsInArticles, generateSummary } from './services/geminiService';
import ArticleInput from './components/ArticleInput';
import Report from './components/Report';
import Spinner from './components/Spinner';
import { PlusIcon, AnalyzeIcon, DocumentTextIcon } from './components/Icons';

type AppState = 'input' | 'review' | 'report';
type LoadingAction = 'analyze' | 'summarize' | null;

const App: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([
    { id: `article-${Date.now()}`, url: '', text: '' },
  ]);
  const [reviewableErrors, setReviewableErrors] = useState<ErrorDetail[] | null>(null);
  const [finalReport, setFinalReport] = useState<AnalysisResult | null>(null);
  const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>('input');

  const handleUpdateArticle = useCallback((id: string, field: 'url' | 'text', value: string) => {
    setArticles(prev =>
      prev.map(article =>
        article.id === id ? { ...article, [field]: value } : article
      )
    );
  }, []);

  const handleAddArticle = useCallback(() => {
    if (articles.length < 10) {
      setArticles(prev => [
        ...prev,
        { id: `article-${Date.now()}`, url: '', text: '' },
      ]);
    }
  }, [articles.length]);

  const handleRemoveArticle = useCallback((id: string) => {
    setArticles(prev => prev.filter(article => article.id !== id));
  }, []);

  const handleAnalyze = async () => {
    setError(null);
    setLoadingAction('analyze');
    setFinalReport(null);
    setReviewableErrors(null);
    try {
      const errors = await findErrorsInArticles(articles);
      setReviewableErrors(errors);
      setAppState('review');
    } catch (e: any) {
      setError(e.message || 'Ocurrió un error inesperado.');
      setAppState('input');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDeleteError = useCallback((indexToDelete: number) => {
    setReviewableErrors(prev =>
      prev ? prev.filter((_, index) => index !== indexToDelete) : null
    );
  }, []);

  const handleGenerateReport = async () => {
    if (reviewableErrors === null) return;
    setError(null);
    setLoadingAction('summarize');
    try {
      const summary = await generateSummary(reviewableErrors);
      setFinalReport({
        informeGeneral: summary,
        errores: reviewableErrors,
      });
      setAppState('report');
    } catch (e: any) {
      setError(e.message || 'Ocurrió un error inesperado.');
    } finally {
      setLoadingAction(null);
    }
  };
  
  const handleStartOver = useCallback(() => {
      setArticles([{ id: `article-${Date.now()}`, url: '', text: '' }]);
      setReviewableErrors(null);
      setFinalReport(null);
      setError(null);
      setAppState('input');
  }, []);


  const handleExport = () => {
    if (!finalReport) return;

    const reportContent = document.getElementById('report-content')?.innerHTML;
    if (!reportContent) return;

    const fullHtml = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Informe de Análisis de Artículos</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
            body { font-family: sans-serif; padding: 2rem; background-color: #f9fafb; }
            #report-content {
                background-color: transparent !important;
                border: none !important;
                box-shadow: none !important;
            }
        </style>
      </head>
      <body class="bg-gray-50">
        ${reportContent}
      </body>
      </html>
    `;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'informe_analisis.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isLoading = !!loadingAction;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-blue-600">Corrector de Artículos AI</h1>
          <p className="mt-2 text-lg text-gray-600 max-w-3xl mx-auto">
            {appState === 'input' && 'Pega tus artículos para encontrar errores y recibir sugerencias.'}
            {appState === 'review' && 'Revisa los errores detectados y descarta los que no apliquen.'}
            {appState === 'report' && 'Consulta el informe final y exporta los resultados.'}
          </p>
        </header>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6 max-w-4xl mx-auto" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-6">
              {articles.map((article, index) => (
                <ArticleInput
                  key={article.id}
                  article={article}
                  index={index}
                  onUpdate={handleUpdateArticle}
                  onRemove={handleRemoveArticle}
                  isRemovable={articles.length > 1 && appState === 'input'}
                />
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              {appState === 'input' && articles.length < 10 && (
                <button
                  onClick={handleAddArticle}
                  disabled={isLoading}
                  className="flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg shadow-md border border-blue-200 hover:bg-blue-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <PlusIcon />
                  Añadir Artículo
                </button>
              )}
              {appState === 'input' && (
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="flex items-center justify-center w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                  <AnalyzeIcon />
                  {loadingAction === 'analyze' ? 'Analizando...' : 'Analizar Artículos'}
                </button>
              )}
               {appState === 'review' && (
                <button
                  onClick={handleGenerateReport}
                  disabled={isLoading}
                  className="flex items-center justify-center w-full sm:w-auto px-8 py-3 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300 disabled:cursor-not-allowed"
                >
                  <DocumentTextIcon />
                  {loadingAction === 'summarize' ? 'Generando...' : 'Generar Informe'}
                </button>
              )}
              {appState === 'report' && (
                 <button
                  onClick={handleStartOver}
                  className="flex items-center justify-center w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
                >
                  <PlusIcon />
                  Analizar Nuevos Artículos
                </button>
              )}
            </div>
          </div>

          <div className="lg:sticky top-8 self-start" style={{ height: 'calc(100vh - 4rem)'}}>
            {isLoading ? <Spinner /> : 
              <Report 
                appState={appState}
                reviewData={reviewableErrors}
                reportData={finalReport}
                onDeleteError={handleDeleteError}
                onExport={handleExport}
              />
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
