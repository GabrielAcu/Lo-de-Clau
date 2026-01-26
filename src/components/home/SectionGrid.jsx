import React from 'react';

const SectionGrid = ({ children, horizontal = false }) => {
    if (horizontal) {
        return (
            <div className="flex overflow-x-auto gap-4 px-5 md:px-10 pb-4 scrollbar-hide snap-x">
                {children}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-5 md:px-10 pb-5">
            {children}
        </div>
    );
};

export default SectionGrid;
