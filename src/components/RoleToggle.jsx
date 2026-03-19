import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Layout, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RoleToggle() {
    const { user, activeRole, switchRole } = useAuth();

    // Check if user has dual roles
    const hasDualRoles = user?.roles && user.roles.includes('CLIENT') && user.roles.includes('CREATOR');

    if (!user || !hasDualRoles) return null;

    const isCreator = activeRole === 'CREATOR';
    const targetRole = isCreator ? 'CLIENT' : 'CREATOR';
    const Icon = isCreator ? Layout : Briefcase;
    const label = isCreator ? 'Artist Profile' : 'Client Profile';

    return (
        <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-theme-muted font-bold hidden md:inline-block">Viewing As:</span>
            <button
                onClick={() => switchRole(targetRole)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-full border border-theme-border bg-theme-surface hover:bg-theme-surface-hover transition-all shadow-sm"
                title={`Switch to ${targetRole}`}
            >
                <Icon className="w-3.5 h-3.5 text-lavender" />
                <span className="text-xs font-bold text-theme-text group-hover:text-lavender transition-colors">{label}</span>
                <RefreshCw className="w-3 h-3 text-theme-muted group-hover:rotate-180 transition-transform duration-500" />
            </button>
        </div>
    );
}
