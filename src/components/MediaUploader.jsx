import React, { useRef } from 'react';
import { Upload, X, Film, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function MediaUploader({ mediaFiles, setMediaFiles }) {
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files);
        
        // Filter out massive files to prevent MongoDB crashes (Max 10MB per file)
        const validFiles = files.filter(f => {
            if (f.size > 10 * 1024 * 1024) {
                toast.error(`File ${f.name} is too large. Max size is 10MB.`);
                return false;
            }
            return true;
        });

        if (validFiles.length === 0) {
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        const processFile = (file) => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => {
                    resolve({
                        id: Date.now() + Math.random().toString(),
                        file,
                        preview: reader.result,
                        type: file.type.startsWith('video/') ? 'video' : 'image',
                        title: file.name
                    });
                };
            });
        };

        const newMedia = await Promise.all(validFiles.map(processFile));
        setMediaFiles(prev => [...prev, ...newMedia]);

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeMedia = (idToRemove) => {
        setMediaFiles(prev => prev.filter(m => m.id !== idToRemove));
    };

    return (
        <div className="space-y-4">
            <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-theme-border rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-lavender hover:bg-lavender/5 transition-all group"
            >
                <div className="p-4 bg-theme-surface rounded-full mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-lavender" />
                </div>
                <h4 className="font-bold text-theme-text mb-2">Upload Project Media</h4>
                <p className="text-sm text-theme-muted text-center max-w-sm">
                    Drag and drop images or videos here, or click to browse. High-resolution representations work best.
                </p>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                />
            </div>

            {mediaFiles.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {mediaFiles.map((media) => (
                        <div key={media.id} className="relative group aspect-square rounded-xl overflow-hidden border border-theme-border bg-theme-surface">
                            {media.type === 'image' ? (
                                <img src={media.preview} alt={media.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-black/80 text-white relative">
                                    <Film className="w-8 h-8 mb-2 z-10" />
                                    <span className="text-xs truncate w-full px-2 text-center z-10">{media.title}</span>
                                    <video src={media.preview} className="absolute inset-0 w-full h-full object-cover opacity-30" autoPlay muted loop playsInline />
                                </div>
                            )}

                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                                <button
                                    onClick={() => removeMedia(media.id)}
                                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors transform hover:scale-110"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
