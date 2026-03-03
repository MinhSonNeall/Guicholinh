import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import type { Notification } from '../../context/NotificationContext';
import { useNotification } from '../../context/NotificationContext';
import './Toast.css';

const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <Info size={20} />,
    warning: <AlertTriangle size={20} />,
};

interface ToastProps {
    notification: Notification;
}

const Toast: React.FC<ToastProps> = ({ notification }) => {
    const { removeNotification } = useNotification();
    const { id, type, message } = notification;

    return (
        <div className={`toast toast--${type} animate-slide-in`}>
            <div className="toast__icon">{icons[type]}</div>
            <div className="toast__content">
                <p className="toast__message">{message}</p>
            </div>
            <button
                className="toast__close"
                onClick={() => removeNotification(id)}
                aria-label="Close notification"
            >
                <X size={16} />
            </button>
        </div>
    );
};

export const ToastContainer: React.FC = () => {
    const { notifications } = useNotification();

    if (notifications.length === 0) return null;

    return (
        <div className="toast-container">
            {notifications.map((notification) => (
                <Toast key={notification.id} notification={notification} />
            ))}
        </div>
    );
};
