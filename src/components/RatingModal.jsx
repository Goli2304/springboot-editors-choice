import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { createRating } from '../services/api';

export default function RatingModal({ isOpen, onClose, creatorId, clientId, creatorName }) {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return;
        setSubmitting(true);
        try {
            await createRating({
                creatorId,
                clientId,
                rating,
                comment,
            });
            onClose(true); // Close and refresh
        } catch (err) {
            console.error("Failed to submit rating", err);
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                onClick={() => onClose()}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={e => e.stopPropagation()}
                    className="bg-theme-surface border border-white/10 rounded-3xl w-full max-w-md overflow-hidden relative shadow-2xl shadow-black/50"
                >
                    <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-lavender/10 to-purple-600/10">
                        <h2 className="text-xl font-bold text-white font-poppins">Rate {creatorName}</h2>
                        <button onClick={() => onClose()} className="text-gray-400 hover:text-white transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="p-8 space-y-8">
                        <p className="text-center text-gray-400 text-sm leading-relaxed">
                            How was your experience with this member? Your feedback helps the community.
                        </p>

                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    onClick={() => setRating(star)}
                                    className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                                >
                                    <Star
                                        className={`w-10 h-10 ${(hover || rating) >= star
                                            ? 'fill-yellow-500 text-yellow-500'
                                            : 'text-gray-600 stroke-1'
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>

                        <div className="space-y-3">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest px-1">Describe your experience</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="I was impressed by the quality and speed of work..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-lavender/50 min-h-[120px] transition-colors resize-none"
                            />
                        </div>

                        <button
                            disabled={rating === 0 || submitting}
                            onClick={handleSubmit}
                            className={`w-full py-4 rounded-2xl font-bold transition-all ${rating > 0 && !submitting
                                ? 'bg-lavender text-white hover:bg-lavender-dark shadow-xl shadow-lavender/20'
                                : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                                }`}
                        >
                            {submitting ? 'Submitting...' : 'Submit Rating'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
