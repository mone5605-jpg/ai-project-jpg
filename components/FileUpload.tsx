import React, { useRef } from 'react';
import { Upload, FileText, Download } from 'lucide-react';
import { generateSampleCSV } from '../services/dataService';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">배급 검토 리스트 업로드</h2>
          <p className="text-gray-500">
            개봉 예정 영화 목록을 업로드하여 지난 10년치 흥행 데이터와 비교 분석해보세요.
          </p>
        </div>

        <div
          className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-colors group"
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8 text-indigo-600" />
          </div>
          <p className="text-lg font-medium text-gray-900">클릭하여 업로드하거나 파일을 드래그하세요</p>
          <p className="text-sm text-gray-500 mt-1">CSV 파일만 지원 (최대 5MB)</p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
            className="hidden"
          />
        </div>

        <div className="mt-6 flex justify-center">
          <a
            href={generateSampleCSV()}
            download="sample_movie_list.csv"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 transition-colors"
          >
            <Download className="w-4 h-4" />
            예시 데이터 다운로드 (CSV)
          </a>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;