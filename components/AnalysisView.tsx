import React, { useMemo, useState } from 'react';
import {
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
  Area
} from 'recharts';
import { MonthlyTrend, UserMovie, MovieRecord, MovieAnalysisResult } from '../types';
import { Calendar, AlertTriangle, CheckCircle, TrendingUp, Grid3X3, Info, MousePointerClick, Filter } from 'lucide-react';
import { calculateGenreHeatmap, analyzeMoviePotential, GENRES } from '../services/dataService';
import RecommendationModal from './RecommendationModal';

interface AnalysisViewProps {
  trends: MonthlyTrend[];
  userMovies: UserMovie[];
  historicalRecords: MovieRecord[];
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ trends, userMovies, historicalRecords, onReset }) => {
  const [selectedMovie, setSelectedMovie] = useState<UserMovie | null>(null);
  const [analysisResult, setAnalysisResult] = useState<MovieAnalysisResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>('전체');

  // Heatmap calculation
  const heatmapData = useMemo(() => calculateGenreHeatmap(historicalRecords), [historicalRecords]);

  // Filter user movies based on selected genre
  const filteredUserMovies = useMemo(() => {
    return selectedGenre === '전체' 
      ? userMovies 
      : userMovies.filter(m => m.genre === selectedGenre);
  }, [userMovies, selectedGenre]);

  // Combine data for the chart dynamically based on filter
  const chartData = useMemo(() => {
    return trends.map(trend => {
      // Determine the trend value to show: Global or Genre-Specific
      let trendValue = trend.avgAudience;
      
      if (selectedGenre !== '전체') {
        const genreData = heatmapData.find(h => h.genre === selectedGenre);
        // If data exists, use it. Otherwise 0.
        trendValue = (genreData?.monthlyAverages[trend.monthIndex] ?? 0) as number;
      }

      // Filter movies for this specific month AND genre (using already filtered list)
      const moviesInThisMonth = filteredUserMovies.filter(m => m.monthIndex === trend.monthIndex);
      
      return {
        name: trend.monthName,
        avgAudience: trendValue,
        // Position scatter point on the trend line (or 0 if no trend data)
        userMovies: moviesInThisMonth.length > 0 ? trendValue : null, 
        movieDetails: moviesInThisMonth
      };
    });
  }, [trends, heatmapData, selectedGenre, filteredUserMovies]);

  // Find min/max for heatmap color scaling
  const allHeatmapValues = heatmapData.flatMap(d => d.monthlyAverages.filter(v => v !== null) as number[]);
  const maxHeatmapVal = Math.max(...allHeatmapValues);
  const minHeatmapVal = Math.min(...allHeatmapValues);

  // Helper for heatmap cell color
  const getCellColor = (value: number | null) => {
    if (value === null) return 'bg-gray-50';
    // Normalize 0 to 1
    const ratio = (value - minHeatmapVal) / (maxHeatmapVal - minHeatmapVal);
    // Use opacity of a red color: rgba(220, 38, 38, alpha)
    return { backgroundColor: `rgba(220, 38, 38, ${0.1 + (ratio * 0.9)})`, color: ratio > 0.5 ? 'white' : 'black' };
  };

  const getSeasonTag = (date: Date): string => {
    const month = date.getMonth(); // 0-11 (Jan is 0)
    const day = date.getDate();

    if ((month === 11 && day > 20) || month === 0) return "연말연시 특수";
    if (month === 6 || month === 7) return "여름방학 성수기";
    if (month === 8 || month === 1) return "명절 특수(추석/설날) 가능성";
    return "평수기";
  };

  const overallAvg = trends.reduce((sum, t) => sum + t.avgAudience, 0) / trends.length;

  const handleMovieClick = (movie: UserMovie) => {
    // Pass historicalRecords to calculate genre-specific statistics
    const result = analyzeMoviePotential(movie, heatmapData, historicalRecords);
    setSelectedMovie(movie);
    setAnalysisResult(result);
    setIsModalOpen(true);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const trendData = payload.find((p: any) => p.dataKey === 'avgAudience');
      const movieData = payload.find((p: any) => p.dataKey === 'userMovies');

      return (
        <div className="bg-white p-4 border border-gray-200 shadow-lg rounded-lg">
          <p className="font-bold text-gray-800 border-b pb-2 mb-2">{label}</p>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-indigo-200 rounded-full"></div>
            <span className="text-sm text-gray-600">
              {selectedGenre === '전체' ? '평균 관객수' : `${selectedGenre} 평균 관객수`}: {trendData?.value.toLocaleString()}명
            </span>
          </div>
          
          {movieData && movieData.payload.movieDetails && movieData.payload.movieDetails.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-rose-600 mb-1">개봉 예정작 ({selectedGenre === '전체' ? '전체' : selectedGenre}):</p>
              {movieData.payload.movieDetails.map((m: UserMovie, idx: number) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-lg">⭐</span>
                  <span className="text-sm font-medium text-gray-800">{m.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">분석 결과 리포트</h2>
          <p className="text-gray-500">역대 계절적 흥행 패턴 vs 내 영화 개봉일 비교</p>
        </div>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors whitespace-nowrap"
        >
          다른 리스트 분석하기
        </button>
      </div>

      {/* Genre Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 mb-8 flex items-center gap-4 shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 text-gray-700 flex-shrink-0">
           <Filter className="w-5 h-5" />
           <span className="font-medium hidden sm:inline">장르 필터:</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar w-full">
           <button 
             onClick={() => setSelectedGenre('전체')}
             className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap border ${selectedGenre === '전체' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
           >
             전체
           </button>
           {GENRES.map(g => (
             <button
                key={g}
                onClick={() => setSelectedGenre(g)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap border ${selectedGenre === g ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
             >
               {g}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 space-y-8">
          {/* 1. Seasonality Line Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                {selectedGenre === '전체' ? '시기별 흥행 파동' : `시기별 [${selectedGenre}] 흥행 파동`} & 내 영화 위치
              </h3>
              <div className="flex gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-indigo-500 opacity-20"></div>
                  <span>{selectedGenre === '전체' ? '역대 평균' : `${selectedGenre} 평균`} 추세</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                  <span>내 영화 (Target)</span>
                </div>
              </div>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} tickFormatter={(value) => `${(value / 10000).toFixed(0)}만`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="avgAudience" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTrend)" activeDot={{ r: 6 }} />
                  <Scatter dataKey="userMovies" fill="#e11d48" shape="star" r={10} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Genre Heatmap */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Grid3X3 className="w-5 h-5 text-indigo-600" />
                장르와 개봉 월의 궁합표 (Heatmap)
              </h3>
              <div className="text-xs text-gray-500">
                색상이 진할수록 흥행 확률 높음
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[600px]">
                {/* Header Row */}
                <div className="grid grid-cols-[100px_repeat(12,_1fr)] gap-1 mb-1">
                  <div className="font-semibold text-xs text-gray-500 flex items-end justify-center pb-2">장르 \ 월</div>
                  {trends.map(t => (
                    <div key={t.monthIndex} className="font-semibold text-xs text-center text-gray-600">{t.monthIndex + 1}월</div>
                  ))}
                </div>
                
                {/* Data Rows */}
                {heatmapData.map((row) => {
                  const isDimmed = selectedGenre !== '전체' && selectedGenre !== row.genre;
                  return (
                    <div 
                      key={row.genre} 
                      className={`grid grid-cols-[100px_repeat(12,_1fr)] gap-1 mb-1 transition-opacity duration-300 ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
                    >
                      <div className="text-xs font-medium text-gray-700 flex items-center justify-end pr-3">{row.genre}</div>
                      {row.monthlyAverages.map((val, idx) => {
                        const style = getCellColor(val);
                        return (
                          <div 
                            key={idx} 
                            className="h-8 rounded-sm flex items-center justify-center text-[10px] transition-all hover:scale-105 hover:z-10 cursor-default"
                            style={style}
                            title={`${row.genre} / ${idx+1}월: 평균 ${val?.toLocaleString()}명`}
                          >
                            {val ? `${(val / 10000).toFixed(0)}만` : '-'}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Insights Section */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {selectedGenre === '전체' ? '전체 리스트' : `${selectedGenre} 리스트`} ({filteredUserMovies.length})
            </h3>
            <span className="text-xs text-gray-500 flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full">
               <MousePointerClick className="w-3 h-3" /> 클릭하여 상세분석
            </span>
          </div>
          
          <div className="space-y-4 h-full overflow-y-auto pr-2 custom-scrollbar max-h-[800px]">
            {filteredUserMovies.length === 0 ? (
               <div className="text-center py-10 text-gray-400">
                 <p>해당 장르의 영화가 없습니다.</p>
               </div>
            ) : (
              filteredUserMovies.map((movie, idx) => {
                // Get trend for this movie's month
                const monthTrend = trends[movie.monthIndex];
                const isPeak = monthTrend.avgAudience > overallAvg * 1.1; // 10% above average
                const isLow = monthTrend.avgAudience < overallAvg * 0.9; // 10% below average
                const seasonTag = getSeasonTag(movie.releaseDate);
                
                return (
                  <div 
                    key={idx} 
                    onClick={() => handleMovieClick(movie)}
                    className={`p-5 rounded-lg border transition-all cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98] ${isPeak ? 'border-green-200 bg-green-50 hover:bg-green-100' : isLow ? 'border-amber-200 bg-amber-50 hover:bg-amber-100' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900 flex items-center gap-2">
                          {movie.title}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                          <Calendar className="w-3 h-3" />
                          <span>{movie.releaseDate.toLocaleDateString()} ({movie.monthName})</span>
                          <span className="mx-1">•</span>
                          <span>{movie.genre}</span>
                        </div>
                      </div>
                      {isPeak ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : isLow ? (
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-400"></div>
                      )}
                    </div>

                    {/* Season Tag Info Box */}
                    <div className="mt-3 mb-2 p-2 bg-blue-50 border border-blue-100 rounded text-blue-700 text-xs flex items-center gap-2">
                      <Info className="w-4 h-4 flex-shrink-0" />
                      <span>선택하신 날짜는 <span className="font-bold">'{seasonTag}'</span> 시즌에 해당합니다.</span>
                    </div>
                    
                    <div className="mt-2 text-sm">
                      {isPeak ? (
                        <p className="text-green-800">
                          <span className="font-semibold">✅ 골든 타임입니다!</span><br/>
                          데이터상 <span className="font-bold">{movie.monthName}</span>은 관객 수가 평균 이상으로 집계되는 '흥행 보증 수표' 기간입니다.
                        </p>
                      ) : isLow ? (
                        <p className="text-amber-800">
                          <span className="font-semibold">⚠️ 주의가 필요합니다.</span><br/>
                          역사적으로 <span className="font-bold">{movie.monthName}</span>은 관객 수가 감소하는 비수기입니다. 클릭하여 상세 분석을 확인하세요.
                        </p>
                      ) : (
                        <p className="text-gray-700">
                          <span className="font-semibold">무난한 시기입니다.</span><br/>
                          이 시기는 안정적인 개봉 구간입니다. 클릭하여 상세 분석을 확인하세요.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <RecommendationModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        movie={selectedMovie}
        analysis={analysisResult}
      />
    </div>
  );
};

export default AnalysisView;