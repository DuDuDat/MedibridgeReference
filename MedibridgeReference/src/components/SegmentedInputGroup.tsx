import { Children, Fragment } from 'react';
import type { ReactNode } from 'react';
import styles from './SegmentedInputGroup.module.css';

export interface SegmentedInputGroupProps {
    children: ReactNode;
    separator?: ReactNode;
    className?: string;
}

export function SegmentedInputGroup({
    children,
    separator = '-',
    className = '',
}: SegmentedInputGroupProps) {
    const segments = Children.toArray(children);

    return (
        <div className={`${styles.group} ${className}`.trim()}>
            {segments.map((segment, index) => (
                <Fragment key={index}>
                    <div className={styles.segment}>{segment}</div>
                    {index < segments.length - 1 && (
                        <span className={styles.separator} aria-hidden="true">
                            {separator}
                        </span>
                    )}
                </Fragment>
            ))}
        </div>
    );
}
