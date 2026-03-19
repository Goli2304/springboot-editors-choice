import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { pageTransitionVariants } from './utils/animations';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Portfolios from './pages/Portfolios';
import Creators from './pages/Creators';
import Gigs from './pages/Gigs';
import Masterclasses from './pages/Masterclasses';
import MasterclassDetail from './pages/MasterclassDetail';
import Challenges from './pages/Challenges';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Reflections from './pages/Reflections';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import PortfolioEditor from './components/PortfolioEditor';
import PortfolioCreate from './pages/PortfolioCreate';
import PortfolioEdit from './pages/PortfolioEdit';

import PortfolioDetailsSkeleton from './components/PortfolioDetailsSkeleton';
const PortfolioDetails = lazy(() => import('./pages/PortfolioDetails'));

// Contact
import ContactUs from './pages/ContactUs';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

// Custom wrapper to apply page transitions cleanly to all routes
const PageWrapper = ({ children }) => (
    <motion.div
        variants={pageTransitionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full h-full"
    >
        {children}
    </motion.div>
);

function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public Routes */}
                <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
                <Route path="/signup" element={<PageWrapper><Signup /></PageWrapper>} />
                <Route path="/admin/login" element={<PageWrapper><AdminLogin /></PageWrapper>} />

                {/* Admin Protected Route */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute requiredRole="ADMIN">
                            <PageWrapper><AdminDashboard /></PageWrapper>
                        </ProtectedRoute>
                    }
                />

                {/* Protected Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><PageWrapper><Dashboard /></PageWrapper></ProtectedRoute>} />
                <Route path="/portfolios" element={<ProtectedRoute><PageWrapper><Portfolios /></PageWrapper></ProtectedRoute>} />
                <Route path="/creators" element={<ProtectedRoute><PageWrapper><Creators /></PageWrapper></ProtectedRoute>} />
                <Route path="/gigs" element={<ProtectedRoute><PageWrapper><Gigs /></PageWrapper></ProtectedRoute>} />
                <Route path="/masterclasses" element={<ProtectedRoute><PageWrapper><Masterclasses /></PageWrapper></ProtectedRoute>} />
                <Route path="/masterclass/:id" element={<ProtectedRoute><PageWrapper><MasterclassDetail /></PageWrapper></ProtectedRoute>} />
                <Route path="/challenges" element={<ProtectedRoute><PageWrapper><Challenges /></PageWrapper></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><PageWrapper><Profile /></PageWrapper></ProtectedRoute>} />
                <Route path="/profile/:id" element={<ProtectedRoute><PageWrapper><Profile /></PageWrapper></ProtectedRoute>} />
                <Route path="/portfolio/create" element={<ProtectedRoute><PageWrapper><PortfolioCreate /></PageWrapper></ProtectedRoute>} />
                <Route path="/portfolio/edit/:id" element={<ProtectedRoute><PageWrapper><PortfolioEdit /></PageWrapper></ProtectedRoute>} />
                <Route path="/portfolio/:id" element={<PageWrapper><Suspense fallback={<PortfolioDetailsSkeleton />}><PortfolioDetails /></Suspense></PageWrapper>} />
                <Route path="/portfolio/edit" element={<ProtectedRoute><PageWrapper><PortfolioEditor /></PageWrapper></ProtectedRoute>} />
                <Route path="/messages" element={<ProtectedRoute><PageWrapper><Messages /></PageWrapper></ProtectedRoute>} />
                <Route path="/reflections" element={<ProtectedRoute><PageWrapper><Reflections /></PageWrapper></ProtectedRoute>} />
                <Route path="/notifications" element={<ProtectedRoute><PageWrapper><Notifications /></PageWrapper></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><PageWrapper><Settings /></PageWrapper></ProtectedRoute>} />
                <Route path="/contact-us" element={<ProtectedRoute><PageWrapper><ContactUs /></PageWrapper></ProtectedRoute>} />

                {/* Fallback routing */}
                <Route path="/" element={<PageWrapper><Login /></PageWrapper>} />
                <Route path="*" element={<PageWrapper><Login /></PageWrapper>} />
            </Routes>
        </AnimatePresence>
    );
}

function App() {
    return (
        <Router>
            <ThemeProvider>
                <Toaster 
                    position="bottom-right" 
                    toastOptions={{
                        style: {
                            background: '#1a1f2e',
                            color: '#fff',
                            border: '1px solid rgba(255,255,255,0.1)',
                        },
                        success: {
                            iconTheme: { primary: '#10b981', secondary: '#fff' },
                        },
                        error: {
                            iconTheme: { primary: '#ef4444', secondary: '#fff' },
                        },
                    }}
                />
                <AuthProvider>
                    <AnimatedRoutes />
                </AuthProvider>
            </ThemeProvider>
        </Router>
    );
}

export default App;
