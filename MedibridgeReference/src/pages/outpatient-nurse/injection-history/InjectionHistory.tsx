import { useState } from 'react';
import styles from './InjectionHistory.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { Select } from '../../../components/Select';
import { DateRangeInput } from '../../receptionist/appointments-list/components/DateRangeInput';
import { Tabs } from '../../../components/Tabs';
import { InfoField } from '../../../components/InfoField';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';

interface InjectionPrescription {
    name: string;      // 약품명
    value: string;     // 처방 용량
    reference: string; // 처방 횟수
    unit: string;      // 단위
}

interface InjectionHistoryItem {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: '정맥주사' | '근육주사' | '피하주사';
    orderName: string;
    injectionDate: string; // YYYY.MM.DD
    injectionTime: string; // HH:MM
    prescriptions: InjectionPrescription[];
}

const INITIAL_HISTORY: InjectionHistoryItem[] = [
    { 
        id: 'H501', 
        patientName: '이정재', 
        birthDate: '721215', 
        gender: '남',
        type: '정맥주사', 
        orderName: '비타민 수액', 
        injectionDate: '2026.06.16', 
        injectionTime: '10:30', 
        prescriptions: [
            { name: '하트만 수액', value: '500', reference: '1회', unit: 'ml' },
            { name: '아스코르빈산 (비타민C)', value: '10', reference: '1회', unit: 'g' }
        ]
    },
    { 
        id: 'H502', 
        patientName: '손예진', 
        birthDate: '820111', 
        gender: '여',
        type: '피하주사', 
        orderName: '항응고제 주사', 
        injectionDate: '2026.06.15', 
        injectionTime: '11:00', 
        prescriptions: [
            { name: '프라그민 주 (항응고제)', value: '5000', reference: '1회', unit: 'IU' }
        ]
    },
    { 
        id: 'H503', 
        patientName: '현빈', 
        birthDate: '820925', 
        gender: '남',
        type: '근육주사', 
        orderName: '소염진통제 주사', 
        injectionDate: '2026.06.17', 
        injectionTime: '14:10', 
        prescriptions: [
            { name: '디클로페낙 beta (소염진통제)', value: '75', reference: '1회', unit: 'mg' }
        ]
    },
    { 
        id: 'H504', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: '정맥주사', 
        orderName: '5% 포도당 수액 외 1개', 
        injectionDate: '2026.06.16', 
        injectionTime: '09:15', 
        prescriptions: [
            { name: '5% 포도당 수액', value: '500', reference: '1회', unit: 'ml' },
            { name: '트리헥신 주 (영양제)', value: '2', reference: '1회', unit: 'amp' }
        ]
    },
    { 
        id: 'H505', 
        patientName: '김우빈', 
        birthDate: '890716', 
        gender: '남',
        type: '피하주사', 
        orderName: '인슐린 주사', 
        injectionDate: '2026.06.15', 
        injectionTime: '08:30', 
        prescriptions: [
            { name: '인슐린 (휴물린N)', value: '10', reference: '매 식전', unit: 'IU' }
        ]
    }
];

const INJECTIONS = ['전체', '정맥주사', '근육주사', '피하주사'] as const;
type InjectionType = typeof INJECTIONS[number];

interface InjectionHistoryTableProps {
    filteredHistory: InjectionHistoryItem[];
    columns: Column<InjectionHistoryItem>[];
    selectedItem: InjectionHistoryItem | null;
    setSelectedItem: (item: InjectionHistoryItem | null) => void;
}

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};

const InjectionHistoryTable: React.FC<InjectionHistoryTableProps> = ({
    filteredHistory,
    columns,
    selectedItem,
    setSelectedItem,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredHistory}
            size="md"
            color="red"
            onRowClick={(row) => setSelectedItem(row as InjectionHistoryItem)}
            emptyMessage="조회 조건에 부합하는 주사 이력이 없습니다."
            rowClassName={(row) => row.id === selectedItem?.id ? styles.activeRow : ''}
        />
    );
};

export const InjectionHistory = () => {
    const [history] = useState<InjectionHistoryItem[]>(INITIAL_HISTORY);
    
    // 필터링 상태
    const [selectedTab, setSelectedTab] = useState<InjectionType>('전체');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [timeRange, setTimeRange] = useState('전체');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItem, setSelectedItem] = useState<InjectionHistoryItem | null>(null);

    // 필터 초기화
    const handleResetFilters = () => {
        setSelectedTab('전체');
        setStartDate('');
        setEndDate('');
        setTimeRange('전체');
        setSearchQuery('');
        setSelectedItem(null);
    };

    // 실시간 필터링 적용된 목록
    const filteredHistory = history.filter(item => {
        // 1. 주사 구분 (탭) 필터
        if (selectedTab !== '전체' && item.type !== selectedTab) {
            return false;
        }

        // 2. 기간 필터링
        if (startDate && item.injectionDate < startDate) return false;
        if (endDate && item.injectionDate > endDate) return false;

        // 3. 시간대 필터링 (오전: 09:00 ~ 13:00 / 오후: 13:00 ~ 18:00)
        if (timeRange !== '전체') {
            if (timeRange === '오전') {
                if (item.injectionTime > '13:00') return false;
            } else if (timeRange === '오후') {
                if (item.injectionTime < '13:00') return false;
            }
        }

        // 4. 다중 검색어 (공백 구분 - 환자명, 생년월일)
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

    // 테이블 컬럼 정의
    const columns = [
        { 
            header: '주사 일시', 
            key: 'injectionDate', 
            width: '18%', 
            render: (row: InjectionHistoryItem) => <span className={styles.dateText}>{row.injectionDate} {row.injectionTime}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '10%', 
            render: (row: InjectionHistoryItem) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { 
            header: '나이/성별', 
            key: 'ageGender', 
            width: '14%',
            align: 'center' as const,
            render: (row: InjectionHistoryItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        { 
            header: '주사구분', 
            key: 'type', 
            width: '12%',
            render: (row: InjectionHistoryItem) => <span>{row.type}</span>
        },
        { 
            header: '처방 오더명', 
            key: 'orderName', 
            width: '46%',
            render: (row: InjectionHistoryItem) => <span className={styles.orderName}>{row.orderName}</span>
        }
    ];

    // 우측 상세 처방 약품 목록 테이블 컬럼
    const detailColumns = [
        {
            header: '약품명',
            key: 'name',
            width: '45%',
            render: (row: InjectionPrescription) => <span className={styles.detailOrderName}>{row.name}</span>
        },
        {
            header: '처방 용량',
            key: 'value',
            width: '20%',
            align: 'right' as const,
            render: (row: InjectionPrescription) => <span>{row.value}</span>
        },
        {
            header: '단위',
            key: 'unit',
            width: '15%',
            align: 'center' as const,
            render: (row: InjectionPrescription) => <span>{row.unit}</span>
        },
        {
            header: '처방 횟수',
            key: 'reference',
            width: '20%',
            align: 'center' as const,
            render: (row: InjectionPrescription) => <span>{row.reference}</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 주사 이력 목록 패널 */}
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
                                        color="red"
                                    />
                                </div>
                                <div className={styles.filterItem}>
                                    <Select
                                        value={timeRange}
                                        onChange={(e) => setTimeRange(e.target.value)}
                                        size="sm"
                                        color="red"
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
                                        placeholder="환자명 또는 생년월일 검색..."
                                        size="sm"
                                        color="red"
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

                        {/* 주사구분 탭 모듈 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as InjectionType);
                                setSelectedItem(null); // 탭 변경 시 선택 항목 상세 리셋
                            }} color="red">
                                <Tabs.List>
                                    {INJECTIONS.map((injection) => (
                                        <Tabs.Tab key={injection} value={injection}>
                                            {injection}
                                        </Tabs.Tab>
                                    ))}
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 테이블 영역 */}
                        <div className={styles.tableSection}>
                            <InjectionHistoryTable
                                filteredHistory={filteredHistory}
                                columns={columns}
                                selectedItem={selectedItem}
                                setSelectedItem={setSelectedItem}
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 상세 패널 */}
                <div className={styles.rightPanel}>
                    {selectedItem ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>주사 이력 상세</h3>
                            </div>

                            {/* 환자 및 주사 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedItem.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedItem.birthDate, selectedItem.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="주사구분" value={selectedItem.type} />
                                        <InfoField label="주사 일시" value={`${selectedItem.injectionDate} ${selectedItem.injectionTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                            {/* 세부 처방 약품 목록 테이블 */}
                            <div className={styles.detailTableSection}>
                                <div className={styles.detailTableWrapper}>
                                    <Table
                                        columns={detailColumns}
                                        data={selectedItem.prescriptions || []}
                                        size="md"
                                        color="red"
                                        emptyMessage="상세 처방 약품 내역이 없습니다."
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.emptyIconDetail}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            <p className={styles.emptyDetailText}>
                                좌측 목록에서 주사 이력을 선택하여 상세 내역을 확인할 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
