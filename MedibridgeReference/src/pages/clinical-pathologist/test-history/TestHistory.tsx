import { useState } from 'react';
import styles from './TestHistory.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { DateRangeInput } from '../../receptionist/appointments-list/components/DateRangeInput';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import { InfoField } from '../../../components/InfoField';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';

const renderUnit = (unit: string) => {
    if (!unit) return null;
    const match = unit.match(/(.*)\^(\d+)(.*)/);
    if (match) {
        return (
            <>
                {match[1]}
                <sup>{match[2]}</sup>
                {match[3]}
            </>
        );
    }
    return <>{unit}</>;
};

interface TestResultValue {
    name: string;
    value: string;
    unit: string;
    reference: string;
    isAbnormal: boolean;
    abnormalDirection?: 'up' | 'down';
}

interface SpecimenResultItem {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: '혈액' | '요' | '체액';
    orderName: string;
    orderDate: string;
    orderTime: string;
    status: '검사중' | '검사완료';
    results?: TestResultValue[];
}

const INITIAL_RESULTS: SpecimenResultItem[] = [
    { 
        id: 'O102', 
        patientName: '이환자', 
        birthDate: '940312', 
        gender: '여',
        type: '요', 
        orderName: 'UA (요합성검사)', 
        orderDate: '2026.06.17', 
        orderTime: '11:20', 
        status: '검사완료',
        results: [
            { name: 'pH (요산도)', value: '5.5', unit: '', reference: '5.0 - 8.0', isAbnormal: false },
            { name: 'SG (요비중)', value: '1.020', unit: '', reference: '1.005 - 1.030', isAbnormal: false },
            { name: 'Protein (단백뇨)', value: '0.08', unit: 'g/L', reference: '0.00 - 0.15', isAbnormal: false }
        ]
    },
    { 
        id: 'O108', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: '요', 
        orderName: 'UA 외 1개', 
        orderDate: '2026.06.17', 
        orderTime: '09:35', 
        status: '검사완료',
        results: [
            { name: 'pH (요산도)', value: '7.5', unit: '', reference: '5.0 - 8.0', isAbnormal: false },
            { name: 'SG (요비중)', value: '1.028', unit: '', reference: '1.005 - 1.030', isAbnormal: false },
            { name: 'Protein (단백뇨)', value: '0.22', unit: 'g/L', reference: '0.00 - 0.15', isAbnormal: true, abnormalDirection: 'up' }
        ]
    },
    { 
        id: 'O111', 
        patientName: '공유', 
        birthDate: '790710', 
        gender: '남',
        type: '요', 
        orderName: 'Urine Culture', 
        orderDate: '2026.06.17', 
        orderTime: '10:05', 
        status: '검사완료',
        results: [
            { name: 'pH (요산도)', value: '6.5', unit: '', reference: '5.0 - 8.0', isAbnormal: false },
            { name: 'SG (요비중)', value: '1.012', unit: '', reference: '1.005 - 1.030', isAbnormal: false },
            { name: 'Protein (단백뇨)', value: '0.02', unit: 'g/L', reference: '0.00 - 0.15', isAbnormal: false }
        ]
    },
    { 
        id: 'O105', 
        patientName: '정검사', 
        birthDate: '761102', 
        gender: '남',
        type: '혈액', 
        orderName: 'CRP 외 1개', 
        orderDate: '2026.06.16', 
        orderTime: '15:30', 
        status: '검사완료',
        results: [
            { name: 'WBC (백혈구 수)', value: '7.8', unit: 'x10^3/μL', reference: '4.0 - 10.0', isAbnormal: false },
            { name: 'RBC (적혈구 수)', value: '4.5', unit: 'x10^6/μL', reference: '4.0 - 5.6', isAbnormal: false },
            { name: 'Hb (헤모글로빈)', value: '13.2', unit: 'g/dL', reference: '12.0 - 17.5', isAbnormal: false },
            { name: 'PLT (혈소판 수)', value: '290', unit: 'x10^3/μL', reference: '150 - 450', isAbnormal: false }
        ]
    },
    { 
        id: 'O107', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: '혈액', 
        orderName: 'CBC 외 4개', 
        orderDate: '2026.06.17', 
        orderTime: '09:30', 
        status: '검사완료',
        results: [
            { name: 'WBC (백혈구 수)', value: '11.5', unit: 'x10^3/μL', reference: '4.0 - 10.0', isAbnormal: true, abnormalDirection: 'up' },
            { name: 'RBC (적혈구 수)', value: '3.9', unit: 'x10^6/μL', reference: '4.0 - 5.6', isAbnormal: true, abnormalDirection: 'down' },
            { name: 'Hb (헤모글로빈)', value: '11.5', unit: 'g/dL', reference: '12.0 - 17.5', isAbnormal: true, abnormalDirection: 'down' },
            { name: 'PLT (혈소판 수)', value: '190', unit: 'x10^3/μL', reference: '150 - 450', isAbnormal: false }
        ]
    },
    { 
        id: 'O109', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: '체액', 
        orderName: 'CSF Analysis 외 1개', 
        orderDate: '2026.06.17', 
        orderTime: '09:40', 
        status: '검사완료',
        results: [
            { name: 'CSF Pressure (뇌척수압)', value: '195', unit: 'mmH2O', reference: '70 - 180', isAbnormal: true, abnormalDirection: 'up' },
            { name: 'CSF WBC Count', value: '12', unit: '/μL', reference: '0 - 5', isAbnormal: true, abnormalDirection: 'up' },
            { name: 'CSF Protein', value: '65', unit: 'mg/dL', reference: '15 - 45', isAbnormal: true, abnormalDirection: 'up' }
        ]
    },
    { 
        id: 'O101', 
        patientName: '김의료', 
        birthDate: '811015', 
        gender: '남',
        type: '혈액', 
        orderName: 'CBC (일반혈액검사)', 
        orderDate: '2026.06.17', 
        orderTime: '10:00', 
        status: '검사완료',
        results: [
            { name: 'WBC (백혈구 수)', value: '6.2', unit: 'x10^3/μL', reference: '4.0 - 10.0', isAbnormal: false },
            { name: 'RBC (적혈구 수)', value: '4.8', unit: 'x10^6/μL', reference: '4.0 - 5.6', isAbnormal: false },
            { name: 'Hb (헤모글로빈)', value: '14.1', unit: 'g/dL', reference: '12.0 - 17.5', isAbnormal: false },
            { name: 'PLT (혈소판 수)', value: '280', unit: 'x10^3/μL', reference: '150 - 450', isAbnormal: false }
        ]
    },
    { 
        id: 'O104', 
        patientName: '최진찰', 
        birthDate: '980724', 
        gender: '여',
        type: '혈액', 
        orderName: 'LFT (간기능검사)', 
        orderDate: '2026.06.16', 
        orderTime: '14:05', 
        status: '검사완료',
        results: [
            { name: 'WBC (백혈구 수)', value: '12.4', unit: 'x10^3/μL', reference: '4.0 - 10.0', isAbnormal: true, abnormalDirection: 'up' },
            { name: 'RBC (적혈구 수)', value: '4.2', unit: 'x10^6/μL', reference: '4.0 - 5.6', isAbnormal: false },
            { name: 'Hb (헤모글로빈)', value: '13.5', unit: 'g/dL', reference: '12.0 - 17.5', isAbnormal: false },
            { name: 'PLT (혈소판 수)', value: '310', unit: 'x10^3/μL', reference: '150 - 450', isAbnormal: false }
        ]
    },
    { 
        id: 'O106', 
        patientName: '홍길동', 
        birthDate: '891212', 
        gender: '남',
        type: '요', 
        orderName: 'UA (요합성검사)', 
        orderDate: '2026.06.15', 
        orderTime: '09:15', 
        status: '검사완료',
        results: [
            { name: 'pH (요산도)', value: '6.0', unit: '', reference: '5.0 - 8.0', isAbnormal: false },
            { name: 'SG (요비중)', value: '1.015', unit: '', reference: '1.005 - 1.030', isAbnormal: false },
            { name: 'Protein (단백뇨)', value: '0.25', unit: 'g/L', reference: '0.00 - 0.15', isAbnormal: true, abnormalDirection: 'up' }
        ]
    }
];

interface SpecimenResultTableProps {
    filteredResults: SpecimenResultItem[];
    columns: any[];
    selectedItem: SpecimenResultItem | null;
    setSelectedItem: (item: SpecimenResultItem | null) => void;
}

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};

const SpecimenResultTable: React.FC<SpecimenResultTableProps> = ({
    filteredResults,
    columns,
    selectedItem,
    setSelectedItem,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredResults}
            size="md"
            color="amber"
            onRowClick={(row) => setSelectedItem(row as SpecimenResultItem)}
            emptyMessage="조회 조건에 부합하는 오더 결과가 없습니다."
            rowClassName={(row) => row.id === selectedItem?.id ? styles.activeRow : ''}
        />
    );
};

export const TestHistory = () => {
    const [resultsList] = useState<SpecimenResultItem[]>(INITIAL_RESULTS);
    const [selectedTab, setSelectedTab] = useState<'혈액' | '요' | '체액'>('혈액');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedItem, setSelectedItem] = useState<SpecimenResultItem | null>(null);


    // 실시간 목록 필터링
    const filteredResults = resultsList.filter(item => {
        // 1. 탭 필터링
        if (item.type !== selectedTab) return false;

        // 2. 기간 필터링
        if (startDate && item.orderDate < startDate) return false;
        if (endDate && item.orderDate > endDate) return false;

        // 3. 검색 필터링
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

    const columns = [
        {
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: SpecimenResultItem, idx: number) => <span>{idx + 1}</span>
        },
        {
            header: '검사 일시',
            key: 'orderDate',
            width: '18%',
            render: (row: SpecimenResultItem) => <span className={styles.dateText}>{row.orderDate} {row.orderTime}</span>
        },
        {
            header: '환자명',
            key: 'patientName',
            width: '9%',
            render: (row: SpecimenResultItem) => <span className={styles.patientName}>{row.patientName}</span>
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '13%',
            align: 'center' as const,
            render: (row: SpecimenResultItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        {
            header: '검사 항목',
            key: 'testItems',
            width: '55%',
            render: (row: SpecimenResultItem) => {
                const itemsStr = row.results?.map(r => r.name.split(' ')[0]).join('/') || '-';
                return (
                    <span className={styles.ellipsisText} title={itemsStr}>
                        {itemsStr}
                    </span>
                );
            }
        }
    ];

    const detailColumns = [
        {
            header: '검사항목',
            key: 'name',
            width: '30%',
            render: (row: TestResultValue) => <span className={styles.testName}>{row.name}</span>
        },
        {
            header: '결과치',
            key: 'value',
            width: '20%',
            align: 'right' as const,
            render: (row: TestResultValue) => {
                let colorClass = '';
                if (row.isAbnormal) {
                    colorClass = row.abnormalDirection === 'up' ? styles.textAbnormalUp : styles.textAbnormalDown;
                }
                return (
                    <span className={`${styles.testValue} ${colorClass}`}>
                        {row.value}
                    </span>
                );
            }
        },
        {
            header: '참고치',
            key: 'reference',
            width: '25%',
            align: 'center' as const,
            render: (row: TestResultValue) => (
                <span className={styles.testRef}>
                    {row.reference}
                </span>
            )
        },
        {
            header: '단위',
            key: 'unit',
            width: '25%',
            align: 'center' as const,
            render: (row: TestResultValue) => (
                <span className={styles.testUnit}>
                    {renderUnit(row.unit)}
                </span>
            )
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 목록 패널 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 필터 영역 */}
                        <div className={styles.filterSection}>
                            <div className={styles.filterRow}>
                                <div className={styles.filterItemDate}>
                                    <DateRangeInput
                                        startDate={startDate}
                                        endDate={endDate}
                                        onRangeChange={(start, end) => {
                                            setStartDate(start);
                                            setEndDate(end);
                                        }}
                                        color="amber"
                                    />
                                </div>
                                <div className={styles.filterItemSearch}>
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="환자명 또는 생년월일 검색..."
                                        size="sm"
                                        color="amber"
                                    />
                                </div>
                                <div className={styles.filterItemReset}>
                                    <Button
                                        variant="outline"
                                        color="gray"
                                        size="sm"
                                        fullWidth
                                        onClick={() => {
                                            setStartDate('');
                                            setEndDate('');
                                            setSearchQuery('');
                                        }}
                                    >
                                        필터 초기화
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* 탭 헤더 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as '혈액' | '요' | '체액');
                                setSelectedItem(null); // 탭 변경 시 상세 리셋
                            }} color="amber">
                                <Tabs.List>
                                    {['혈액', '요', '체액'].map((specimen) => (
                                        <Tabs.Tab key={specimen} value={specimen}>
                                            {specimen}
                                        </Tabs.Tab>
                                    ))}
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 테이블 목록 */}
                        <div className={styles.tableSection}>
                            <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="amber">
                                <Tabs.Panel value="혈액">
                                    <SpecimenResultTable
                                        filteredResults={filteredResults}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="요">
                                    <SpecimenResultTable
                                        filteredResults={filteredResults}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="체액">
                                    <SpecimenResultTable
                                        filteredResults={filteredResults}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                            </Tabs>
                        </div>
                    </div>
                </div>

                <div className={styles.rightPanel}>
                    {selectedItem ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>검체 결과</h3>
                            </div>

                            {/* 환자 및 검체 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedItem.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedItem.birthDate, selectedItem.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="검체구분" value={selectedItem.type} />
                                        <InfoField label="검사일시" value={`${selectedItem.orderDate} ${selectedItem.orderTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                            {/* 결과 테이블 */}
                            <div className={styles.resultSection}>
                                <Table
                                    columns={detailColumns}
                                    data={selectedItem.results || []}
                                    size="md"
                                    color="amber"
                                    emptyMessage="등록된 검사 결과 상세 정보가 없습니다."
                                />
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
                                좌측 목록에서 검체를 선택하여 결과를 상세 조회할 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
