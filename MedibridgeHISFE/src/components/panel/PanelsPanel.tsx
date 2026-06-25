import React, { forwardRef } from 'react';
import styles from './Panel.module.css';
import type { ComponentSize } from '../types';
import { PanelsPanelHeader } from './PanelsPanelHeader';
import { PanelsPanelBody } from './PanelsPanelBody';
import { PanelsPanelFooter } from './PanelsPanelFooter';

export interface PanelsPanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
    flex?: number;
    size?: ComponentSize;
    children: React.ReactNode;
}

const PanelsPanelRoot = forwardRef<HTMLDivElement, PanelsPanelProps>(({
    flex = 1,
    size,
    children,
    ...props
}, ref) => {
    const customStyle: React.CSSProperties = {
        flex: flex,
    };

    const content = (
        <div
            ref={ref}
            className={`${styles.panel} ${size ? styles[`size_${size}`] : ''}`}
            style={customStyle}
            {...props}
        >
            {children}
        </div>
    );

    return content;
});

PanelsPanelRoot.displayName = 'PanelsPanel';

export const PanelsPanel = PanelsPanelRoot as typeof PanelsPanelRoot & {
    Header: typeof PanelsPanelHeader;
    Body: typeof PanelsPanelBody;
    Footer: typeof PanelsPanelFooter;
};

PanelsPanel.Header = PanelsPanelHeader;
PanelsPanel.Body = PanelsPanelBody;
PanelsPanel.Footer = PanelsPanelFooter;
