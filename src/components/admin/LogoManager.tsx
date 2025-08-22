import React, { useState } from 'react';
import { Upload, Image, X } from 'lucide-react';
import { resizeImage, generateFileName, saveImageToStorage } from '../../utils/fileUtils';

interface LogoManagerProps {
  currentLogo: string;
  onLogoChange: (logoUrl: string) => void;
}

const LogoManager: React.FC<LogoManagerProps> = ({ currentLogo, onLogoChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Lütfen bir resim dosyası seçin');
      return;
    }

    setIsUploading(true);
    try {
      // Resize to 240x80 and convert to WebP
      const resizedImage = await resizeImage(file, 240, 80);
      const fileName = generateFileName('logo');
      const logoUrl = saveImageToStorage(resizedImage, fileName);
      onLogoChange(logoUrl);
    } catch (error) {
      console.error('Logo yükleme hatası:', error);
      alert('Logo yüklenirken bir hata oluştu');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Image size={20} />
        Logo Yönetimi
      </h3>

      {currentLogo && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Mevcut Logo:</p>
          <div className="relative inline-block">
            <img
              src={currentLogo}
              alt="Current Logo"
              className="w-60 h-20 object-contain border border-gray-200 rounded-lg bg-gray-50"
            />
            <button
              onClick={() => onLogoChange('')}
              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragOver
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
      >
        {isUploading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
            <p className="text-gray-600">Logo yükleniyor...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2">
              Logo dosyasını buraya sürükleyin veya seçin
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Otomatik olarak 240x80px boyutuna dönüştürülecek ve WebP formatına çevrilecek
            </p>
            <label className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              Dosya Seç
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogoManager;