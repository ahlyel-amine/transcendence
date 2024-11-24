import React, { useState, useCallback } from 'react';
import { simulateSpinner } from '../../app/actions/authActions'; // Import simulateSpinner

interface ButtonProps {
    name: string;
    icon?: string;
    className: string;
    onClick?: () => void;
    showSpinner?: boolean;
}

const Button: React.FC<ButtonProps> = React.memo(({ name, icon, className, onClick, showSpinner = false }) => {
    const [loading, setLoading] = useState(false);

    const handleClick = useCallback(async () => {
        console.log(`${name} button clicked`);
        if (onClick && showSpinner) {
            setLoading(true);
            await simulateSpinner();
            onClick();
            setLoading(false);
        }
         else if (onClick) onClick();
         
    }, [name, onClick]);

    return (
        <div className="w-full max-w-xs">
        <button 
            onClick={handleClick}
            className={`${className} w-full py-2 flex justify-center items-center transition font-bold relative`}
        >
            {icon && <img src={`/images/${icon}.svg`} alt={name} className='mr-2'/>}
            {name}
            {loading && showSpinner && (
                <div className="border-b-4 bottom-0 left-0 bg-slate-50 h-1 animate-progress"></div>
            )}
        </button>
        </div>
    );
});

export default Button;
