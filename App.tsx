import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import LoadingScreen from './components/LoadingScreen';
import AnalysisView from './components/AnalysisView';
import { generateHistoricalData, parseCSV } from './services/dataService';
import { AppStatus, MonthlyTrend, UserMovie, MovieRecord } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [userMovies, setUserMovies] = useState<UserMovie[]>([]);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [historicalRecords, setHistoricalRecords] = useState<MovieRecord[]>([]);

  // Initialize historical data on mount
  useEffect(() => {
    const { trends, records } = generateHistoricalData();
    setTrends(trends);
    setHistoricalRecords(records);
  }, []);

  const handleFileUpload = useCallback((file: File) => {
    setStatus(AppStatus.UPLOADING);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsedData = parseCSV(text);
      
      setUserMovies(parsedData);
      setStatus(AppStatus.ANALYZING);
      
      // Artificial delay to show the progress bar (UX requirement)
      setTimeout(() => {
        setStatus(AppStatus.COMPLETE);
      }, 2500); 
    };
    reader.readAsText(file);
  }, []);

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setUserMovies([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-grow">
        {status === AppStatus.IDLE && (
          <div className="animate-fade-in-up">
            <FileUpload onFileUpload={handleFileUpload} />
            
            {/* Quick explanation section */}
            <div className="max-w-4xl mx-auto mt-16 px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">1</div>
                <h3 className="font-semibold text-gray-900 mb-2">리스트 업로드</h3>
                <p className="text-sm text-gray-500">배급 예정 영화의 제목, 개봉예정일, 장르가 포함된 CSV를 업로드하세요.</p>
              </div>
              <div className="p-4">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">2</div>
                <h3 className="font-semibold text-gray-900 mb-2">AI 패턴 분석</h3>
                <p className="text-sm text-gray-500">지난 10년간의 박스오피스 데이터를 기반으로 계절적 흥행 패턴을 분석합니다.</p>
              </div>
              <div className="p-4">
                <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center mx-auto mb-4 font-bold text-xl">3</div>
                <h3 className="font-semibold text-gray-900 mb-2">인사이트 확보</h3>
                <p className="text-sm text-gray-500">개봉 시기를 변경해야 할지, 현재가 최적인지 구체적인 조언을 확인하세요.</p>
              </div>
            </div>
          </div>
        )}

        {(status === AppStatus.UPLOADING || status === AppStatus.ANALYZING) && (
           <LoadingScreen />
        )}

        {status === AppStatus.COMPLETE && (
          <AnalysisView 
            trends={trends} 
            userMovies={userMovies} 
            historicalRecords={historicalRecords}
            onReset={handleReset} 
          />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
          © 2024 영화 개봉 시기 분석 랩. 데모용 가상 데이터입니다.
        </div>
      </footer>
    </div>
  );
};

export default App;