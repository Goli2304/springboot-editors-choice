import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPortfolios } from '../services/api';
import TopNavBar from '../components/TopNavBar';
import PortfolioCard from '../components/PortfolioCard';
import { Search, Loader2 } from 'lucide-react';

export default function PortfoliosList() {
    const [portfolios, setPortfolios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const res = await getPortfolios();
                setPortfolios(res.data);
            } catch (err) {
                console.error("Failed to load portfolios", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const filteredPortfolios = portfolios.filter(p => {
        const title = p.basicInfo?.professionalTitle || '';
        const name = p.basicInfo?.fullName || '';
        const lowerSearch = searchTerm.toLowerCase();

        return title.toLowerCase().includes(lowerSearch) || name.toLowerCase().includes(lowerSearch);
    });

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300 pb-20">
            <TopNavBar />

            <main className="max-w-[1400px] mx-auto px-4 pt-28">

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-4xl md:text-5xl font-extrabold font-poppins mb-4 bg-clip-text text-transparent bg-gradient-to-r from-theme-text to-lavender">Discover Top Talent</h1>
                        <p className="text-theme-muted text-lg max-w-xl">Explore portfolios from the world's leading creative professionals. Hire your next editor, designer, or animator.</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full md:w-80 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-theme-muted w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by role or name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-theme-surface border border-theme-border rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-lavender transition-all shadow-sm"
                        />
                    </motion.div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="w-10 h-10 animate-spin text-lavender" />
                    </div>
                ) : (
                    <>
                        {filteredPortfolios.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {filteredPortfolios.map((portfolio, idx) => (
                                    <motion.div
                                        key={portfolio.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                    >
                                        <PortfolioCard portfolio={portfolio} />
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 glass-effect rounded-2xl border border-theme-border">
                                <h3 className="text-xl font-bold text-theme-muted mb-2">No portfolios found.</h3>
                                <p className="text-sm text-theme-muted">Try adjusting your search terms.</p>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
