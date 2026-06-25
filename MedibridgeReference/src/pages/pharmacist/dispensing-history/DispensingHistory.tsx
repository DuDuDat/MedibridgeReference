import { useState } from 'react';
import styles from './DispensingHistory.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { Select } from '../../../components/Select';
import { DateRangeInput } from '../../receptionist/appointments-list/components/DateRangeInput';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { InfoField } from '../../../components/InfoField';
import { Tabs } from '../../../components/Tabs';

interface MedicationItem {
    name: string;
    dosage: number;
    frequency: number;
    days: number;
}

interface DispensingHistoryItem {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    orderName: string;
    dispensingDate: string; // YYYY.MM.DD
    dispensingTime: string; // HH:MM
    route: '경구' | '외용' | '흡입';
    medications: MedicationItem[];
}

const INITIAL_DISPENSING_HISTORY: DispensingHistoryItem[] = [
    { 
        id: 'DH001', 
        patientName: '강태형', 
        birthDate: '920311', 
        gender: '남',
        orderName: '아모디핀정 5mg 외 2건', 
        dispensingDate: '2026.06.17', 
        dispensingTime: '10:24',
        route: '경구',
        medications: [
            { name: '아모디핀정 5mg (Amlodipine)', dosage: 1, frequency: 1, days: 30 },
            { name: '크레스토정 10mg (Rosuvastatin)', dosage: 1, frequency: 1, days: 30 },
            { name: '가스모틴정 5mg (Mosapride)', dosage: 1, frequency: 3, days: 30 }
        ]
    },
    { 
        id: 'DH002', 
        patientName: '이유리', 
        birthDate: '870924', 
        gender: '여',
        orderName: '타이레놀 ER서방정 외 2건', 
        dispensingDate: '2026.06.17', 
        dispensingTime: '10:35',
        route: '경구',
        medications: [
            { name: '타이레놀 ER서방정 650mg', dosage: 1, frequency: 3, days: 5 },
            { name: '씨투스정 50mg (Pranlukast)', dosage: 1, frequency: 2, days: 5 },
            { name: '뮤코펙트정 30mg (Ambroxol)', dosage: 1, frequency: 3, days: 5 }
        ]
    },
    { 
        id: 'DH003', 
        patientName: '최민준', 
        birthDate: '951102', 
        gender: '남',
        orderName: '낙센에프정 500mg 외 1건', 
        dispensingDate: '2026.06.17', 
        dispensingTime: '10:50',
        route: '경구',
        medications: [
            { name: '낙센에프정 500mg (Naproxen)', dosage: 1, frequency: 2, days: 7 },
            { name: '스티렌투엑스정 90mg (Artemisia)', dosage: 1, frequency: 2, days: 7 }
        ]
    },
    { 
        id: 'DH004', 
        patientName: '한지혜', 
        birthDate: '910515', 
        gender: '여',
        orderName: '클래리시드건조시럽 외 1건', 
        dispensingDate: '2026.06.17', 
        dispensingTime: '11:05',
        route: '경구',
        medications: [
            { name: '클래리시드건조시럽 125mg/5mL', dosage: 4, frequency: 2, days: 3 },
            { name: '코오롱코미시럽 500mL', dosage: 5, frequency: 3, days: 3 }
        ]
    },
    { 
        id: 'DH005', 
        patientName: '김현수', 
        birthDate: '820412', 
        gender: '남',
        orderName: '자누비아정 100mg 외 1건', 
        dispensingDate: '2026.06.16', 
        dispensingTime: '14:15',
        route: '경구',
        medications: [
            { name: '자누비아정 100mg (Sitagliptin)', dosage: 1, frequency: 1, days: 30 },
            { name: '메트포르민정 500mg (Metformin)', dosage: 1, frequency: 2, days: 30 }
        ]
    },
    { 
        id: 'DH006', 
        patientName: '박지민', 
        birthDate: '900823', 
        gender: '남',
        orderName: '코대원포르테시럽 외 2건', 
        dispensingDate: '2026.06.15', 
        dispensingTime: '09:40',
        route: '경구',
        medications: [
            { name: '코대원포르테시럽 20mL', dosage: 1, frequency: 3, days: 3 },
            { name: '싱귤레어정 10mg (Montelukast)', dosage: 1, frequency: 1, days: 3 },
            { name: '레보투스정 60mg (Levodropropizine)', dosage: 1, frequency: 3, days: 3 }
        ]
    },
    {
        id: 'DH007', 
        patientName: '홍길동', 
        birthDate: '780101', 
        gender: '남',
        orderName: '니조랄액 2% 외 1건', 
        dispensingDate: '2026.06.15', 
        dispensingTime: '11:30',
        route: '외용',
        medications: [
            { name: '니조랄액 2% (Ketoconazole)', dosage: 1, frequency: 1, days: 14 },
            { name: '더모베이트연고 0.05% (Clobetasol)', dosage: 1, frequency: 2, days: 14 }
        ]
    },
    {
        id: 'DH008', 
        patientName: '임꺽정', 
        birthDate: '850505', 
        gender: '남',
        orderName: '심비코트터부헬러 160/4.5mcg', 
        dispensingDate: '2026.06.14', 
        dispensingTime: '16:20',
        route: '흡입',
        medications: [
            { name: '심비코트터부헬러 160/4.5mcg (Budesonide/Formoterol)', dosage: 1, frequency: 2, days: 30 }
        ]
    }
];

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};

export const DispensingHistory = () => {
    const [history] = useState<DispensingHistoryItem[]>(INITIAL_DISPENSING_HISTORY);
    const [selectedHistory, setSelectedHistory] = useState<DispensingHistoryItem | null>(null);
    const [selectedTab, setSelectedTab] = useState<'경구' | '외용' | '흡입'>('경구');
    
    // 필터링 상태
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [timeRange, setTimeRange] = useState('전체');
    const [searchQuery, setSearchQuery] = useState('');

    // 필터 초기화
    const handleResetFilters = () => {
        setStartDate('');
        setEndDate('');
        setTimeRange('전체');
        setSearchQuery('');
    };

    // 실시간 필터링 적용된 목록
    const filteredHistory = history.filter(item => {
        // 0. 투여 경로 탭 필터링
        if (item.route !== selectedTab) return false;

        // 1. 기간 필터링
        if (startDate && item.dispensingDate < startDate.replace(/-/g, '.')) return false;
        if (endDate && item.dispensingDate > endDate.replace(/-/g, '.')) return false;

        // 2. 시간대 필터링 (오전: 09:00 ~ 13:00 / 오후: 13:00 ~ 18:00)
        if (timeRange !== '전체') {
            if (timeRange === '오전') {
                if (item.dispensingTime > '13:00') return false;
            } else if (timeRange === '오후') {
                if (item.dispensingTime < '13:00') return false;
            }
        }

        // 3. 다중 검색어 (공백 구분 - 환자명, 생년월일)
        if (searchQuery.trim()) {
            const queries = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const matchesAll = queries.every(q => {
                return (
                    item.patientName.toLowerCase().includes(q) ||
                    item.birthDate.includes(q)
                );
            });
            if (!matchesAll) return false;
        }

        return true;
    });

    // 좌측 목록 테이블 컬럼 정의
    const listColumns = [
        { 
            header: '조제 일시', 
            key: 'dispensingDate', 
            width: '18%', 
            render: (row: DispensingHistoryItem) => <span className={styles.dateText}>{row.dispensingDate} {row.dispensingTime}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '10%', 
            render: (row: DispensingHistoryItem) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { 
            header: '나이/성별', 
            key: 'ageGender', 
            width: '13%',
            align: 'center' as const,
            render: (row: DispensingHistoryItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        { 
            header: '처방 오더명', 
            key: 'orderName', 
            width: '59%',
            render: (row: DispensingHistoryItem) => <span className={styles.orderName}>{row.orderName}</span>
        }
    ];

    // 우측 상세 테이블 컬럼 정의
    const medicationColumns = [
        {
            header: '조제 의약품명',
            key: 'name',
            width: '55%',
            render: (row: MedicationItem) => <span className={styles.medicationName}>{row.name}</span>
        },
        {
            header: '1회 투약량',
            key: 'dosage',
            width: '15%',
            align: 'center' as const,
            render: (row: MedicationItem) => <span>{row.dosage}정/mL</span>
        },
        {
            header: '1일 횟수',
            key: 'frequency',
            width: '15%',
            align: 'center' as const,
            render: (row: MedicationItem) => <span>{row.frequency}회</span>
        },
        {
            header: '일수',
            key: 'days',
            width: '15%',
            align: 'center' as const,
            render: (row: MedicationItem) => <span>{row.days}일</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 패널 - 조제 이력 목록 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 필터 영역 */}
                        <div className={styles.filterSection}>
                            <div className={styles.compactFilterRow}>
                                <div className={styles.filterItem}>
                                    <DateRangeInput
                                        startDate={startDate}
                                        endDate={endDate}
                                        onRangeChange={(start, end) => {
                                            setStartDate(start);
                                            setEndDate(end);
                                        }}
                                        color="green"
                                    />
                                </div>
                                <div className={styles.filterItem}>
                                    <Select
                                        value={timeRange}
                                        onChange={(e) => setTimeRange(e.target.value)}
                                        size="sm"
                                        color="green"
                                    >
                                        <option value="전체">전체 시간</option>
                                        <option value="오전">오전 (09:00~13:00)</option>
                                        <option value="오후">오후 (13:00~18:00)</option>
                                    </Select>
                                </div>
                                <div className={styles.filterItem}>
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="환자명 또는 생년월일..."
                                        size="sm"
                                        color="green"
                                    />
                                </div>
                                <div className={styles.filterItem}>
                                    <Button 
                                        variant="outline" 
                                        color="gray"
                                        size="sm" 
                                        fullWidth
                                        onClick={handleResetFilters}
                                    >
                                        필터 초기화
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* 투여 경로 탭 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as '경구' | '외용' | '흡입');
                                setSelectedHistory(null); // 탭 변경 시 상세 리셋
                            }} color="green">
                                <Tabs.List>
                                    <Tabs.Tab value="경구">경구</Tabs.Tab>
                                    <Tabs.Tab value="외용">외용</Tabs.Tab>
                                    <Tabs.Tab value="흡입">흡입</Tabs.Tab>
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 조제 이력 목록 테이블 */}
                        <div className={styles.tableSection}>
                            <Table
                                columns={listColumns}
                                data={filteredHistory}
                                size="md"
                                color="green"
                                onRowClick={(row) => setSelectedHistory(row)}
                                rowClassName={(row) => row.id === selectedHistory?.id ? styles.activeRow : ''}
                                emptyMessage="조회 조건에 부합하는 조제 이력이 없습니다."
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 패널 - 선택된 조제 이력 상세 정보 */}
                <div className={styles.rightPanel}>
                    {selectedHistory ? (
                        <div className={styles.detailCard}>
                            <div className={styles.detailHeader}>
                                <h3 className={styles.detailTitle}>조제 상세 정보</h3>
                            </div>

                            {/* 환자 기본 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedHistory.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedHistory.birthDate, selectedHistory.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="투여 경로" value={selectedHistory.route} />
                                        <InfoField label="오더 일시" value={`${selectedHistory.dispensingDate} ${selectedHistory.dispensingTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                            {/* 조제 완료 약품 목록 테이블 */}
                            <div className={styles.medicationListSection}>
                                <Table
                                    columns={medicationColumns}
                                    data={selectedHistory.medications}
                                    size="sm"
                                    color="green"
                                    emptyMessage="조제된 의약품이 없습니다."
                                />
                            </div>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIconDetail}>
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="16" x2="12" y2="12" />
                                <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                            <p className={styles.emptyDetailText}>
                                좌측 조제 이력 목록에서 환자를 선택하시면 조제 및 처방 약품 상세 내역이 출력됩니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
