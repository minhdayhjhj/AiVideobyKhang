
import React, { useState } from 'react';
import { GeneratorMode } from './types';
import Header from './components/Header';
import Tabs from './components/Tabs';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GeneratorMode>(GeneratorMode.IMAGE);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="mt-8">
          {activeTab === GeneratorMode.IMAGE ? <ImageGenerator /> : <VideoGenerator />}
        </div>
      </main>
      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>Phát triển bởi Quantum Leap AI & Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
