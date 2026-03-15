'use client';

import { FaWhatsapp, FaFacebook, FaInstagram } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import styles from './SocialLink.module.css';

export type SocialPlatform = 'whatsapp' | 'email' | 'facebook' | 'instagram';
export type SocialSize = 'sm' | 'md' | 'lg';

interface SocialLinkProps {
    platform: SocialPlatform;
    url: string;
    size?: SocialSize;
    label?: string;
    showLabel?: boolean;
}

const PLATFORM_CONFIG: Record<SocialPlatform, {
    icon: React.ComponentType<{ size?: number }>;
    label: string;
    colorClass: string;
}> = {
    whatsapp: { icon: FaWhatsapp, label: 'WhatsApp', colorClass: styles.whatsapp },
    email:    { icon: MdEmail,    label: 'Email',    colorClass: styles.email    },
    facebook: { icon: FaFacebook, label: 'Facebook', colorClass: styles.facebook },
    instagram:{ icon: FaInstagram,label: 'Instagram',colorClass: styles.instagram},
};

const ICON_SIZES: Record<SocialSize, number> = { sm: 18, md: 24, lg: 32 };

export default function SocialLink({
    platform,
    url,
    size = 'md',
    label,
    showLabel = false,
}: SocialLinkProps) {
    const config = PLATFORM_CONFIG[platform];
    const Icon = config.icon;
    const iconSize = ICON_SIZES[size];
    const displayLabel = label ?? config.label;

    return (
        <a
            href={url}
            target={platform === 'email' ? '_self' : '_blank'}
            rel="noopener noreferrer"
            aria-label={displayLabel}
            className={`${styles.link} ${config.colorClass} ${styles[size]}`}
        >
            <span className={styles.iconWrap}>
                <Icon size={iconSize} />
            </span>
            {showLabel && <span className={styles.label}>{displayLabel}</span>}
        </a>
    );
}
