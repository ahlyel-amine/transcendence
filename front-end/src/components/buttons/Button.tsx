import React, { useState, useCallback } from 'react';
import { Card } from '../shared/Card';

interface ButtonProps {
    name: string;
    icon?: string;
    className: string;
    onClick?: () => void;
    showSpinner?: boolean;
}

const Button: React.FC<ButtonProps> = React.memo(({ name, icon, className, onClick, showSpinner = false ,...props}) => {
    const [loading, setLoading] = useState(false);

    const handleClick = useCallback(async () => {
        if (onClick && showSpinner) {
            setLoading(true);
            onClick();
            setLoading(false);
        }
         else if (onClick) onClick();
         
    }, [name, onClick]);

    return (
        <Card top={true} className="w-full max-w-xs">
        <button 
            {...props}
            onClick={handleClick}
            className={`${className} w-full py-2 flex justify-center items-center transition font-bold relative`}
        >
            {icon && <img src={`/images/${icon}.svg`} alt={name} className='mr-2'/>}
            {name}
            {loading && showSpinner && (
                <div className="border-b-4 bottom-0 left-0 bg-slate-50 h-1 animate-progress"></div>
            )}
        </button>
        </Card>
    );
});

export default Button;
