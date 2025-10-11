
import React from 'react';
import { GeneratorMode } from '../types';
import { ImageIcon, VideoIcon } from './Icons';

interface TabsProps {
  activeTab: GeneratorMode;
  setActiveTab: (tab: GeneratorMode) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { name: GeneratorMode.IMAGE, icon: <ImageIcon className="w-5 h-5 mr-2" />, label: "Ảnh" },
    { name: GeneratorMode.VIDEO, icon: <VideoIcon className="w-5 h-5 mr-2" />, label: "Video" },
  ];

  return (
    <div className="flex justify-center bg-gray-800/50 rounded-lg p-1 max-w-sm mx-auto">
      {tabs.map((tab) => (
        <button
          key={tab.name}
          onClick={() => setActiveTab(tab.name)}
          className={`
            w-full flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all duration-300
            ${
              activeTab === tab.name
                ? 'bg-cyan-500 text-white shadow-lg'
                : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
            }
          `}
        >
          {tab.icon}
          Tạo {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
