import React from 'react';
import styles from './Panel.module.css';

export interface PanelsPanelBodyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
    children: React.ReactNode;
    scrollable?: boolean;
}

export const PanelsPanelBody = ({ children, scrollable = false, ...props }: PanelsPanelBodyProps) => {
    return (
        <div className={`${styles.content} ${scrollable ? styles.scrollable : ''}`} {...props}>
            {children}
        </div>
    );
};
