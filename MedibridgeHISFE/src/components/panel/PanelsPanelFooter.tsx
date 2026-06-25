import React from 'react';
import styles from './Panel.module.css';

export interface PanelsPanelFooterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
    children: React.ReactNode;
}

export const PanelsPanelFooter = ({ children, ...props }: PanelsPanelFooterProps) => {
    return (
        <div className={styles.footer} {...props}>
            {children}
        </div>
    );
};
