import React from 'react';
import { Check, X } from 'lucide-react';

export default function AvailabilityToggle({ isAvailable, setIsAvailable }) {
    return (
        <label className="flex items-center cursor-pointer">
            <div className="relative">
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <div className={`block w-14 h-8 rounded-full transition-colors ${isAvailable ? 'bg-green-500' : 'bg-theme-surface border border-theme-border'
                    }`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform flex items-center justify-center shadow-sm ${isAvailable ? 'transform translate-x-6' : ''
                    }`}>
                    {isAvailable ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-theme-muted" />}
                </div>
            </div>
            <div className="ml-4">
                <div className="text-sm font-bold text-theme-text">Available for new projects</div>
                <div className="text-xs text-theme-muted">Let clients know you are currently taking on new work.</div>
            </div>
        </label>
    );
}
