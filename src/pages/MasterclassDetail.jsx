import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayCircle, Star, Clock, User, ArrowLeft, ArrowRight } from 'lucide-react';
import TopNavBar from '../components/TopNavBar';
import { getMasterclasses } from '../services/api';

export default function MasterclassDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await getMasterclasses();
                const found = res.data.find(c => String(c.id) === String(id));
                setCourse(found);
            } catch (err) {
                console.error("Failed to load course details:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id]);

    if (loading) return <div className="min-h-screen bg-theme-bg flex items-center justify-center text-white"><div className="w-8 h-8 rounded-full border-4 border-lavender border-t-transparent animate-spin"></div></div>;

    if (!course) return (
        <div className="min-h-screen bg-theme-bg flex flex-col items-center justify-center text-white">
            <h2 className="text-2xl font-bold mb-4">Course Not Found</h2>
            <button onClick={() => navigate('/masterclasses')} className="bg-lavender px-6 py-2 rounded-lg font-bold flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back to Masterclasses</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />
            <main className="max-w-[1000px] mx-auto px-4 pt-24 pb-12">
                <button onClick={() => navigate('/masterclasses')} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Masterclasses
                </button>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect rounded-2xl border border-white/10 overflow-hidden">
                    <div className="relative h-64 md:h-96 w-full bg-gray-800">
                        <img src={course.image} alt={course.title} className="w-full h-full object-cover opacity-60" />
                        <div className="absolute inset-0 flex flex-col justify-end p-8 bg-gradient-to-t from-black/90 to-transparent">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-md text-sm font-bold flex items-center gap-1 backdrop-blur-md border border-yellow-500/30">
                                    <Star className="w-4 h-4 fill-yellow-500" /> {course.rating}
                                </span>
                                <span className="bg-white/10 text-white px-3 py-1 rounded-md text-sm font-medium backdrop-blur-md border border-white/10">{course.author}</span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-bold font-poppins text-white mb-2 leading-tight">{course.title}</h1>
                            <div className="flex items-center gap-6 text-gray-300 font-medium">
                                <div className="flex items-center gap-2"><Clock className="w-5 h-5 text-blue-400" /> {course.duration}</div>
                                <div className="flex items-center gap-2"><User className="w-5 h-5 text-green-400" /> {course.students} Students Enrolled</div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 md:p-12 md:flex gap-10">
                        <div className="flex-1 space-y-6">
                            <h2 className="text-2xl font-bold text-white mb-4">About this Masterclass</h2>
                            <p className="text-gray-400 leading-relaxed text-lg whitespace-pre-wrap">{course.description || "In this comprehensive masterclass, you'll learn everything you need to know from an industry leading professional. Designed for both beginners and intermediate creators to elevate their skills to the next level."}</p>

                            <div className="mt-8 pt-8 border-t border-white/10">
                                <h3 className="text-xl font-bold text-white mb-4">What you'll learn:</h3>
                                <ul className="space-y-3 text-gray-300">
                                    {course.learningObjectives ? (
                                        course.learningObjectives.split('\n').filter(Boolean).map((obj, idx) => (
                                            <li key={idx} className="flex items-start gap-3"><ArrowRight className="w-5 h-5 text-lavender shrink-0 mt-0.5" /> {obj}</li>
                                        ))
                                    ) : (
                                        <>
                                            <li className="flex items-start gap-3"><ArrowRight className="w-5 h-5 text-lavender shrink-0 mt-0.5" /> Industry standard workflows and techniques</li>
                                            <li className="flex items-start gap-3"><ArrowRight className="w-5 h-5 text-lavender shrink-0 mt-0.5" /> Advanced problem solving for complex projects</li>
                                            <li className="flex items-start gap-3"><ArrowRight className="w-5 h-5 text-lavender shrink-0 mt-0.5" /> Secret tips and tricks used by professionals</li>
                                            <li className="flex items-start gap-3"><ArrowRight className="w-5 h-5 text-lavender shrink-0 mt-0.5" /> Building a strong foundation for your creative career</li>
                                        </>
                                    )}
                                </ul>
                            </div>
                        </div>

                        <div className="w-full md:w-80 mt-10 md:mt-0 shrink-0">
                            <div className="bg-black/30 border border-white/10 rounded-2xl p-6 sticky top-24">
                                {course.enrolled ? (
                                    <>
                                        <div className="flex justify-between text-sm mb-2 font-bold text-gray-300">
                                            <span>Progress</span>
                                            <span className="text-blue-400">{course.progress || 0}%</span>
                                        </div>
                                        <div className="w-full bg-white/10 rounded-full h-2 mb-6 overflow-hidden">
                                            <div className="bg-gradient-to-r from-blue-500 to-lavender h-2 rounded-full" style={{ width: `${course.progress || 0}%` }}></div>
                                        </div>
                                        <button className="w-full bg-lavender text-white font-bold py-4 rounded-xl hover:bg-lavender-dark transition-colors shadow-lg shadow-lavender/20 flex items-center justify-center gap-2 text-lg">
                                            <PlayCircle className="w-6 h-6" /> Continue Learning
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <div className="text-3xl font-bold text-white mb-6">Free <span className="text-sm font-normal text-gray-500 line-through ml-2">₹10,000</span></div>
                                        <button className="w-full bg-blue-500 text-white font-bold py-4 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20 text-lg">
                                            Enroll Now
                                        </button>
                                        <p className="text-xs text-center text-gray-500 mt-4">Includes lifetime access and resources.</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
