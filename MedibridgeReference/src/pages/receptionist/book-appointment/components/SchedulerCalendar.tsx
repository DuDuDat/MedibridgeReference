import { useState } from 'react';
import styles from './SchedulerCalendar.module.css';
import { Dropdown } from '../../../../components/Dropdown';

interface DoctorInfo {
    name: string;
    dept: '내과' | '정형외과' | '물리치료' | '도수치료';
    room: string;
}

const DOCTORS_LIST: DoctorInfo[] = [
    { name: '김종현', dept: '내과', room: '1진료실' },
    { name: '이미라', dept: '내과', room: '2진료실' },
    { name: '김정형', dept: '정형외과', room: '3진료실' },
    { name: '최관절', dept: '물리치료', room: '물리치료실' },
    { name: '박물리', dept: '물리치료', room: '물리치료실' },
    { name: '강도수', dept: '도수치료', room: '도수치료실' }
];

const formatDateStr = (date: Date): string => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

const getDayOfWeekName = (date: Date): string => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return days[date.getDay()];
};

const SYSTEM_TODAY = new Date();

const isBeforeToday = (date: Date): boolean => {
    const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const d2 = new Date(SYSTEM_TODAY.getFullYear(), SYSTEM_TODAY.getMonth(), SYSTEM_TODAY.getDate());
    return d1 < d2;
};

interface SchedulerCalendarProps {
    selectedCell: {
        doctor: DoctorInfo;
        dateStr: string;
    } | null;
    onCellClick: (doctor: DoctorInfo, dateStr: string) => void;
    onClearSelection: () => void;
}

export const SchedulerCalendar = ({
    selectedCell,
    onCellClick,
    onClearSelection
}: SchedulerCalendarProps) => {
    // 실시간 오늘 날짜를 초기값으로 세팅
    const [startDate, setStartDate] = useState<Date>(() => new Date());
    const [deptFilter, setDeptFilter] = useState<'전체' | '내과' | '정형외과' | '물리치료' | '도수치료'>('전체');

    // 필터 적용 의사 목록
    const filteredDoctors = DOCTORS_LIST.filter(doc => {
        if (deptFilter === '전체') return true;
        return doc.dept === deptFilter;
    });

    // 10일치 날짜 목록 생성
    const getDatesArray = (start: Date): Date[] => {
        const dates: Date[] = [];
        for (let i = 0; i < 10; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            dates.push(d);
        }
        return dates;
    };

    const dates = getDatesArray(startDate);
    const startDayNum = dates[0].getDate();
    const endDayNum = dates[9].getDate();

    // 요일별 휴진 검사
    const isClosedCell = (doctorName: string, date: Date): boolean => {
        const day = date.getDay(); // 0: 일, 1: 월, 2: 화, 3: 수, 4: 목, 5: 금, 6: 토
        if (doctorName === '김종현') {
            return day === 3 || day === 6 || day === 0; // 수, 토, 일 휴진
        }
        if (doctorName === '이미라') {
            return day === 4 || day === 0; // 목, 일 휴진
        }
        if (doctorName === '김정형') {
            return day === 2 || day === 0; // 화, 일 휴진
        }
        return day === 0; // 치료사들은 일요일 휴무
    };

    // 날짜 가감 (10일 단위)
    const handlePrevDays = () => {
        const newDate = new Date(startDate);
        newDate.setDate(startDate.getDate() - 10);
        if (isBeforeToday(newDate)) return;
        setStartDate(newDate);
        onClearSelection();
    };

    const handleNextDays = () => {
        const newDate = new Date(startDate);
        newDate.setDate(startDate.getDate() + 10);
        setStartDate(newDate);
        onClearSelection();
    };

    // '오늘' 이동
    const handleGoToday = () => {
        setStartDate(new Date());
        onClearSelection();
    };

    const renderColGroup = () => (
        <colgroup>
            <col style={{ width: '120px' }} />
            {dates.map((_, index) => (
                <col key={index} style={{ width: 'calc((100% - 120px) / 10)' }} />
            ))}
        </colgroup>
    );

    return (
        <div className={styles.calendarCard}>
            <div className={styles.controlBar}>
                <div className={styles.navGroup}>
                    <div className={styles.dateNavigator}>
                        <button onClick={handlePrevDays} className={styles.navBtn} aria-label="이전 10일">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="15 18 9 12 15 6" />
                            </svg>
                        </button>
                        <span className={styles.rangeText}>
                            {startDayNum} - {endDayNum}
                        </span>
                        <button onClick={handleNextDays} className={styles.navBtn} aria-label="다음 10일">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="9 18 15 12 9 6" />
                            </svg>
                        </button>
                    </div>
                    <button onClick={handleGoToday} className={styles.todayBtn}>
                        오늘
                    </button>
                    <span className={styles.monthDisplayText}>
                        {startDate.getFullYear()}년 {startDate.getMonth() + 1}월
                    </span>
                </div>

                <div className={styles.filterGroup}>
                    <Dropdown
                        align="right"
                        trigger={() => (
                            <button
                                type="button"
                                className={`${styles.filterBtn} ${deptFilter !== '전체' ? styles.filterBtnActive : ''}`}
                            >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                                </svg>
                                필터 {deptFilter !== '전체' ? `(${deptFilter})` : ''}
                            </button>
                        )}
                    >
                        {(['전체', '내과', '정형외과', '물리치료', '도수치료'] as const).map(dept => (
                            <button
                                type="button"
                                key={dept}
                                onClick={() => setDeptFilter(dept)}
                                className={deptFilter === dept ? 'active' : ''}
                            >
                                {dept === '전체' ? '전체 진료과' : dept}
                            </button>
                        ))}
                    </Dropdown>
                </div>
            </div>

            <div className={styles.tableWrapper}>
                <div className={styles.headerContainer}>
                    <table className={styles.schedulerTable}>
                        {renderColGroup()}
                        <thead>
                            <tr>
                                <th className={styles.tableHeaderCell}>의료진</th>
                                {dates.map((date, index) => {
                                    const isSat = date.getDay() === 6;
                                    const isSun = date.getDay() === 0;
                                    const headerClass = `${styles.tableHeaderCell} ${isSat ? styles.satHeader : ''} ${isSun ? styles.sunHeader : ''}`;
                                    return (
                                        <th key={index} className={headerClass}>
                                            {date.getDate()}({getDayOfWeekName(date)})
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                    </table>
                </div>
                <div className={styles.bodyContainer}>
                    <table className={styles.schedulerTable}>
                        {renderColGroup()}
                        <tbody>
                            {filteredDoctors.map((doc) => (
                                <tr key={doc.name}>
                                    <td className={styles.doctorCell}>
                                        <div className={styles.doctorProfile}>
                                            <div className={styles.doctorHeader}>
                                                <span className={styles.doctorName}>{doc.name}</span>
                                            </div>
                                            <div className={styles.doctorDept}>
                                                {doc.dept}
                                            </div>
                                        </div>
                                    </td>
                                    {dates.map((date, index) => {
                                        const dateStr = formatDateStr(date);
                                        const isSat = date.getDay() === 6;
                                        const isSun = date.getDay() === 0;
                                        const isClosed = isClosedCell(doc.name, date);
                                        const isSelected = selectedCell?.doctor.name === doc.name && selectedCell?.dateStr === dateStr;

                                        if (isClosed) {
                                            return (
                                                <td key={index} className={styles.tableCell}>
                                                    <div className={styles.closedCell}>휴진</div>
                                                </td>
                                            );
                                        }

                                        const cellClass = `
                                            ${styles.tableCell}
                                            ${isSat ? styles.satCell : ''}
                                            ${isSun ? styles.sunCell : ''}
                                            ${styles.clickableCell}
                                            ${isSelected ? styles.selectedCell : ''}
                                        `.trim();

                                        return (
                                            <td
                                                key={index}
                                                className={cellClass}
                                                onClick={() => onCellClick(doc, dateStr)}
                                            >
                                                {isSelected && (
                                                    <div className={styles.selectedCheckWrapper}>
                                                        <svg
                                                            className={styles.checkIcon}
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="3.5"
                                                        >
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
