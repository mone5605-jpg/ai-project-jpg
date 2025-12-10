import React from 'react';
import { X, TrendingUp, Calendar, AlertCircle, ArrowRight, Users, Calculator, BarChart3 } from 'lucide-react';
import { UserMovie, MovieAnalysisResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: UserMovie | null;
  analysis: MovieAnalysisResult | null;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({ isOpen, onClose, movie, analysis }) => {
  if (!isOpen || !movie || !analysis) return null;

  const scoreColor = analysis.score >= 80 ? 'text-green-600' : analysis.score >= 50 ? 'text-amber-500' : 'text-rose-600';
  const progressColor = analysis.score >= 80 ? 'bg-green-600' : analysis.score >= 50 ? 'bg-amber-500' : 'bg-rose-600';

  const chartData = [
    { name: '현재 시기', value: analysis.currentPotential, color: '#94a3b8' },
    { name: '추천 시기', value: analysis.bestPotential, color: '#4f46e5' },
  ];

  const gainedAudience = analysis.bestPotential - analysis.currentPotential;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in-up custom-scrollbar">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-start sticky top-0 z-10">
          <div>
            <span className="inline-block px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-md mb-2">
              AI 심층 분석
            </span>
            <h3 className="text-xl font-bold text-gray-900">{movie.title}</h3>
            <p className="text-sm text-gray-500">{movie.genre} • {movie.monthName} 개봉 예정</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Score Section */}
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">개봉 시기 적합도 점수</p>
            <div className="flex items-end justify-center gap-1">
              <span className={`text-5xl font-extrabold ${scoreColor}`}>{analysis.score}</span>
              <span className="text-gray-400 text-lg mb-1">/ 100</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-3 overflow-hidden">
              <div 
                className={`h-full ${progressColor} transition-all duration-1000 ease-out`} 
                style={{ width: `${analysis.score}%` }}
              ></div>
            </div>
          </div>

          {/* Genre Statistics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1">
                <Calculator className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-semibold text-gray-600">계절 상관 계수</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-xl font-bold text-indigo-700">{analysis.genreCorrelation.toFixed(2)}</span>
                <span className="text-[10px] text-indigo-400 mb-1">
                  {analysis.genreCorrelation > 0.5 ? '(매우 높음)' : analysis.genreCorrelation > 0.3 ? '(높음)' : '(보통)'}
                </span>
              </div>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-semibold text-gray-600">성수기 효과</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-xl font-bold text-emerald-700">+{analysis.seasonalityImpact.toFixed(0)}%</span>
                <span className="text-[10px] text-emerald-500 font-medium mb-1">관객 증가</span>
              </div>
            </div>
          </div>

          {/* Reasoning Box */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex gap-3">
             <AlertCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
             <p className="text-sm text-gray-700 leading-relaxed">
               {analysis.reasoning}
             </p>
          </div>

          {/* Recommendation Action */}
          {analysis.score < 100 && (
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                   <div className="bg-gray-100 p-2 rounded-lg">
                     <Calendar className="w-5 h-5 text-gray-600" />
                   </div>
                   <span className="text-sm font-medium text-gray-500">현재: {movie.monthName}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <div className="flex items-center gap-2">
                   <div className="bg-indigo-100 p-2 rounded-lg">
                     <TrendingUp className="w-5 h-5 text-indigo-600" />
                   </div>
                   <span className="text-sm font-bold text-indigo-600">추천: {analysis.bestMonthIndex + 1}월</span>
                </div>
              </div>
              
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={60} tick={{fontSize: 12}} />
                    <Tooltip cursor={{fill: 'transparent'}} formatter={(value: number) => value.toLocaleString()} />
                    <Bar dataKey="value" barSize={20} radius={[0, 4, 4, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-center text-xs text-gray-400 mt-2 mb-4">
                예상 관객 수 비교 (단위: 명)
              </p>

              {/* Added Audience Gain Info */}
              {gainedAudience > 0 && (
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-3 border border-indigo-100 flex items-center justify-center gap-2 animate-pulse-soft">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <span className="text-sm text-indigo-900">
                    시기 변경 시 <span className="font-bold">약 {gainedAudience.toLocaleString()}명</span>의 관객 추가 확보 예상
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end sticky bottom-0 z-10">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors text-sm"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationModal;