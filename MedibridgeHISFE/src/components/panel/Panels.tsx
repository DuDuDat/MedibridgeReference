import React from 'react';
import styles from './Panel.module.css';
import { PanelsPanel } from './PanelsPanel';

export interface PanelsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
    direction?: 'horizontal' | 'vertical';
    flex?: number;
    size?: number;
    children: React.ReactNode;
}

const PanelsRoot = ({
    direction = 'horizontal',
    flex,
    size,
    children,
    ...props
}: PanelsProps) => {
    const customStyle: React.CSSProperties = {
        display: 'flex',
        flexDirection: direction === 'horizontal' ? 'row' : 'column',
        flex: flex,
        width: direction === 'horizontal' && size !== undefined ? `${size}px` : undefined,
        height: direction === 'vertical' && size !== undefined ? `${size}px` : undefined,
        minHeight: 0,
        minWidth: 0,
    };

    return (
        <div
            className={styles.group}
            style={customStyle}
            {...props}
        >
            {children}
        </div>
    );
};

PanelsRoot.displayName = 'Panels';

export const Panels = PanelsRoot as typeof PanelsRoot & {
    Panel: typeof PanelsPanel;
};

Panels.Panel = PanelsPanel;
