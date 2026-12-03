import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

type ThemePalette = {
  bg: string;
  sidebarBg: string;
  text: string;
  activeNoteBg: string;
  activeNoteText: string;
  cardBg: string;
  cardText: string;
};

interface PWAInstallButtonProps {
  themeModeSettings: ThemePalette;
  variant?: 'sidebar' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  themeModeSettings,
  variant = 'sidebar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          install();
        }}
        style={{
          backgroundColor: themeModeSettings.cardBg,
          color: themeModeSettings.cardText,
        }}
        className={`w-full flex items-center justify-center gap-2 border-[3px] border-black font-black uppercase text-xs tracking-wider cursor-pointer transition-all duration-75 shadow-[3px_3px_0px_#000] hover:shadow-[1.5px_1.5px_0px_#000] hover:translate-x-[1.5px] hover:translate-y-[1.5px] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] select-none ${
          variant === 'settings' ? 'py-3 px-4' : 'py-2.5 px-3'
        }`}
      >
        <Download size={15} />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowIOSGuide(true);
          }}
          style={{
            backgroundColor: themeModeSettings.cardBg,
            color: themeModeSettings.cardText,
          }}
          className={`w-full flex items-center justify-center gap-2 border-[3px] border-black font-black uppercase text-xs tracking-wider cursor-pointer transition-all duration-75 shadow-[3px_3px_0px_#000] hover:shadow-[1.5px_1.5px_0px_#000] hover:translate-x-[1.5px] hover:translate-y-[1.5px] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] select-none ${
            variant === 'settings' ? 'py-3 px-4' : 'py-2.5 px-3'
          }`}
        >
          <Smartphone size={15} />
          <span>Add Home Screen App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 font-sans"
            onClick={(e) => {
              e.stopPropagation();
              setShowIOSGuide(false);
            }}
          >
            <div
              style={{
                backgroundColor: themeModeSettings.cardBg,
                color: themeModeSettings.cardText,
              }}
              className="w-full max-w-sm border-[4px] border-black p-5 flex flex-col gap-4 shadow-[6px_6px_0px_#000] select-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b-[3px] border-black pb-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Web Notes icon"
                    className="w-11 h-11 rounded-xl border-[2.5px] border-black shadow-[2px_2px_0px_#000] flex-shrink-0"
                  />
                  <div className="flex flex-col text-left">
                    <h3 className="text-base font-black uppercase tracking-wide leading-tight">
                      Web Notes App
                    </h3>
                    <span className="text-[10px] font-mono font-bold opacity-65 uppercase">
                      iPhone Fullscreen Shortcut
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 border-[2.5px] border-black cursor-pointer hover:opacity-80"
                  aria-label="Close guide"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex flex-col gap-2.5 text-left text-xs font-bold leading-relaxed">
                <div className="flex items-start gap-2.5 p-2.5 border-[2.5px] border-black bg-black/5">
                  <Share size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    1. Tap the <strong>Share</strong> button in Safari&apos;s bottom toolbar.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 border-[2.5px] border-black bg-black/5">
                  <PlusSquare size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap{' '}
                    <strong>Add</strong>.
                  </span>
                </div>
                <p className="text-[11px] font-mono opacity-75 px-0.5">
                  Opens fullscreen with the Web Notes icon and zero browser bars.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                style={{
                  backgroundColor: themeModeSettings.activeNoteBg,
                  color: themeModeSettings.activeNoteText,
                }}
                className="w-full py-2.5 px-4 border-[3px] border-black font-black uppercase text-xs tracking-wider shadow-[3px_3px_0px_#000] cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
