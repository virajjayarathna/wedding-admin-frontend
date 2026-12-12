'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * iPhone 16 Pro Max, drawn in CSS at its real logical size (440 × 956 pt
 * screen) and scaled down to fit. Drawing at true size matters: the live
 * guest page inside lays out for a 440-wide phone, exactly as it will for a
 * guest holding one.
 */
export const SCREEN_W = 440;
export const SCREEN_H = 956;
export const STATUS_BAR_H = 58;
const BEZEL = 12;
const DEVICE_W = SCREEN_W + BEZEL * 2;
const DEVICE_H = SCREEN_H + BEZEL * 2;
/** Room left for the header and controls when fitting the phone to the viewport. */
const CHROME_ALLOWANCE = 230;

function useFitScale(maxWidth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.78);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const byWidth = Math.min(el.clientWidth, maxWidth) / DEVICE_W;
      const byHeight = (window.innerHeight - CHROME_ALLOWANCE) / DEVICE_H;
      setScale(Math.max(0.45, Math.min(byWidth, byHeight, 1)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [maxWidth]);

  return { ref, scale };
}

export function IPhoneFrame({
  screen,
  statusBar,
  overlayStatusBar,
  style,
  children,
}: {
  /** Tone of the status bar text and home indicator. */
  screen: 'light' | 'dark';
  /** Status bar background when it sits above the content (live mode). */
  statusBar: string;
  /** Draw the status bar over the content instead of above it (poster mode). */
  overlayStatusBar: boolean;
  /** Extra custom properties (the couple's theme) for everything on screen. */
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const { ref, scale } = useFitScale(420);
  const ink = screen === 'dark' ? '#ffffff' : '#111111';

  return (
    <div ref={ref} className="flex w-full justify-center">
      <div style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }} className="relative">
        <div
          role="img"
          aria-label="iPhone 16 Pro Max"
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${scale})` }}
        >
          {/* Side buttons: action + volume on the left, side button and camera control on the right. */}
          <span aria-hidden="true" className="absolute -left-[3px] top-[178px] h-[34px] w-[4px] rounded-l-sm bg-[#8b8680]" />
          <span aria-hidden="true" className="absolute -left-[3px] top-[238px] h-[64px] w-[4px] rounded-l-sm bg-[#8b8680]" />
          <span aria-hidden="true" className="absolute -left-[3px] top-[316px] h-[64px] w-[4px] rounded-l-sm bg-[#8b8680]" />
          <span aria-hidden="true" className="absolute -right-[3px] top-[262px] h-[102px] w-[4px] rounded-r-sm bg-[#8b8680]" />
          <span aria-hidden="true" className="absolute -right-[2px] top-[560px] h-[70px] w-[3px] rounded-r-sm bg-[#7a756f]" />

          {/* Natural-titanium band, then the black bezel. */}
          <div
            className="absolute inset-0 rounded-[74px] p-[3px] shadow-[0_30px_60px_-18px_rgba(15,23,42,0.45),0_12px_24px_-12px_rgba(15,23,42,0.35)]"
            style={{ background: 'linear-gradient(145deg, #d9d5cf 0%, #a7a29b 22%, #e4e0da 48%, #96918a 76%, #cfcac3 100%)' }}
          >
            <div className="size-full rounded-[71px] bg-[#0b0b0c] p-[9px]">
              <div
                className="relative size-full overflow-hidden rounded-[62px] bg-black"
                style={{ ...style, isolation: 'isolate' }}
              >
                {!overlayStatusBar && <div aria-hidden="true" style={{ height: STATUS_BAR_H, background: statusBar }} />}
                <div className="absolute inset-x-0 bottom-0" style={{ top: overlayStatusBar ? 0 : STATUS_BAR_H }}>
                  {children}
                </div>

                <StatusBar ink={ink} />
                {/* Dynamic Island */}
                <div aria-hidden="true" className="pointer-events-none absolute top-[11px] left-1/2 z-20 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black" />
                {/* Home indicator */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[8px] left-1/2 z-20 h-[5px] w-[146px] -translate-x-1/2 rounded-full"
                  style={{ background: ink, opacity: 0.85 }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar({ ink }: { ink: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-[38px]"
      style={{ height: STATUS_BAR_H, color: ink, fontFamily: '-apple-system, "SF Pro Text", "Inter", system-ui, sans-serif' }}
    >
      <span className="w-[72px] text-center text-[17px] font-semibold tracking-tight">9:41</span>
      <span className="flex items-center gap-[7px]">
        <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor">
          <rect x="0" y="8" width="3.2" height="4" rx="1" />
          <rect x="5.2" y="5.5" width="3.2" height="6.5" rx="1" />
          <rect x="10.4" y="3" width="3.2" height="9" rx="1" />
          <rect x="15.6" y="0" width="3.2" height="12" rx="1" />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
          <path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.3C14 1.6 11.4.5 8.5.5S3 1.6 1 3.5l1.2 1.3C3.9 3.2 6.1 2.3 8.5 2.3Z" />
          <path d="M8.5 5.8c1.5 0 2.8.5 3.9 1.5l1.2-1.3a7.6 7.6 0 0 0-10.2 0l1.2 1.3c1-1 2.4-1.5 3.9-1.5Z" />
          <path d="M8.5 9.2c.6 0 1.1.2 1.5.6L8.5 11.5 7 9.8c.4-.4.9-.6 1.5-.6Z" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor" />
          <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}
