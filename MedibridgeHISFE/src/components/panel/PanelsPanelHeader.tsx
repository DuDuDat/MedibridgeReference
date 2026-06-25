import React from 'react';
import styles from './Panel.module.css';

export interface PanelsPanelHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
    children?: React.ReactNode;
}

export const PanelsPanelHeader = ({ children, ...props }: PanelsPanelHeaderProps) => {
    return (
        <div className={styles.header} {...props}>
            {children}
        </div>
    );
};

