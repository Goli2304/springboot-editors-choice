import { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, X, Image } from 'lucide-react';

/**
 * Dual-mode image picker: upload from device OR paste a URL.
 * Props:
 *   value      - current image URL string
 *   onChange   - callback(newUrl: string)
 *   accentColor - tailwind color name, e.g. 'orange' | 'lavender' (default 'lavender')
 */
export default function ImageUploader({ value, onChange, accentColor = 'lavender' }) {
    const [mode, setMode] = useState('url'); // 'url' | 'upload'
    const [dragging, setDragging] = useState(false);
    const fileRef = useRef(null);

    const accent = accentColor === 'orange'
        ? { border: 'border-orange-500', text: 'text-orange-400', bg: 'bg-orange-500/10', active: 'bg-orange-500 text-white', tab: 'border-b-2 border-orange-500 text-orange-400' }
        : { border: 'border-lavender', text: 'text-lavender', bg: 'bg-lavender/10', active: 'bg-lavender text-white', tab: 'border-b-2 border-lavender text-lavender' };

    const readFile = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => onChange(e.target.result);
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        readFile(e.dataTransfer.files[0]);
    };

    return (
        <div className="space-y-2">
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Image</label>

            {/* Tab switcher */}
            <div className="flex gap-0 border-b border-white/10 mb-3">
                <button
                    type="button"
                    onClick={() => setMode('url')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${mode === 'url' ? accent.tab : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <LinkIcon className="w-3.5 h-3.5" /> Paste URL
                </button>
                <button
                    type="button"
                    onClick={() => setMode('upload')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${mode === 'upload' ? accent.tab : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <Upload className="w-3.5 h-3.5" /> Upload File
                </button>
            </div>

            {mode === 'url' ? (
                <input
                    type="url"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className={`w-full bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-white focus:${accent.border} focus:outline-none text-sm`}
                    placeholder="https://example.com/image.jpg"
                />
            ) : (
                <div
                    onDragOver={e => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current?.click()}
                    className={`relative w-full rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center py-6 gap-2
                        ${dragging ? `${accent.border} ${accent.bg}` : 'border-white/10 hover:border-white/30 bg-black/20'}`}
                >
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => readFile(e.target.files[0])}
                    />
                    <Upload className={`w-6 h-6 ${dragging ? accent.text : 'text-gray-500'}`} />
                    <p className="text-xs text-gray-400 text-center">
                        <span className={`font-bold ${accent.text}`}>Click to upload</span> or drag & drop<br />
                        PNG, JPG, WEBP up to 10MB
                    </p>
                </div>
            )}

            {/* Preview */}
            {value && (
                <div className="relative mt-2 w-full h-28 rounded-xl overflow-hidden border border-white/10 bg-black/30">
                    <img src={value} alt="Preview" className="w-full h-full object-cover" />
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white hover:bg-red-500 transition-colors"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 text-[10px] text-gray-400 bg-black/50 px-2 py-0.5 flex items-center gap-1">
                        <Image className="w-3 h-3" /> Preview
                    </div>
                </div>
            )}
        </div>
    );
}
