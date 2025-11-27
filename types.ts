export enum PredictionType {
  CALL = 'COMPRA',
  PUT = 'VENDA',
  NEUTRAL = 'NEUTRO'
}

export interface AnalysisResult {
  prediction: PredictionType;
  confidence: number;
  reasoning: string;
  strategies: string[];
  keyLevels: {
    support: string;
    resistance: string;
  };
  trend: 'ALTA' | 'BAIXA' | 'LATERAL';
  entryTime: string;
  riskSuggestion: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  imageUrl: string;
  result: AnalysisResult;
  outcome?: 'WIN' | 'LOSS'; // New field for feedback
}