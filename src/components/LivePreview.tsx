import { LiveProvider, LivePreview as ReactLivePreview, LiveError } from 'react-live';
import type { Viewport } from '../types';

const VIEWPORTS: { id: Viewport; label: string; width: number | '100%' }[] = [
  { id: 'mobile', label: '모바일', width: 375 },
  { id: 'tablet', label: '태블릿', width: 768 },
  { id: 'desktop', label: '데스크탑', width: '100%' },
];

interface LivePreviewProps {
  code: string;
  viewport: Viewport;
  onViewportChange: (viewport: Viewport) => void;
}

export function LivePreview({ code, viewport, onViewportChange }: LivePreviewProps) {
  const current = VIEWPORTS.find((v) => v.id === viewport)!;

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <h3>미리보기</h3>
        <div className="viewport-switcher">
          {VIEWPORTS.map(({ id, label }) => (
            <button
              key={id}
              className={`btn-viewport ${viewport === id ? 'btn-viewport--active' : ''}`}
              onClick={() => onViewportChange(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="preview-content">
        <LiveProvider code={code} noInline>
          <div className="preview-viewport-wrapper">
            <div
              className="preview-render"
              style={{ width: current.width, maxWidth: '100%' }}
            >
              <ReactLivePreview />
            </div>
          </div>
          <LiveError className="preview-error" />
        </LiveProvider>
      </div>
    </div>
  );
}
