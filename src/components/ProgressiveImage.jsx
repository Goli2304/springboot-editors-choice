import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function ProgressiveImage({ src, alt, className, style }) {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <div className={`relative overflow-hidden ${className || ''}`} style={style}>
            {/* Blurred Placeholder Skeleton */}
            {!isLoaded && (
                <div className="absolute inset-0 bg-theme-surface border border-theme-border animate-pulse rounded-inherit" />
            )}

            <motion.img
                src={src}
                alt={alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: isLoaded ? 1 : 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                onLoad={() => setIsLoaded(true)}
                className={`w-full h-full object-cover transition-opacity rounded-inherit ${!isLoaded ? 'opacity-0' : 'opacity-100'}`}
                loading="lazy"
            />
        </div>
    );
}
