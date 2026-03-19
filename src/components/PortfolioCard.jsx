import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Eye, Bookmark, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PortfolioCard({ portfolio }) {
    if (!portfolio) {
        console.warn("PortfolioCard received null/undefined portfolio");
        return null;
    }
    const { id, basicInfo, stats, media, theme } = portfolio;

    // Attempt to grab the first image, or a fallback color
    const previewImage = media && media.length > 0 && media[0].type === 'image'
        ? media[0].preview
        : null;

    return (
        <motion.div
            layoutId={`portfolio-${id}`}
            whileHover={{ y: -8, boxShadow: "0px 10px 20px rgba(0,0,0,0.15)" }}
            className="group glass-effect rounded-2xl overflow-hidden border border-theme-border flex flex-col cursor-pointer transition-all bg-theme-surface"
        >
            <Link to={`/portfolio/${id}`} className="block relative aspect-video bg-black/10 overflow-hidden" style={{ backgroundColor: theme?.themeColor ? `${theme.themeColor}20` : '' }}>
                {previewImage ? (
                    <img src={previewImage} alt={basicInfo?.professionalTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-theme-muted group-hover:scale-105 transition-transform duration-500">
                        <span className="text-xl font-bold opacity-30">{basicInfo?.professionalTitle || "Portfolio"}</span>
                    </div>
                )}

                {/* Overlay gradient on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <p className="text-white font-bold truncate w-full text-sm">{basicInfo?.professionalTitle}</p>
                </div>
            </Link>

            <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <img src={basicInfo?.profileImage || `https://ui-avatars.com/api/?name=${basicInfo?.fullName || 'U'}`} alt="avatar" className="w-8 h-8 rounded-full border border-theme-border shrink-0 object-cover" />
                    <div className="truncate">
                        <h3 className="font-bold text-sm text-theme-text truncate leading-tight group-hover:text-lavender transition-colors">{basicInfo?.fullName}</h3>
                        <div className="flex items-center gap-1 text-[10px] text-yellow-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-current" /> {basicInfo?.rating || "0.0"}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-theme-muted shrink-0 font-medium">
                    <span className="flex items-center gap-1 hover:text-red-500 transition-colors">
                        <Heart className="w-3.5 h-3.5" /> {(stats?.saves || 0)}
                    </span>
                    <span className="flex items-center gap-1 hover:text-lavender transition-colors">
                        <Eye className="w-3.5 h-3.5" /> {(stats?.views || 0)}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
