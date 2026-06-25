import { useState } from 'react';
import styles from './InjectionOrder.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import { InfoField } from '../../../components/InfoField';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';

interface InjectionPrescription {
    name: string;      // 약품명
    value: string;     // 처방 용량
    reference: string; // 처방 횟수
    unit: string;      // 단위
}

interface InjectionOrderItem {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: '정맥주사' | '근육주사' | '피하주사';
    orderName: string;
    orderDate: string; // YYYY.MM.DD
    orderTime: string; // HH:MM
    status: '접수대기' | '주사완료';
    prescriptions: InjectionPrescription[];
    clinic: string;
    doctor: string;
}

const INITIAL_ORDERS: InjectionOrderItem[] = [
    { 
        id: 'O501', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: '정맥주사', 
        orderName: '5% 포도당 수액 외 1개', 
        orderDate: '2026.06.17', 
        orderTime: '09:30', 
        status: '접수대기',
        prescriptions: [
            { name: '5% 포도당 수액', value: '500', reference: '1회', unit: 'ml' },
            { name: '트리헥신 주 (영양제)', value: '2', reference: '1회', unit: 'amp' }
        ],
        clinic: '가정의학과',
        doctor: '송의사'
    },
    { 
        id: 'O502', 
        patientName: '공유', 
        birthDate: '790710', 
        gender: '남',
        type: '정맥주사', 
        orderName: '생리식염수 + 페니실린G', 
        orderDate: '2026.06.17', 
        orderTime: '10:00', 
        status: '접수대기',
        prescriptions: [
            { name: '생리식염수', value: '100', reference: '1회', unit: 'ml' },
            { name: '페니실린G 수성주사', value: '500만', reference: '1회', unit: 'unit' }
        ],
        clinic: '피부과',
        doctor: '공의사'
    },
    { 
        id: 'O503', 
        patientName: '조인성', 
        birthDate: '810728', 
        gender: '남',
        type: '근육주사', 
        orderName: '디클로페낙 주사', 
        orderDate: '2026.06.17', 
        orderTime: '10:15', 
        status: '접수대기',
        prescriptions: [
            { name: '디클로페낙 beta (소염진통제)', value: '75', reference: '1회', unit: 'mg' }
        ],
        clinic: '정형외과',
        doctor: '조의사'
    },
    { 
        id: 'O504', 
        patientName: '강동원', 
        birthDate: '810118', 
        gender: '남',
        type: '피하주사', 
        orderName: '인슐린 피하주사', 
        orderDate: '2026.06.17', 
        orderTime: '10:30', 
        status: '접수대기',
        prescriptions: [
            { name: '인슐린 (휴물린N)', value: '10', reference: '매 식전', unit: 'IU' }
        ],
        clinic: '내과 2',
        doctor: '강의사'
    },
    { 
        id: 'O505', 
        patientName: '이정재', 
        birthDate: '721215', 
        gender: '남',
        type: '정맥주사', 
        orderName: '비타민 수액', 
        orderDate: '2026.06.16', 
        orderTime: '10:30', 
        status: '주사완료',
        prescriptions: [
            { name: '하트만 수액', value: '500', reference: '1회', unit: 'ml' },
            { name: '아스코르빈산 (비타민C)', value: '10', reference: '1회', unit: 'g' }
        ],
        clinic: '내과 1',
        doctor: '이의사'
    },
    { 
        id: 'O506', 
        patientName: '정우성', 
        birthDate: '730422', 
        gender: '남',
        type: '근육주사', 
        orderName: 'B형 간염 백신', 
        orderDate: '2026.06.16', 
        orderTime: '10:45', 
        status: '접수대기',
        prescriptions: [
            { name: 'B형 간염 백신 2차', value: '1.0', reference: '1회', unit: 'ml' }
        ],
        clinic: '소아청소년과',
        doctor: '정의사'
    },
    { 
        id: 'O507', 
        patientName: '손예진', 
        birthDate: '820111', 
        gender: '여',
        type: '피하주사', 
        orderName: '항응고제 주사', 
        orderDate: '2026.06.15', 
        orderTime: '11:00', 
        status: '주사완료',
        prescriptions: [
            { name: '프라그민 주 (항응고제)', value: '5000', reference: '1회', unit: 'IU' }
        ],
        clinic: '흉부외과',
        doctor: '손의사'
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

const INJECTIONS = ['정맥주사', '근육주사', '피하주사'] as const;
type InjectionType = typeof INJECTIONS[number];

export const InjectionOrder = () => {
    const [orders, setOrders] = useState<InjectionOrderItem[]>(INITIAL_ORDERS);
    const [selectedTab, setSelectedTab] = useState<InjectionType>('정맥주사');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedItem, setSelectedItem] = useState<InjectionOrderItem | null>(null);

    // 실시간 주사 오더 목록 필터링
    const filteredOrders = orders.filter(item => {
        // 1. 주사완료된 건은 오더 대기 목록에서 제외
        if (item.status === '주사완료') return false;

        // 2. 탭 필터링 (주사 구분)
        if (item.type !== selectedTab) return false;

        // 4. 검색어 필터링 (환자명, 생년월일)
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


    // 주사 처치 완료 핸들러
    const handleCompleteInjection = (orderId: string) => {
        alert('주사 처치 완료 및 상태가 저장되었습니다.');
        setOrders(prev => prev.map(order => {
            if (order.id === orderId) {
                return { ...order, status: '주사완료' as const };
            }
            return order;
        }));
        setSelectedItem(null); // 완료 처리 시 우측 상세 카드 리셋
    };

    // 좌측 테이블 컬럼 정의
    const columns = [
        {
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: InjectionOrderItem, idx: number) => <span>{idx + 1}</span>
        },
        {
            header: '오더 일시',
            key: 'orderDate',
            width: '12%',
            render: (row: InjectionOrderItem) => <span className={styles.dateText}>{row.orderDate} {row.orderTime}</span>
        },
        {
            header: '환자명',
            key: 'patientName',
            width: '10%',
            render: (row: InjectionOrderItem) => <span className={styles.patientName}>{row.patientName}</span>
        },
        {
            header: '생년월일',
            key: 'birthDate',
            width: '11%',
            align: 'center' as const,
            render: (row: InjectionOrderItem) => <span className={styles.personalNumber}>{row.birthDate}</span>
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '11%',
            align: 'center' as const,
            render: (row: InjectionOrderItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        {
            header: '발행 진료실',
            key: 'clinic',
            width: '15%',
            render: (row: InjectionOrderItem) => <span>{row.clinic}</span>
        },
        {
            header: '처방의',
            key: 'doctor',
            width: '15%',
            render: (row: InjectionOrderItem) => <span>{row.doctor}</span>
        },
        {
            header: '처방 오더명',
            key: 'orderName',
            width: '21%',
            render: (row: InjectionOrderItem) => (
                <span className={styles.ellipsisText} title={row.orderName}>
                    {row.orderName}
                </span>
            )
        }
    ];

    // 우측 세부 처방 약품 테이블 컬럼 정의
    const detailColumns = [
        {
            header: '약품명',
            key: 'name',
            width: '45%',
            render: (row: InjectionPrescription) => <span className={styles.testName}>{row.name}</span>
        },
        {
            header: '처방 용량',
            key: 'value',
            width: '20%',
            align: 'right' as const,
            render: (row: InjectionPrescription) => <span className={styles.testValue}>{row.value}</span>
        },
        {
            header: '단위',
            key: 'unit',
            width: '15%',
            align: 'center' as const,
            render: (row: InjectionPrescription) => <span className={styles.testUnit}>{row.unit}</span>
        },
        {
            header: '처방 횟수',
            key: 'reference',
            width: '20%',
            align: 'center' as const,
            render: (row: InjectionPrescription) => <span className={styles.testRef}>{row.reference}</span>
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
                                <div className={styles.filterItemSearch}>
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="환자명 또는 생년월일 검색..."
                                        size="sm"
                                        color="red"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 탭 헤더 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as InjectionType);
                                setSelectedItem(null); // 탭 변경 시 상세 리셋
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

                        {/* 테이블 목록 */}
                        <div className={styles.tableSection}>
                            <Table
                                columns={columns}
                                data={filteredOrders}
                                size="md"
                                color="red"
                                onRowClick={(row) => setSelectedItem(row)}
                                emptyMessage="조회 조건에 부합하는 주사 오더가 없습니다."
                                rowClassName={(row) => row.id === selectedItem?.id ? styles.activeRow : ''}
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 상세 패널 */}
                <div className={styles.rightPanel}>
                    {selectedItem ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>주사 오더 상세 정보</h3>
                            </div>

                            {/* 환자 및 오더 상세 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedItem.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedItem.birthDate, selectedItem.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="주사구분" value={selectedItem.type} />
                                        <InfoField label="오더 일시" value={`${selectedItem.orderDate} ${selectedItem.orderTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                            {/* 세부 처방 약품 목록 */}
                            <div className={styles.resultSection}>
                                <Table
                                    columns={detailColumns}
                                    data={selectedItem.prescriptions || []}
                                    size="md"
                                    color="red"
                                    emptyMessage="등록된 처방 약품 정보가 없습니다."
                                />
                            </div>

                            <hr className={styles.divider} />

                            {/* 액션 버튼 */}
                            <div className={styles.actionRow}>
                                <Button
                                    color="red"
                                    size="md"
                                    fullWidth
                                    onClick={() => handleCompleteInjection(selectedItem.id)}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '15px', height: '15px', marginRight: '6px', display: 'inline-block', verticalAlign: 'middle' }}>
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                    주사 처치 완료
                                </Button>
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
                                좌측 목록에서 주사 오더를 선택하여 결과를 상세 조회하고 처치를 관리할 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
