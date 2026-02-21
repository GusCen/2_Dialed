import React, { useState, useEffect } from 'react';
import { Download, X, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallPromptProps {
  isDarkMode: boolean;
}

export const InstallPrompt: React.FC<InstallPromptProps> = ({ isDarkMode }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already installed
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                             (window.navigator as any).standalone || 
                             document.referrer.includes('android-app://');
    setIsStandalone(isStandaloneMode);

    // Check if iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);

    // Handle beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Check if user dismissed recently
      const lastDismissed = localStorage.getItem('installPromptDismissed');
      // Show again after 7 days
      if (!lastDismissed || Date.now() - parseInt(lastDismissed) > 7 * 24 * 60 * 60 * 1000) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Show iOS prompt if not standalone and not dismissed recently
    if (isIOSDevice && !isStandaloneMode) {
      const lastDismissed = localStorage.getItem('installPromptDismissed');
      if (!lastDismissed || Date.now() - parseInt(lastDismissed) > 7 * 24 * 60 * 60 * 1000) {
        // Delay slightly to not be intrusive immediately
        setTimeout(() => setShowPrompt(true), 3000);
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowPrompt(false);
      }
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('installPromptDismissed', Date.now().toString());
  };

  if (!showPrompt || isStandalone) return null;

  return (
    <div className={`fixed bottom-4 left-4 right-4 z-50 border rounded-xl p-4 shadow-2xl animate-in slide-in-from-bottom-4 duration-300 max-w-md mx-auto ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className={`font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Install Dialed</h3>
          <p className={`text-sm mb-3 ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
            {isIOS 
              ? "Install this app on your home screen for quick access and a better experience." 
              : "Add to your home screen for the best experience."}
          </p>
          
          {isIOS ? (
            <div className={`text-sm p-3 rounded-lg border ${isDarkMode ? 'bg-neutral-800/50 border-neutral-700 text-neutral-300' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
              <p className="flex items-center gap-2 mb-2">
                1. Tap the <Share className="w-4 h-4" /> Share button
              </p>
              <p className="flex items-center gap-2">
                2. Select <span className="font-semibold">Add to Home Screen</span>
              </p>
            </div>
          ) : (
            <button 
              onClick={handleInstallClick}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors w-full justify-center sm:w-auto"
            >
              <Download className="w-4 h-4" />
              Add to Home Screen
            </button>
          )}
        </div>
        <button 
          onClick={handleDismiss}
          className={`transition-colors p-1 ${isDarkMode ? 'text-neutral-500 hover:text-white' : 'text-gray-400 hover:text-gray-900'}`}
          aria-label="Dismiss"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
