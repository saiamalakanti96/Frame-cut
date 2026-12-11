import React, { useState } from 'react';
import { ArchitecturalDiagramType } from '../types/store';

interface ProductMediaProps {
  imageUrl?: string;
  diagramType?: ArchitecturalDiagramType;
  alt: string;
  sku?: string;
  className?: string;
}

const ArchitecturalDiagram: React.FC<{ type: ArchitecturalDiagramType; sku?: string }> = ({ type, sku }) => {
  if (type === 'desk-tray') {
    return (
      <div className="w-full h-full bg-[#EAEAE6] flex flex-col items-center justify-center p-6 select-none">
        <svg viewBox="0 0 320 220" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <pattern id="grid-tray" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#D5D5CF" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="320" height="220" fill="url(#grid-tray)" rx="4" />
          {/* Top elevation */}
          <rect x="44" y="42" width="232" height="92" rx="10" fill="#DDD9D0" stroke="#2D2F31" strokeWidth="1.5" />
          <rect x="56" y="54" width="136" height="68" rx="6" fill="#CFC9BE" stroke="#2D2F31" strokeWidth="1.1" />
          <rect x="202" y="54" width="62" height="68" rx="6" fill="#CFC9BE" stroke="#2D2F31" strokeWidth="1.1" />
          {/* Section profile below */}
          <path d="M 44 162 L 276 162 L 270 176 L 50 176 Z" fill="#C7BFB3" stroke="#2D2F31" strokeWidth="1.3" />
          <path d="M 58 162 L 58 169 L 190 169 L 190 162" fill="none" stroke="#2D2F31" strokeWidth="1" />
          {/* Dimension ticks */}
          <line x1="44" y1="28" x2="276" y2="28" stroke="#6E7074" strokeWidth="0.9" />
          <line x1="44" y1="24" x2="44" y2="32" stroke="#6E7074" strokeWidth="0.9" />
          <line x1="276" y1="24" x2="276" y2="32" stroke="#6E7074" strokeWidth="0.9" />
          <text x="160" y="23" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#4A4C50">
            280 MM
          </text>
          <text x="160" y="198" textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#6E7074">
            CNC BILLET SECTION · {sku ?? 'KA-FRN-06'}
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'wall-sconce') {
    return (
      <div className="w-full h-full bg-[#EAEAE6] flex flex-col items-center justify-center p-6 select-none">
        <svg viewBox="0 0 320 220" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <pattern id="grid-sconce" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#D5D5CF" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="320" height="220" fill="url(#grid-sconce)" rx="4" />
          {/* Soft architectural wall wash */}
          <ellipse cx="132" cy="108" rx="48" ry="74" fill="#F6F1E4" opacity="0.7" />
          {/* Front elevation */}
          <rect x="122" y="34" width="20" height="148" rx="10" fill="#B59E74" stroke="#2D2F31" strokeWidth="1.5" />
          <rect x="127" y="42" width="10" height="132" rx="5" fill="#FBF8EE" stroke="#2D2F31" strokeWidth="0.8" />
          {/* Side profile */}
          <line x1="216" y1="30" x2="216" y2="186" stroke="#8C8E92" strokeWidth="1" strokeDasharray="3 3" />
          <rect x="216" y="76" width="14" height="64" fill="#2D2F31" />
          <rect x="230" y="34" width="14" height="148" rx="4" fill="#B59E74" stroke="#2D2F31" strokeWidth="1.3" />
          {/* Dimension marker */}
          <line x1="98" y1="34" x2="98" y2="182" stroke="#6E7074" strokeWidth="0.9" />
          <line x1="94" y1="34" x2="102" y2="34" stroke="#6E7074" strokeWidth="0.9" />
          <line x1="94" y1="182" x2="102" y2="182" stroke="#6E7074" strokeWidth="0.9" />
          <text x="86" y="112" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#4A4C50" transform="rotate(-90 86 112)">
            420 MM
          </text>
          <text x="160" y="204" textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#6E7074">
            ELEVATION &amp; WALL OFFSET · {sku ?? 'KA-LGT-07'}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#EAEAE6] flex flex-col items-center justify-center p-6 select-none">
      <svg viewBox="0 0 320 220" className="w-full max-w-[260px] h-auto" aria-hidden="true">
        <defs>
          <pattern id="grid-kit" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#D5D5CF" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="320" height="220" fill="url(#grid-kit)" rx="4" />
        {/* 6 Material Swatch Plates */}
        <rect x="52" y="38" width="64" height="58" rx="2" fill="#E3DFD6" stroke="#2D2F31" strokeWidth="1.2" />
        <rect x="128" y="38" width="64" height="58" rx="2" fill="#626663" stroke="#2D2F31" strokeWidth="1.2" />
        <rect x="204" y="38" width="64" height="58" rx="2" fill="#4E443B" stroke="#2D2F31" strokeWidth="1.2" />
        <rect x="52" y="108" width="64" height="58" rx="2" fill="#3D4852" stroke="#2D2F31" strokeWidth="1.2" />
        <rect x="128" y="108" width="64" height="58" rx="2" fill="#9C8355" stroke="#2D2F31" strokeWidth="1.2" />
        <rect x="204" y="108" width="64" height="58" rx="2" fill="#1B3B5A" stroke="#2D2F31" strokeWidth="1.2" />
        <text x="160" y="194" textAnchor="middle" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fill="#4A4C50">
          CALIBRATED MATERIAL PLATES (80×80 MM) · {sku ?? 'KA-CRM-08'}
        </text>
      </svg>
    </div>
  );
};

export const ProductMedia: React.FC<ProductMediaProps> = ({
  imageUrl,
  diagramType,
  alt,
  sku,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (diagramType && !imageUrl) {
    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <ArchitecturalDiagram type={diagramType} sku={sku} />
      </div>
    );
  }

  if (!imageUrl || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#EFEFED] to-[#E2E2DC] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <span className="font-mono text-xs tracking-wider text-[#5A5C60] uppercase mb-1">{sku || 'KANSO'}</span>
        <span className="text-sm font-medium text-[#2A2B2E]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
