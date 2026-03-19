import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

export default function SkillTags({ skills, onChange }) {
    const [newSkill, setNewSkill] = useState('');

    const handleAddSkill = (skillToAdd = newSkill) => {
        const trimmed = skillToAdd.trim();
        if (trimmed && !skills.includes(trimmed)) {
            onChange([...skills, trimmed]);
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        onChange(skills.filter((s) => s !== skillToRemove));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2 p-4 border border-theme-border rounded-xl bg-black/10 min-h-[80px] items-start">
                {skills.map((skill) => (
                    <span
                        key={skill}
                        className="bg-lavender/20 text-lavender px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 border border-lavender/30"
                    >
                        {skill}
                        <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-white transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </span>
                ))}
                {skills.length === 0 && (
                    <span className="text-sm text-theme-muted my-auto mx-auto">
                        No skills added yet.
                    </span>
                )}
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill();
                        }
                    }}
                    placeholder="Add a custom skill..."
                    className="flex-1 bg-theme-surface border border-theme-border rounded-lg py-2.5 px-4 text-sm text-theme-text focus:outline-none focus:border-lavender transition-colors"
                />
                <button
                    type="button"
                    onClick={() => handleAddSkill()}
                    className="bg-theme-surface border border-theme-border text-theme-text hover:text-lavender hover:border-lavender px-4 py-2.5 rounded-lg transition-colors flex items-center justify-center"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            <div className="mt-2">
                <p className="text-xs font-semibold text-theme-muted uppercase tracking-widest mb-2">Suggested Skills</p>
                <div className="flex flex-wrap gap-2">
                    {['React', 'UI/UX Design', 'Video Editing', 'Copywriting', 'SEO', 'Figma', 'Node.js', 'Photography', 'Marketing']
                        .filter((s) => !skills.includes(s))
                        .map((skill) => (
                            <button
                                key={skill}
                                type="button"
                                onClick={() => handleAddSkill(skill)}
                                className="bg-theme-surface hover:bg-theme-surface-hover px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text border border-theme-border transition-colors cursor-pointer"
                            >
                                + {skill}
                            </button>
                        ))}
                </div>
            </div>
        </div>
    );
}
