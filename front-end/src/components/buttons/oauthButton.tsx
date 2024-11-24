import React from 'react';



async function callOAuth(name: string): Promise<void> {
    switch (name) {
        case "google":
            console.log("Google button clicked");
            break;
        case "42":
            console.log("42 button clicked");
            break;
        case "github":
            console.log("github button clicked");
            break;
        default:
            console.log("OAuth button clicked");
            break;
    }
}

interface OAuthButtonsProps {
    name : string
    className: string;
}

export default function OAuthButtons({ name, className }: OAuthButtonsProps) {
    return (
        <button onClick={async () => await callOAuth(name)}
        className={`${className} flex-1 text-center py-2 border-spacing-28  hover:bg-orange-500`}>
            <img src={`/images/auth/oauth/${name}.svg`} alt={name} className='mx-auto'/>
        </button>
    );
}