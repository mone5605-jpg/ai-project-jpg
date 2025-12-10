import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('초기화 중...');

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        
        // Dynamic stage text based on progress
        const next = prev + 2; // Speed
        if (next < 30) setStage('CSV 데이터 파싱 중...');
        else if (next < 60) setStage('역대 흥행 패턴 생성 중 (2013-2023)...');
        else if (next < 90) setStage('시기별 가중치 매핑 및 분석 중...');
        else setStage('최종 리포트 생성 중...');
        
        return next;
      });
    }, 50); // Tick rate

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-semibold text-indigo-600 tracking-wide uppercase">AI Analyzing</span>
          <span className="text-sm font-bold text-gray-900">{progress}%</span>
        </div>
        
        <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden mb-6">
          <div 
            className="h-full bg-indigo-600 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex items-center justify-center gap-3 text-gray-600">
           <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
           <p className="text-sm font-medium">{stage}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;