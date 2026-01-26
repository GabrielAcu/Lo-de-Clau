import React from 'react';
import { ArrowRight } from 'lucide-react';

const SectionHeader = ({ title, showLink, linkText = "Ver todo", onLinkClick }) => {
    return (
        <div className="flex justify-between items-center px-5 md:px-10 mb-4 mt-6">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            {showLink && (
                <button
                    onClick={onLinkClick}
                    className="text-sm text-primary font-semibold flex items-center gap-1 hover:opacity-80 transition-opacity bg-transparent border-none cursor-pointer"
                >
                    {linkText} <ArrowRight size={16} />
                </button>
            )}
        </div>
    );
};

export default SectionHeader;
