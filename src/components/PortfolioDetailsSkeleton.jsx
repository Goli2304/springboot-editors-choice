import React from 'react';
import { motion } from 'framer-motion';
import TopNavBar from './TopNavBar';

export default function PortfolioDetailsSkeleton() {
    return (
        <div className="min-h-screen bg-theme-bg pb-20">
            <TopNavBar />

            <main className="max-w-[1400px] mx-auto px-4 pt-24 grid grid-cols-1 lg:grid-cols-3 gap-8 relative">

                {/* Left Side: Media Gallery Skeleton */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Main Preview Screen */}
                    <div className="w-full aspect-video bg-theme-surface/60 rounded-2xl overflow-hidden border border-theme-border shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative animate-pulse flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-theme-muted/20"></div>
                    </div>

                    {/* Media Thumbnails Skeleton */}
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide py-2">
                        {[1, 2, 3].map((_, idx) => (
                            <div
                                key={idx}
                                className="flex-shrink-0 w-32 aspect-video rounded-xl bg-theme-surface/80 border border-theme-border animate-pulse"
                            ></div>
                        ))}
                    </div>

                    {/* Rich Details Section Skeleton */}
                    <div className="glass-effect rounded-2xl p-8 mt-10 border border-theme-border animate-pulse">
                        <div className="w-1/3 h-8 bg-theme-surface/80 rounded-lg mb-6"></div>

                        <div className="space-y-4">
                            <div className="w-full h-4 bg-theme-surface/80 rounded"></div>
                            <div className="w-5/6 h-4 bg-theme-surface/80 rounded"></div>
                            <div className="w-4/6 h-4 bg-theme-surface/80 rounded"></div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-theme-border">
                            <div className="w-1/4 h-6 bg-theme-surface/80 rounded-lg mb-4"></div>
                            <div className="flex flex-wrap gap-2">
                                {[1, 2, 3, 4].map((_, i) => (
                                    <div key={i} className="w-20 h-8 bg-theme-surface/80 rounded-xl"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Profile Card & Actions Skeleton */}
                <div className="space-y-6">
                    <div className="glass-effect rounded-3xl p-6 sm:p-8 sticky top-28 border border-theme-border shadow-2xl relative overflow-hidden animate-pulse">
                        <div className="absolute top-0 left-0 w-full h-32 bg-theme-surface/40"></div>

                        <div className="relative flex flex-col items-center text-center mt-4">
                            {/* Avatar */}
                            <div className="w-28 h-28 rounded-full border-4 border-theme-bg bg-theme-surface shadow-xl mb-4"></div>

                            {/* Name & Title */}
                            <div className="w-48 h-6 bg-theme-surface/80 rounded mb-2"></div>
                            <div className="w-32 h-4 bg-theme-surface/60 rounded mb-4"></div>

                            {/* Rating */}
                            <div className="w-24 h-6 rounded-full bg-theme-surface/80 mb-6"></div>

                            {/* Info Rows */}
                            <div className="w-full flex flex-col gap-4 py-6 border-y border-theme-border mb-6">
                                <div className="flex justify-between items-center">
                                    <div className="w-20 h-4 bg-theme-surface/60 rounded"></div>
                                    <div className="w-24 h-4 bg-theme-surface/80 rounded"></div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="w-24 h-4 bg-theme-surface/60 rounded"></div>
                                    <div className="w-16 h-4 bg-theme-surface/80 rounded"></div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="w-16 h-4 bg-theme-surface/60 rounded"></div>
                                    <div className="w-28 h-4 bg-theme-surface/80 rounded"></div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="w-full flex gap-3">
                                <div className="flex-1 py-6 bg-theme-surface/80 rounded-xl"></div>
                                <div className="w-14 h-[48px] bg-theme-surface/80 rounded-xl shrink-0"></div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Widget Skeleton */}
                    <div className="glass-effect rounded-2xl p-6 border border-theme-border flex justify-between animate-pulse">
                        <div className="w-12 h-10 bg-theme-surface/80 rounded-lg mx-auto"></div>
                        <div className="w-12 h-10 bg-theme-surface/80 rounded-lg mx-auto"></div>
                        <div className="w-12 h-10 bg-theme-surface/80 rounded-lg mx-auto"></div>
                    </div>
                </div>
            </main>
        </div>
    );
}
