
import React, { useState, useRef } from 'react';
import { XMarkIcon, ArrowUpTrayIcon } from './Icon';

interface UploadModalProps {
  onClose: () => void;
  onUpload: (file: File) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError('File is too large. Please select a file smaller than 10MB.');
        return;
      }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile);
    } else {
      setError('Please select a file to upload.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative bg-white rounded-lg shadow-xl p-8 w-full max-w-lg m-4" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600">
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold mb-2 text-center text-stone-800">Share Your Moment</h2>
        <p className="text-center text-stone-500 mb-6">Upload a photo from the wedding for everyone to enjoy!</p>
        
        <div 
            className="w-full h-64 border-2 border-dashed border-stone-300 rounded-lg flex items-center justify-center text-center text-stone-500 cursor-pointer hover:border-rose-400 hover:bg-rose-50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
        >
            {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg p-2" />
            ) : (
                <div className="flex flex-col items-center">
                    <ArrowUpTrayIcon className="w-10 h-10 mb-2"/>
                    <span>Click to select a photo</span>
                    <span className="text-xs mt-1">(Max 10MB)</span>
                </div>
            )}
        </div>
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

        {selectedFile && <p className="text-sm text-center mt-2 text-green-600 truncate">Selected: {selectedFile.name}</p>}
        {error && <p className="text-red-500 text-xs italic text-center mt-2">{error}</p>}
        
        <div className="flex items-center justify-center mt-6">
          <button
            onClick={handleUpload}
            disabled={!selectedFile}
            className="bg-rose-500 hover:bg-rose-600 disabled:bg-stone-300 text-white font-bold py-3 px-6 rounded-full focus:outline-none focus:shadow-outline transition-transform transform hover:scale-105"
          >
            Upload Photo
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
