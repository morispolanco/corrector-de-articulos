
export interface Article {
  id: string;
  url: string;
  text: string;
}

export interface ErrorDetail {
  citaOriginal: string;
  fuenteURL: string;
  explicacionError: string;
  sugerenciaCorreccion: string;
}

export interface AnalysisResult {
  informeGeneral: string;
  errores: ErrorDetail[];
}
