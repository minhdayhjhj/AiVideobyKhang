
import React from 'react';
import { SparklesIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="py-6 px-4 text-center border-b border-gray-700/50">
      <div className="flex items-center justify-center gap-4">
        <SparklesIcon className="w-10 h-10 text-cyan-400" />
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text">
          Quantum Leap AI
        </h1>
      </div>
      <p className="mt-3 text-lg text-gray-400">Công Cụ Tạo Ảnh & Video Thế Hệ Mới Của Bạn</p>
    </header>
  );
};

export default Header;
