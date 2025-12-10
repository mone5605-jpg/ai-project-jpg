import React from 'react';
import { Clapperboard } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Clapperboard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">영화 개봉 시기 분석 랩</h1>
            <p className="text-xs text-gray-500">개봉 시기 영향력 & 흥행 예측 분석기</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;