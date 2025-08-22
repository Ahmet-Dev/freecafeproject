import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { resizeImage, generateFileName, saveImageToStorage } from '../../utils/fileUtils';

interface ImageUploadProps {
  currentImage: string;
  onImageChange: (imageUrl: string) => void;
  maxWidth?: number;
  maxHeight?: number;
  className?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ 
  currentImage, 
  onImageChange, 
  maxWidth = 500, 
  maxHeight = 500,
  className = ""
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Lütfen bir resim dosyası seçin');
      return;
    }

    setIsUploading(true);
    try {
      const resizedImage = await resizeImage(file, maxWidth, maxHeight);
      const fileName = generateFileName('menu_item');
      const imageUrl = saveImageToStorage(resizedImage, fileName);
      onImageChange(imageUrl);
    } catch (error) {
      console.error('Resim yükleme hatası:', error);
      alert('Resim yüklenirken bir hata oluştu');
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
    <div className={className}>
      {currentImage && (
        <div className="mb-3">
          <div className="relative inline-block">
            <img
              src={currentImage}
              alt="Preview"
              className="w-full h-32 object-cover border border-gray-200 rounded-lg"
            />
            <button
              onClick={() => onImageChange('')}
              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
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
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mb-2"></div>
            <p className="text-sm text-gray-600">Yükleniyor...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-600 mb-2">
              Resim yükle veya sürükle
            </p>
            <label className="cursor-pointer bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors">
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

export default ImageUpload;