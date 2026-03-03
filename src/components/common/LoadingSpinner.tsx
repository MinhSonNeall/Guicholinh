import React from 'react';
import { Loader2 } from 'lucide-react';
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
    size?: 'small' | 'medium' | 'large';
    fullPage?: boolean;
    message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'medium',
    fullPage = false,
    message = 'Đang tải...'
}) => {
    const sizeClass = `spinner-${size}`;

    if (fullPage) {
        return (
            <div className="loading-spinner-fullpage">
                <div className="spinner-content">
                    <Loader2 className={`spinner-icon ${sizeClass}`} />
                    {message && <p className="spinner-message">{message}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="loading-spinner-inline">
            <Loader2 className={`spinner-icon ${sizeClass}`} />
            {message && <p className="spinner-message">{message}</p>}
        </div>
    );
};

export default LoadingSpinner;
