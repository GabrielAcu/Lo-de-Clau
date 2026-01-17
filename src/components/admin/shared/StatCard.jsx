import React from 'react';
import './StatCard.css';

const StatCard = ({ icon, title, value, subtitle, color = 'blue', size = 'medium' }) => {
    return (
        <div className={`stat-card stat-card-${color} stat-card-${size}`}>
            <div className="stat-card-icon">
                {icon}
            </div>
            <div className="stat-card-content">
                <h3 className="stat-card-title">{title}</h3>
                <div className="stat-card-value">{value}</div>
                {subtitle && <p className="stat-card-subtitle">{subtitle}</p>}
            </div>
        </div>
    );
};

export default StatCard;
