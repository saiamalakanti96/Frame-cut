import React, { useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import { InspectorTab } from '../types/editor';

interface StudioHeaderProps {
  activeTab: InspectorTab;
  onSelectTab: (tab: InspectorTab) => void;
  onImportFiles: (files: FileList) => void;
  onOpenExport: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeTab,
  onSelectTab,
  onImportFiles,
  onOpenExport,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="h-14 bg-[#15181E] border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-8 shrink-0">
      {/* Zone 1: Single-line workspace title */}
      <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
        <span className="font-display text-base font-bold tracking-tight text-white">
          FrameCut Studio
        </span>
        <span className="text-white/25" aria-hidden="true">/</span>
        <span className="text-xs text-[#9CA3AF] font-medium hidden sm:inline">
          Sequence 01
        </span>
      </div>

      {/* Zone 2: Concise single-line mode links */}
      <nav aria-label="Workspace tools" className="hidden md:flex items-center gap-6 text-xs font-medium">
        <button
          type="button"
          onClick={() => onSelectTab('basic')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'basic'
              ? 'text-white underline underline-offset-8 decoration-[#3B82F6] decoration-2'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Basic &amp; Crop
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('filters')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'filters' || activeTab === 'effects'
              ? 'text-white underline underline-offset-8 decoration-[#3B82F6] decoration-2'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Filters &amp; Effects
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('mask')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'mask' || activeTab === 'transitions'
              ? 'text-white underline underline-offset-8 decoration-[#3B82F6] decoration-2'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Mask &amp; Transitions
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('audio')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'audio'
              ? 'text-white underline underline-offset-8 decoration-[#3B82F6] decoration-2'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Audio Mixer
        </button>
      </nav>

      {/* Zone 3: Import + Export actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,audio/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onImportFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1F242D] text-[#E6E8EC] border border-white/[0.1] rounded-md hover:bg-[#282E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Import Media</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
