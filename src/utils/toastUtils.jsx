import { toast } from 'react-hot-toast';

export const confirmAction = (message) => {
    return new Promise((resolve) => {
        toast((t) => (
            <div className="flex flex-col gap-3">
                <span className="font-semibold">{message}</span>
                <div className="flex gap-2 justify-end">
                    <button
                        className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-md text-sm transition-colors"
                        onClick={() => {
                            toast.dismiss(t.id);
                            resolve(false);
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm transition-colors"
                        onClick={() => {
                            toast.dismiss(t.id);
                            resolve(true);
                        }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity, // Keep open until action is taken
            style: {
                background: '#1F2937', // theme-surface matching value approx
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
            }
        });
    });
};
