import { useState, useRef, useEffect } from 'react';
import styles from './DateRangeInput.module.css';

interface DateRangeInputProps {
    startDate: string;
    endDate: string;
    onRangeChange: (start: string, end: string) => void;
    color?: 'green' | 'indigo' | 'amber' | 'red';
}

export const DateRangeInput = ({
    startDate,
    endDate,
    onRangeChange,
    color = 'green'
}: DateRangeInputProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [tempStart, setTempStart] = useState(startDate);
    const [tempEnd, setTempEnd] = useState(endDate);
    const containerRef = useRef<HTMLDivElement>(null);

    // 부모의 날짜 상태가 변경될 때 임시 상태 동기화 (초기화 대응)
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
        setTempStart(startDate);
        setTempEnd(endDate);
    }, [startDate, endDate]);
    /* eslint-enable react-hooks/set-state-in-effect */

    // 외부 클릭 시 팝업 닫기 구현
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

    // 적용 버튼 클릭
    const handleApply = () => {
        onRangeChange(tempStart, tempEnd);
        setIsOpen(false);
    };

    // 지우기/초기화 버튼 클릭
    const handleClear = () => {
        setTempStart('');
        setTempEnd('');
        onRangeChange('', '');
        setIsOpen(false);
    };

    // 빠른 기간 설정 헬퍼
    const handleQuickSelect = (daysOffset: number) => {
        const today = new Date(2026, 5, 16); // 시스템 기준 오늘 (2026.06.16)
        const start = new Date(today);
        start.setDate(today.getDate() - daysOffset);

        const formatDate = (date: Date) => {
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
        };

        setTempStart(formatDate(start));
        setTempEnd(formatDate(today));
    };

    // 표시할 텍스트 결정
    const getDisplayText = () => {
        if (!startDate && !endDate) return '';
        if (startDate && !endDate) return `${startDate} ~`;
        if (!startDate && endDate) return `~ ${endDate}`;
        return `${startDate} ~ ${endDate}`;
    };

    return (
        <div className={`${styles.rangeContainer} ${styles[`color_${color}`]}`} ref={containerRef}>
            <div 
                className={styles.inputWrapper} 
                onClick={() => setIsOpen(!isOpen)}
            >
                <input
                    type="text"
                    readOnly
                    placeholder="기간 선택"
                    value={getDisplayText()}
                    className={`${styles.textInput} ${isOpen ? styles.active : ''}`}
                />
                <span className={styles.calendarIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.svgIcon}>
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                </span>
            </div>

            {isOpen && (
                <div className={styles.popover}>
                    <div className={styles.quickSelectRow}>
                        <button type="button" onClick={() => handleQuickSelect(0)} className={styles.quickBtn}>오늘</button>
                        <button type="button" onClick={() => handleQuickSelect(7)} className={styles.quickBtn}>최근 7일</button>
                        <button type="button" onClick={() => handleQuickSelect(30)} className={styles.quickBtn}>최근 30일</button>
                    </div>

                    <div className={styles.pickerBody}>
                        <div className={styles.pickerItem}>
                            <span className={styles.pickerLabel}>시작일</span>
                            <input
                                type="date"
                                value={tempStart}
                                onChange={(e) => setTempStart(e.target.value)}
                                className={styles.datePicker}
                            />
                        </div>
                        <span className={styles.rangeDivider}>~</span>
                        <div className={styles.pickerItem}>
                            <span className={styles.pickerLabel}>종료일</span>
                            <input
                                type="date"
                                value={tempEnd}
                                onChange={(e) => setTempEnd(e.target.value)}
                                className={styles.datePicker}
                            />
                        </div>
                    </div>

                    <div className={styles.popoverActions}>
                        <button type="button" onClick={handleClear} className={styles.clearBtn}>
                            초기화
                        </button>
                        <button type="button" onClick={handleApply} className={styles.applyBtn}>
                            적용
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
