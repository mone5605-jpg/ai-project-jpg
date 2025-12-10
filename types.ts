export interface MovieRecord {
  id: string;
  title: string;
  releaseDate: Date;
  audience: number;
  monthIndex: number; // 0-11
  genre: string;
}

export interface MonthlyTrend {
  monthName: string;
  monthIndex: number;
  avgAudience: number;
  isHighSeason: boolean;
}

export interface UserMovie {
  title: string;
  releaseDate: Date;
  genre: string;
  monthIndex: number;
  monthName: string;
}

export interface GenreHeatmapData {
  genre: string;
  monthlyAverages: (number | null)[]; // Array of 12 values, null if no data
}

export interface MovieAnalysisResult {
  score: number; // 0 to 100
  currentPotential: number; // Avg audience for current month
  bestMonthIndex: number;
  bestPotential: number; // Avg audience for best month
  potentialIncrease: number; // Percentage increase
  reasoning: string;
  genreCorrelation: number;
  seasonalityImpact: number;
}

export enum AppStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  ANALYZING = 'analyzing',
  COMPLETE = 'complete'
}