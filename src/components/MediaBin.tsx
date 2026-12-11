import React, { useRef, useState } from 'react';
import { Film, Image as ImageIcon, Music, Plus, Upload } from 'lucide-react';
import { MediaAsset } from '../types/editor';

interface MediaBinProps {
  assets: MediaAsset[];
  onImportFiles: (files: FileList) => void;
  onAddVisualClip: (asset: MediaAsset, track: 'V1' | 'V2') => void;
  onAddAudioClip: (asset: MediaAsset, track: 'A1' | 'A2') => void;
}

export const MediaBin: React.FC<MediaBinProps> = ({
  assets,
  onImportFiles,
  onAddVisualClip,
  onAddAudioClip,
}) => {
  const [filter, setFilter] = useState<'all' | 'visual' | 'audio'>('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const visibleAssets = assets.filter((asset) => {
    if (filter === 'visual') return asset.kind === 'image' || asset.kind === 'video';
    if (filter === 'audio') return asset.kind === 'audio';
    return true;
  });

  return (
    <aside className="w-full lg:w-[272px] bg-[#15181E] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col shrink-0 overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Media Bin
        </h2>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA] hover:text-white transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Files</span>
        </button>
        <input
          ref={fileRef}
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
      </div>

      {/* Filter Tabs */}
      <div className="px-3 py-2 border-b border-white/[0.06] grid grid-cols-3 gap-1 bg-[#111419]">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'visual', label: 'Photo/Vid' },
            { id: 'audio', label: 'Audio' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`py-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#232833] text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Asset List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[260px] lg:max-h-none">
        {visibleAssets.map((asset) => (
          <div
            key={asset.id}
            className="p-2.5 rounded-md bg-[#1B1F27] border border-white/[0.06] hover:border-white/[0.15] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              {asset.kind === 'image' ? (
                <div className="w-14 h-10 rounded overflow-hidden bg-[#0D0F12] shrink-0">
                  <img
                    src={asset.src}
                    alt={asset.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : asset.kind === 'video' ? (
                <div className="w-14 h-10 rounded bg-[#0D0F12] border border-white/[0.08] flex items-center justify-center text-[#60A5FA] shrink-0">
                  <Film className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-14 h-10 rounded bg-[#0D0F12] border border-white/[0.08] flex items-center justify-center text-[#34D399] shrink-0">
                  <Music className="w-4 h-4" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#E6E8EC] truncate">{asset.name}</p>
                <p className="font-mono text-[10px] text-[#9CA3AF] mt-0.5 tabular-nums flex items-center gap-1.5">
                  <span className="uppercase">{asset.kind}</span>
                  <span aria-hidden="true">·</span>
                  <span>{asset.duration.toFixed(1)}s</span>
                </p>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center gap-1.5">
              {asset.kind === 'audio' ? (
                <>
                  <button
                    type="button"
                    onClick={() => onAddAudioClip(asset, 'A1')}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium bg-[#232833] text-[#E6E8EC] rounded hover:bg-[#3B82F6] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Track A1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddAudioClip(asset, 'A2')}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium bg-[#232833] text-[#E6E8EC] rounded hover:bg-[#3B82F6] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Track A2</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onAddVisualClip(asset, 'V1')}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium bg-[#232833] text-[#E6E8EC] rounded hover:bg-[#3B82F6] hover:text-white transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>Add to V1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddVisualClip(asset, 'V2')}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium bg-[#232833] text-[#E6E8EC] rounded hover:bg-[#3B82F6] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Overlay V2</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
