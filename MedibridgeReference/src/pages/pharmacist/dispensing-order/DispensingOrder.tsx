import { useState } from 'react';
import styles from './DispensingOrder.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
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

interface DispensingOrderData {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    department: string;
    orderName: string;
    orderDate: string;
    orderTime: string;
    route: '경구' | '외용' | '흡입';
    medications: MedicationItem[];
    clinic: string;
    doctor: string;
}

const INITIAL_DISPENSING_ORDERS: DispensingOrderData[] = [
    {
        id: 'P2026061701',
        patientName: '강태형',
        birthDate: '920311',
        gender: '남',
        department: '내과',
        orderName: '아모디핀정 5mg 외 2건',
        orderDate: '2026.06.17',
        orderTime: '10:24',
        route: '경구',
        medications: [
            { name: '아모디핀정 5mg (Amlodipine)', dosage: 1, frequency: 1, days: 30 },
            { name: '크레스토정 10mg (Rosuvastatin)', dosage: 1, frequency: 1, days: 30 },
            { name: '가스모틴정 5mg (Mosapride)', dosage: 1, frequency: 3, days: 30 }
        ],
        clinic: '내과 1',
        doctor: '김의사'
    },
    {
        id: 'P2026061702',
        patientName: '이유리',
        birthDate: '870924',
        gender: '여',
        department: '이비인후과',
        orderName: '타이레놀 ER서방정 외 2건',
        orderDate: '2026.06.17',
        orderTime: '10:35',
        route: '경구',
        medications: [
            { name: '타이레놀 ER서방정 650mg', dosage: 1, frequency: 3, days: 5 },
            { name: '씨투스정 50mg (Pranlukast)', dosage: 1, frequency: 2, days: 5 },
            { name: '뮤코펙트정 30mg (Ambroxol)', dosage: 1, frequency: 3, days: 5 }
        ],
        clinic: '이비인후과',
        doctor: '이의사'
    },
    {
        id: 'P2026061703',
        patientName: '최민준',
        birthDate: '951102',
        gender: '남',
        department: '정형외과',
        orderName: '낙센에프정 500mg 외 1건',
        orderDate: '2026.06.17',
        orderTime: '10:50',
        route: '경구',
        medications: [
            { name: '낙센에프정 500mg (Naproxen)', dosage: 1, frequency: 2, days: 7 },
            { name: '스티렌투엑스정 90mg (Artemisia)', dosage: 1, frequency: 2, days: 7 }
        ],
        clinic: '정형외과',
        doctor: '최의사'
    },
    {
        id: 'P2026061704',
        patientName: '한지혜',
        birthDate: '910515',
        gender: '여',
        department: '소아청소년과',
        orderName: '클래리시드건조시럽 외 1건',
        orderDate: '2026.06.17',
        orderTime: '11:05',
        route: '경구',
        medications: [
            { name: '클래리시드건조시럽 125mg/5mL', dosage: 4, frequency: 2, days: 3 },
            { name: '코오롱코미시럽 500mL', dosage: 5, frequency: 3, days: 3 }
        ],
        clinic: '소아청소년과',
        doctor: '한의사'
    },
    {
        id: 'P2026061705',
        patientName: '김수현',
        birthDate: '880216',
        gender: '남',
        department: '피부과',
        orderName: '더모베이트연고 10g 외 1건',
        orderDate: '2026.06.17',
        orderTime: '11:15',
        route: '외용',
        medications: [
            { name: '더모베이트연고 10g', dosage: 1, frequency: 2, days: 14 },
            { name: '에이클란정 375mg', dosage: 1, frequency: 3, days: 7 }
        ],
        clinic: '피부과',
        doctor: '김의사'
    },
    {
        id: 'P2026061706',
        patientName: '송강',
        birthDate: '940423',
        gender: '남',
        department: '안과',
        orderName: '하일렌점안액 0.1% 외 1건',
        orderDate: '2026.06.17',
        orderTime: '11:30',
        route: '외용',
        medications: [
            { name: '하일렌점안액 0.1% (Hyaluronate)', dosage: 1, frequency: 6, days: 30 },
            { name: '후로목스정 100mg (Cefcapene)', dosage: 1, frequency: 3, days: 5 }
        ],
        clinic: '안과',
        doctor: '송의사'
    },
    {
        id: 'P2026061707',
        patientName: '박보검',
        birthDate: '930616',
        gender: '남',
        department: '호흡기내과',
        orderName: '벤토린에보할러 외 1건',
        orderDate: '2026.06.17',
        orderTime: '11:45',
        route: '흡입',
        medications: [
            { name: '벤토린에보할러 200회 (Salbutamol)', dosage: 1, frequency: 2, days: 30 },
            { name: '세레타이드250 디스커스 (Fluticasone/Salmeterol)', dosage: 1, frequency: 2, days: 30 }
        ],
        clinic: '내과 2',
        doctor: '박의사'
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

export const DispensingOrder = () => {
    const [orders, setOrders] = useState<DispensingOrderData[]>(INITIAL_DISPENSING_ORDERS);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<DispensingOrderData | null>(null);
    const [selectedTab, setSelectedTab] = useState<'경구' | '외용' | '흡입'>('경구');

    // 조제 완료 핸들러
    const handleComplete = (id: string) => {
        if (window.confirm('조제를 완료하시겠습니까? 완료 시 대기 목록에서 제외됩니다.')) {
            setOrders(prev => prev.filter(o => o.id !== id));
            setSelectedOrder(null);
            alert('조제가 정상적으로 완료되었습니다.');
        }
    };

    // 검색 및 탭 필터링
    const filteredOrders = orders.filter(order => {
        if (order.route !== selectedTab) return false;
        return searchQuery.trim() === '' ||
            order.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.birthDate.includes(searchQuery);
    });

    const listColumns = [
        {
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: DispensingOrderData, idx: number) => <span>{idx + 1}</span>
        },
        {
            header: '오더 일시',
            key: 'orderDate',
            width: '12%',
            render: (row: DispensingOrderData) => <span className={styles.dateText}>{row.orderDate} {row.orderTime}</span>
        },
        {
            header: '환자명',
            key: 'patientName',
            width: '8%',
            render: (row: DispensingOrderData) => <span className={styles.patientName}>{row.patientName}</span>
        },
        {
            header: '생년월일',
            key: 'birthDate',
            width: '8%',
            render: (row: DispensingOrderData) => <span className={styles.personalNumber}>{row.birthDate}</span>
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '10%',
            align: 'center' as const,
            render: (row: DispensingOrderData) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        {
            header: '진료실',
            key: 'clinic',
            width: '12%',
            render: (row: DispensingOrderData) => <span>{row.clinic}</span>
        },
        {
            header: '처방의',
            key: 'doctor',
            width: '12%',
            render: (row: DispensingOrderData) => <span>{row.doctor}</span>
        },
        {
            header: '처방 오더명',
            key: 'orderName',
            width: '33%',
            render: (row: DispensingOrderData) => <span className={styles.orderName}>{row.orderName}</span>
        }
    ];

    const medicationColumns = [
        {
            header: '처방 의약품명',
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
                {/* 좌측 패널 - 조제 오더 대기 목록 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 필터 영역 */}
                        <div className={styles.filterSection}>
                            <div className={styles.searchBarRow}>
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="환자명 또는 생년월일 검색..."
                                    size="sm"
                                    color="green"
                                    leftIcon={
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                            <circle cx="11" cy="11" r="8"/>
                                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                        </svg>
                                    }
                                />
                            </div>
                        </div>

                        {/* 투여 경로 탭 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as '경구' | '외용' | '흡입');
                                setSelectedOrder(null); // 탭 변경 시 상세 리셋
                            }} color="green">
                                <Tabs.List>
                                    <Tabs.Tab value="경구">경구</Tabs.Tab>
                                    <Tabs.Tab value="외용">외용</Tabs.Tab>
                                    <Tabs.Tab value="흡입">흡입</Tabs.Tab>
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 조제 오더 목록 테이블 */}
                        <div className={styles.tableSection}>
                            <Table
                                columns={listColumns}
                                data={filteredOrders}
                                size="md"
                                color="green"
                                onRowClick={(row) => setSelectedOrder(row)}
                                rowClassName={(row) => row.id === selectedOrder?.id ? styles.activeRow : ''}
                                emptyMessage="대기 중인 조제 오더가 없습니다."
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 패널 - 선택된 오더 상세 처방 정보 */}
                <div className={styles.rightPanel}>
                    {selectedOrder ? (
                        <div className={styles.detailCard}>
                            <div className={styles.detailHeader}>
                                <h3 className={styles.detailTitle}>처방 상세 정보</h3>
                            </div>

                            {/* 환자 기본 정보 그리드 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedOrder.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedOrder.birthDate, selectedOrder.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="투여 경로" value={selectedOrder.route} />
                                        <InfoField label="오더 일시" value={`${selectedOrder.orderDate} ${selectedOrder.orderTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                            {/* 처방 약품 목록 테이블 */}
                            <div className={styles.medicationListSection}>
                                <Table
                                    columns={medicationColumns}
                                    data={selectedOrder.medications}
                                    size="sm"
                                    color="green"
                                    emptyMessage="처방된 의약품이 없습니다."
                                />
                            </div>

                            {/* 조제 완료 액션 버튼 */}
                            <div className={styles.actionRow}>
                                <Button
                                    type="button"
                                    color="green"
                                    size="md"
                                    fullWidth
                                    onClick={() => handleComplete(selectedOrder.id)}
                                >
                                    조제 완료
                                </Button>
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
                                좌측 조제 대기 목록에서 환자를 선택하시면 상세 처방 정보가 출력됩니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
