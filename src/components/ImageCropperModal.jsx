import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, Check } from 'lucide-react';
import getCroppedImg from '../utils/cropImage';

export default function ImageCropperModal({ imageSrc, aspect, onCropComplete, onCancel }) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [processing, setProcessing] = useState(false);

    const onCropCompleteEvent = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleSave = async () => {
        setProcessing(true);
        try {
            const croppedImageBase64 = await getCroppedImg(imageSrc, croppedAreaPixels);
            onCropComplete(croppedImageBase64);
        } catch (e) {
            console.error("Cropping failed", e);
        }
        setProcessing(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-theme-bg border border-theme-border rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl">

                {/* Header */}
                <div className="p-4 border-b border-theme-border flex justify-between items-center bg-theme-surface">
                    <h3 className="font-bold font-poppins text-lg text-theme-text">Crop Image</h3>
                    <button onClick={onCancel} className="text-theme-muted hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Cropper Area */}
                <div className="relative w-full h-[50vh] min-h-[300px] bg-black">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspect}
                        onCropChange={setCrop}
                        onCropComplete={onCropCompleteEvent}
                        onZoomChange={setZoom}
                    />
                </div>

                {/* Controls & Footer */}
                <div className="p-4 bg-theme-surface border-t border-theme-border space-y-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-theme-muted">Zoom</label>
                        <input
                            type="range"
                            value={zoom}
                            min={1}
                            max={3}
                            step={0.1}
                            aria-labelledby="Zoom"
                            onChange={(e) => setZoom(e.target.value)}
                            className="w-full accent-lavender"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={onCancel}
                            className="px-6 py-2.5 rounded-xl font-bold text-theme-text bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={processing}
                            className="px-6 py-2.5 rounded-xl font-bold text-white bg-lavender hover:bg-lavender-dark transition-colors flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-lavender/20"
                        >
                            <Check className="w-5 h-5" /> {processing ? 'Processing...' : 'Save Crop'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
