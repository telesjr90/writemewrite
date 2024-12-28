import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (text: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const handleFileUpload = async (file: File) => {
    try {
      const text = await file.text();
      onFileSelect(text);
    } catch (error) {
      console.error('Error reading file:', error);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
      'application/json': ['.json']
    },
    multiple: false,
    onDrop: async ([file]) => {
      if (file) {
        await handleFileUpload(file);
      }
    }
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500'}`}
    >
      <input {...getInputProps()} />
      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
      <p className="text-gray-600">
        {isDragActive
          ? 'Drop the file here'
          : 'Drag and drop a text file here, or click to select'}
      </p>
      <p className="text-sm text-gray-500 mt-2">
        Supported formats: .txt, .csv, .json
      </p>
    </div>
  );
};