import React, { useState, useRef, useEffect } from 'react';
import styles from './Dropdown.module.css';

export interface DropdownProps {
    trigger: React.ReactNode | ((isOpen: boolean) => React.ReactNode);
    children: React.ReactNode;
    align?: 'left' | 'center' | 'right';
    color?: 'green' | 'indigo' | 'red' | 'gray' | 'slate' | 'teal';
    fullWidth?: boolean;
}

export const Dropdown = ({
    trigger,
    children,
    align = 'left',
    color = 'green',
    fullWidth = false
}: DropdownProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // 외부 클릭 시 팝업 닫기
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const renderTrigger = () => {
        if (typeof trigger === 'function') {
            return trigger(isOpen);
        }
        return trigger;
    };

    return (
        <div 
            className={`
                ${styles.dropdownContainer} 
                ${fullWidth ? styles.fullWidth : ''}
            `.trim().replace(/\s+/g, ' ')} 
            ref={containerRef}
        >
            <div className={styles.triggerWrapper} onClick={handleToggle}>
                {renderTrigger()}
            </div>
            {isOpen && (
                <div 
                    className={`
                        ${styles.dropdownPopover} 
                        ${styles[`align_${align}`]}
                        ${styles[`color_${color}`]}
                        ${fullWidth ? styles.fullWidth : ''}
                    `.trim().replace(/\s+/g, ' ')}
                    onClick={() => setIsOpen(false)} // 메뉴 아이템 클릭 시 기본 닫기 작동
                >
                    {children}
                </div>
            )}
        </div>
    );
};

Dropdown.displayName = 'Dropdown';
