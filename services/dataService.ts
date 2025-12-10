import { MovieRecord, MonthlyTrend, UserMovie, GenreHeatmapData, MovieAnalysisResult } from '../types';

const MONTH_NAMES = [
  "1월", "2월", "3월", "4월", "5월", "6월", 
  "7월", "8월", "9월", "10월", "11월", "12월"
];

export const GENRES = ['액션', '로맨스', '코미디', '스릴러/공포', '드라마', 'SF/판타지', '애니메이션'];

// Helper to generate random integer
const getRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Generate 2000 historical records simulating 10 years
export const generateHistoricalData = (): { records: MovieRecord[], trends: MonthlyTrend[] } => {
  const records: MovieRecord[] = [];
  const startDate = new Date('2013-01-01').getTime();
  const endDate = new Date('2023-12-31').getTime();

  for (let i = 0; i < 2000; i++) {
    const randomTime = getRandomInt(startDate, endDate);
    const date = new Date(randomTime);
    const month = date.getMonth(); // 0-11
    
    // Assign Random Genre
    const genre = GENRES[Math.floor(Math.random() * GENRES.length)];
    
    let audience = getRandomInt(50000, 2000000);

    // 1. General Seasonality Weights
    // High season: Jul(6), Aug(7), Dec(11), Jan(0)
    if ([6, 7, 11, 0].includes(month)) {
      audience *= (Math.random() * 1.5 + 1.5); // 1.5x - 3.0x
    } 
    // Low season: Mar(2), Apr(3), Nov(10)
    else if ([2, 3, 10].includes(month)) {
      audience *= (Math.random() * 0.3 + 0.5); // 0.5x - 0.8x
    }

    // 2. Genre-Specific Seasonality (To make the heatmap interesting)
    if (genre === '액션' && [6, 7, 11, 0].includes(month)) audience *= 1.3; // Blockbuster seasons
    if (genre === '로맨스' && [1, 2, 11].includes(month)) audience *= 1.4; // Valentine, Spring, Christmas
    if (genre === '스릴러/공포' && [6, 7].includes(month)) audience *= 1.8; // Summer Horror
    if (genre === '애니메이션' && [0, 4, 6, 7, 11].includes(month)) audience *= 1.3; // School holidays & Children's day(May)
    if (genre === '드라마' && [8, 9, 10].includes(month)) audience *= 1.2; // Fall sentiment

    records.push({
      id: `movie_${i}`,
      title: `과거 흥행작 ${i}`,
      releaseDate: date,
      audience: Math.round(audience),
      monthIndex: month,
      genre: genre
    });
  }

  // Calculate Monthly Trends
  const trends: MonthlyTrend[] = MONTH_NAMES.map((name, index) => {
    const moviesInMonth = records.filter(r => r.monthIndex === index);
    const avg = moviesInMonth.reduce((sum, m) => sum + m.audience, 0) / (moviesInMonth.length || 1);
    
    // Determine if high season (simple logic: above overall average)
    const overallAvg = records.reduce((sum, r) => sum + r.audience, 0) / records.length;
    
    return {
      monthName: name,
      monthIndex: index,
      avgAudience: Math.round(avg),
      isHighSeason: avg > overallAvg
    };
  });

  return { records, trends };
};

export const calculateGenreHeatmap = (records: MovieRecord[]): GenreHeatmapData[] => {
  const result: GenreHeatmapData[] = [];

  GENRES.forEach(genre => {
    const monthlyAverages: (number | null)[] = [];
    
    for (let month = 0; month < 12; month++) {
      const movies = records.filter(r => r.genre === genre && r.monthIndex === month);
      if (movies.length === 0) {
        monthlyAverages.push(null);
      } else {
        const avg = movies.reduce((sum, m) => sum + m.audience, 0) / movies.length;
        monthlyAverages.push(avg);
      }
    }
    result.push({ genre, monthlyAverages });
  });

  return result;
};

export const calculateStatistics = (records: MovieRecord[]) => {
  if (records.length === 0) return { correlation: 0, impact: 0 };

  const monthlySums = new Array(12).fill(0);
  const monthlyCounts = new Array(12).fill(0);

  records.forEach(r => {
    monthlySums[r.monthIndex] += r.audience;
    monthlyCounts[r.monthIndex]++;
  });

  // Average audience per month
  const monthlyAvgs = monthlySums.map((sum, i) => monthlyCounts[i] ? sum / monthlyCounts[i] : 0);
  
  // Overall Average
  const overallAvg = records.reduce((sum, r) => sum + r.audience, 0) / records.length;

  // Define High Season for this dataset (months above average)
  const highSeasonIndices = monthlyAvgs.map((avg, i) => avg > overallAvg ? i : -1).filter(i => i !== -1);

  // Correlation (Pearson) between Month Strength (Avg) and Actual Audience
  // This tells us how much the "Season" explains the "Audience Size".
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
  const n = records.length;

  records.forEach(r => {
    const x = monthlyAvgs[r.monthIndex]; // Independent var: Season Strength
    const y = r.audience;                // Dependent var: Actual Performance
    
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    sumY2 += y * y;
  });

  const numerator = (n * sumXY) - (sumX * sumY);
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  const correlation = denominator === 0 ? 0 : numerator / denominator;

  // Impact: Avg High Season Audience vs Avg Low Season Audience
  const highSeasonRecords = records.filter(r => highSeasonIndices.includes(r.monthIndex));
  const lowSeasonRecords = records.filter(r => !highSeasonIndices.includes(r.monthIndex));

  const avgHigh = highSeasonRecords.length ? highSeasonRecords.reduce((s, r) => s + r.audience, 0) / highSeasonRecords.length : 0;
  const avgLow = lowSeasonRecords.length ? lowSeasonRecords.reduce((s, r) => s + r.audience, 0) / lowSeasonRecords.length : 0;

  const impact = avgLow > 0 ? ((avgHigh - avgLow) / avgLow) * 100 : 0;

  return { correlation, impact };
};

export const analyzeMoviePotential = (
  movie: UserMovie, 
  heatmapData: GenreHeatmapData[],
  historicalRecords: MovieRecord[]
): MovieAnalysisResult => {
  // 1. Find the heatmap row for this genre
  // If genre not found (e.g., custom genre), use '드라마' as fallback or average of all
  const genreData = heatmapData.find(h => h.genre === movie.genre) || heatmapData.find(h => h.genre === '드라마');
  
  // Calculate stats for this specific genre using historical records
  // Filter records to only match the movie's genre
  let genreRecords = historicalRecords.filter(r => r.genre === movie.genre);
  if (genreRecords.length === 0) {
    // Fallback if no records found for this genre (e.g. unknown genre), use all or a default
    genreRecords = historicalRecords.filter(r => r.genre === '드라마');
    if (genreRecords.length === 0) genreRecords = historicalRecords;
  }
  
  const { correlation, impact } = calculateStatistics(genreRecords);
  
  if (!genreData) {
    return {
      score: 50,
      currentPotential: 0,
      bestMonthIndex: movie.monthIndex,
      bestPotential: 0,
      potentialIncrease: 0,
      reasoning: "데이터 부족으로 상세 분석이 어렵습니다.",
      genreCorrelation: correlation,
      seasonalityImpact: impact
    };
  }

  const monthlyAvgs = genreData.monthlyAverages.map(v => v || 0);
  
  // 2. Get value for current scheduled month
  const currentPotential = monthlyAvgs[movie.monthIndex];
  
  // 3. Find the best month (highest average)
  const maxPotential = Math.max(...monthlyAvgs);
  const bestMonthIndex = monthlyAvgs.indexOf(maxPotential);
  
  // 4. Calculate Score (0-100)
  // Simple ratio: (current / max) * 100
  const rawScore = maxPotential > 0 ? (currentPotential / maxPotential) * 100 : 0;
  const score = Math.round(rawScore);

  // 5. Calculate potential increase
  const increase = currentPotential > 0 
    ? ((maxPotential - currentPotential) / currentPotential) * 100 
    : 0;

  // 6. Reasoning Text
  let reasoning = "";
  if (movie.monthIndex === bestMonthIndex) {
    reasoning = `현재 선택하신 ${movie.monthName}은 '${movie.genre}' 장르가 역사적으로 가장 흥행했던 최적의 시기입니다.`;
  } else {
    reasoning = `'${movie.genre}' 장르는 역사적으로 ${MONTH_NAMES[bestMonthIndex]}에 가장 높은 관객수를 기록했습니다. 개봉일을 조정하면 이론상 약 ${increase.toFixed(0)}%의 관객 증가 효과를 기대할 수 있습니다.`;
  }

  return {
    score,
    currentPotential: Math.round(currentPotential),
    bestMonthIndex,
    bestPotential: Math.round(maxPotential),
    potentialIncrease: Math.round(increase),
    reasoning,
    genreCorrelation: correlation,
    seasonalityImpact: impact
  };
};

export const parseCSV = (csvText: string): UserMovie[] => {
  const lines = csvText.trim().split('\n');
  const result: UserMovie[] = [];
  
  // Header detection logic
  // KOBIS and other systems often have metadata in the first few rows (e.g., header at row 4).
  // We scan the first 20 lines for known column headers.
  let headerIndex = -1;
  for (let i = 0; i < Math.min(lines.length, 20); i++) {
    const line = lines[i];
    // Check for '영화명' (Movie Name) which is a standard column in KOBIS
    if (line.includes('영화명') || line.includes('Movie') || line.includes('movieNm')) {
      headerIndex = i;
      break;
    }
  }

  // Default column indices (based on sample format: Title, Date, Genre)
  let titleIdx = 0;
  let dateIdx = 1;
  let genreIdx = 2;

  let startIndex = 0;

  if (headerIndex !== -1) {
    startIndex = headerIndex + 1; // Data starts after header
    
    // Parse header to map columns dynamically
    const headerLine = lines[headerIndex];
    // Simple splitting by comma. Note: Doesn't handle quotes within headers perfectly but sufficient for standard files.
    const headers = headerLine.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    // Update indices based on header names
    const tIdx = headers.findIndex(h => h.includes('영화명') || h.toLowerCase() === 'movie' || h.toLowerCase() === 'title' || h === 'movieNm');
    const dIdx = headers.findIndex(h => h.includes('개봉일') || h.includes('개봉예정일') || h.toLowerCase().includes('date') || h === 'openDt');
    const gIdx = headers.findIndex(h => h.includes('장르') || h.toLowerCase() === 'genre' || h === 'repGenreNm');

    if (tIdx !== -1) titleIdx = tIdx;
    if (dIdx !== -1) dateIdx = dIdx;
    if (gIdx !== -1) genreIdx = gIdx;
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(','); 
    
    // Basic validation
    if (parts.length <= Math.max(titleIdx, dateIdx)) continue;

    const title = parts[titleIdx]?.trim().replace(/^"|"$/g, '') || '';
    const dateStr = parts[dateIdx]?.trim().replace(/^"|"$/g, '') || '';
    
    // Genre Logic: Smart detection for text vs number
    let genre = parts[genreIdx]?.trim().replace(/^"|"$/g, '') || '';

    // If genre is empty OR is a number, try to find a better text field
    const isNumeric = (str: string) => !isNaN(Number(str)) && str !== '';

    if (isNumeric(genre) || !genre) {
       // Attempt 1: Look for exact match in known GENRES
       const foundGenre = parts.find(p => {
         const val = p.trim().replace(/^"|"$/g, '');
         return GENRES.some(g => val.includes(g));
       });

       if (foundGenre) {
         genre = foundGenre.trim().replace(/^"|"$/g, '');
       } else {
         // Attempt 2: Find first non-numeric string that is not title or date
         const textCandidate = parts.find((p, idx) => {
           if (idx === titleIdx || idx === dateIdx) return false;
           const val = p.trim().replace(/^"|"$/g, '');
           return !isNumeric(val) && val.length > 1; 
         });
         
         if (textCandidate) {
            genre = textCandidate.trim().replace(/^"|"$/g, '');
         } else {
            genre = '미분류';
         }
       }
    }
    
    // KOBIS date format might be YYYY-MM-DD or YYYY.MM.DD
    const cleanDateStr = dateStr.replace(/\./g, '-');
    const date = new Date(cleanDateStr);
    
    if (title && !isNaN(date.getTime())) {
      result.push({
        title,
        releaseDate: date,
        genre: genre || '미분류',
        monthIndex: date.getMonth(),
        monthName: MONTH_NAMES[date.getMonth()]
      });
    }
  }
  return result;
};

export const generateSampleCSV = () => {
  const content = "영화명,개봉예정일,장르\n썸머 워즈(가제),2024-07-15,액션\n겨울의 심장,2024-11-05,로맨스\n봄날의 곰,2024-05-20,드라마\n크리스마스 대소동,2024-12-24,애니메이션\n한여름의 비명,2024-08-10,스릴러/공포";
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  return URL.createObjectURL(blob);
};