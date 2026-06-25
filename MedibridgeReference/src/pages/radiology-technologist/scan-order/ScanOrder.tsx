import { useState } from 'react';
import styles from './ScanOrder.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { InfoField } from '../../../components/InfoField';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';

export interface DetailOrderDetail {
    code: string;
    name: string;
    equipment: string;
    bodyPart: string;
    finding?: string;
    imageUrl?: string;
}

export interface ScanOrderItem {
    id: string;
    patientId: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: 'X-ray' | 'CT' | 'MRI' | '초음파';
    orderName: string;
    orderDate: string; // YYYY.MM.DD
    orderTime: string; // HH:MM
    status: '촬영전' | '촬영중' | '촬영완료';
    finding?: string; // 촬영 판독 소견
    detailOrders?: DetailOrderDetail[]; // 세부 처방 오더 목록
    clinic: string;
    doctor: string;
}

const INITIAL_ORDERS: ScanOrderItem[] = [
    { 
        id: 'O001', 
        patientId: 'P1001', 
        patientName: '김의료', 
        birthDate: '811015', 
        gender: '남',
        type: 'X-ray', 
        orderName: 'Chest PA (흉부 X-ray)', 
        orderDate: '2026.06.17', 
        orderTime: '10:00', 
        status: '촬영완료', 
        finding: '[AI 분석 결과: Chest PA]\n- 양측 폐야에 특이적인 활동성 병변이나 병적 침윤 소견 관찰되지 않음.\n- 심장 크기 및 종격동 음영 정상 범주로 판단됨.',
        detailOrders: [
            { code: 'R001', name: '흉부 단순 촬영 (Chest PA)', equipment: 'X-ray', bodyPart: '흉부' }
        ],
        clinic: '내과 1',
        doctor: '김의사'
    },
    { 
        id: 'O002', 
        patientId: 'P1002', 
        patientName: '이환자', 
        birthDate: '940312', 
        gender: '여',
        type: 'CT', 
        orderName: 'Brain CT (뇌 CT)', 
        orderDate: '2026.06.17', 
        orderTime: '11:20', 
        status: '촬영중',
        detailOrders: [
            { code: 'R003', name: '뇌 컴퓨터단층촬영 (Brain CT)', equipment: 'CT', bodyPart: '머리' }
        ],
        clinic: '가정의학과',
        doctor: '이의사'
    },
    { 
        id: 'O003', 
        patientId: 'P1003', 
        patientName: '박진료', 
        birthDate: '660520', 
        gender: '남',
        type: 'MRI', 
        orderName: 'Spine MRI (척추 MRI)', 
        orderDate: '2026.06.17', 
        orderTime: '13:10', 
        status: '촬영전',
        detailOrders: [
            { code: 'R006', name: '요추 자기공명영상 (L-Spine MRI)', equipment: 'MRI', bodyPart: '척추' }
        ],
        clinic: '정형외과',
        doctor: '박의사'
    },
    { 
        id: 'O004', 
        patientId: 'P1004', 
        patientName: '최진찰', 
        birthDate: '980724', 
        gender: '여',
        type: 'X-ray', 
        orderName: 'Hand X-ray (손목 X-ray)', 
        orderDate: '2026.06.16', 
        orderTime: '14:05', 
        status: '촬영완료', 
        finding: '특이 골절 소견 관찰되지 않음. 주변 연부조직 부종 경미함.',
        detailOrders: [
            { code: 'R002', name: '손목 단순 촬영 (Hand PA/Lat)', equipment: 'X-ray', bodyPart: '손목' }
        ],
        clinic: '정형외과',
        doctor: '최의사'
    },
    { 
        id: 'O005', 
        patientId: 'P1005', 
        patientName: '정검사', 
        birthDate: '761102', 
        gender: '남',
        type: '초음파', 
        orderName: 'Abdomen US (복부 초음파)', 
        orderDate: '2026.06.16', 
        orderTime: '15:30', 
        status: '촬영전',
        detailOrders: [
            { code: 'R007', name: '상복부 초음파 (Upper Abdomen US)', equipment: '초음파', bodyPart: '복부' }
        ],
        clinic: '내과 2',
        doctor: '정의사'
    },
    { 
        id: 'O006', 
        patientId: 'P1006', 
        patientName: '홍길동', 
        birthDate: '891212', 
        gender: '남',
        type: 'CT', 
        orderName: 'Abdomen CT (복부 CT)', 
        orderDate: '2026.06.15', 
        orderTime: '09:15', 
        status: '촬영완료', 
        finding: '[AI 분석 결과: Abdomen CT]\n- 간실질 내 국소성 저밀도 병변 관찰되지 않으며 간문맥 개존성 유지됨.\n- 담낭 벽 비후나 담도 확장 소견 없음.\n- 췌장 및 비장 특이 소견 관찰되지 않음.',
        detailOrders: [
            { code: 'R004', name: '복부 컴퓨터단층촬영 (Abdomen CT)', equipment: 'CT', bodyPart: '복부' }
        ],
        clinic: '외과',
        doctor: '홍의사'
    },
    { 
        id: 'O007', 
        patientId: 'P5001', 
        patientName: '송혜교', 
        birthDate: '811122', 
        gender: '여',
        type: 'X-ray', 
        orderName: 'Chest PA 외 4개', 
        orderDate: '2026.06.17', 
        orderTime: '09:30', 
        status: '촬영전',
        detailOrders: [
            { code: 'R001', name: '흉부 단순 촬영 (Chest PA)', equipment: 'X-ray', bodyPart: '흉부' },
            { code: 'R002', name: '요추 단순 촬영 (L-Spine AP/Lat)', equipment: 'X-ray', bodyPart: '척추' },
            { code: 'R007', name: '상복부 초음파 (Upper Abdomen US)', equipment: '초음파', bodyPart: '복부' },
            { code: 'R008', name: '갑상선 초음파 (Thyroid US)', equipment: '초음파', bodyPart: '목' },
            { code: 'R003', name: '뇌 컴퓨터단층촬영 (Brain CT)', equipment: 'CT', bodyPart: '머리' }
        ],
        clinic: '가정의학과',
        doctor: '송의사'
    },
    { 
        id: 'O008', 
        patientId: 'P5002', 
        patientName: '공유', 
        birthDate: '790710', 
        gender: '남',
        type: 'X-ray', 
        orderName: 'Knee AP/Lat 외 1개', 
        orderDate: '2026.06.17', 
        orderTime: '10:00', 
        status: '촬영전',
        detailOrders: [
            { code: 'R002', name: '무릎 단순 촬영 (Knee AP/Lat)', equipment: 'X-ray', bodyPart: '무릎' },
            { code: 'R007', name: '상복부 초음파 (Upper Abdomen US)', equipment: '초음파', bodyPart: '복부' }
        ],
        clinic: '피부과',
        doctor: '공의사'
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

const MODALITIES = ['X-ray', 'CT', 'MRI', '초음파'] as const;
type ModalityType = typeof MODALITIES[number];

interface ScanOrderTableProps {
    filteredOrders: ScanOrderItem[];
    columns: Column<ScanOrderItem>[];
    selectedItem: ScanOrderItem | null;
    setSelectedItem: (item: ScanOrderItem | null) => void;
}

const ScanOrderTable: React.FC<ScanOrderTableProps> = ({
    filteredOrders,
    columns,
    selectedItem,
    setSelectedItem,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredOrders}
            size="md"
            color="indigo"
            onRowClick={(row) => setSelectedItem(row as ScanOrderItem)}
            emptyMessage="조회 조건에 부합하는 촬영 오더가 없습니다."
            rowClassName={(row) => row.id === selectedItem?.id ? styles.activeRow : ''}
        />
    );
};

export const ScanOrder = () => {
    const [orders] = useState<ScanOrderItem[]>(INITIAL_ORDERS);
    
    // 필터링 상태
    const [selectedTab, setSelectedTab] = useState<ModalityType>('X-ray');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItem, setSelectedItem] = useState<ScanOrderItem | null>(null);



    // 실시간 필터링 적용된 목록
    const filteredOrders = orders.filter(item => {
        // 0. 촬영완료 오더는 목록에서 제외
        if (item.status === '촬영완료') return false;

        // 1. 장비 구분 (탭) 필터
        if (item.type !== selectedTab) {
            return false;
        }

        // 2. 다중 검색어 (공백 구분 - 환자명, 생년월일)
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

    // 테이블 컬럼 정의 (오더 상태 제거 및 너비 재분배)
    const columns = [
        {
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: ScanOrderItem, idx: number) => <span>{idx + 1}</span>
        },
        { 
            header: '오더 일시', 
            key: 'orderDate', 
            width: '12%', 
            render: (row: ScanOrderItem) => <span className={styles.dateText}>{row.orderDate} {row.orderTime}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '8%', 
            render: (row: ScanOrderItem) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { 
            header: '생년월일', 
            key: 'birthDate', 
            width: '11%',
            align: 'center' as const,
            render: (row: ScanOrderItem) => <span className={styles.personalNumber}>{row.birthDate}</span>
        },
        { 
            header: '나이/성별', 
            key: 'ageGender', 
            width: '10%',
            align: 'center' as const,
            render: (row: ScanOrderItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        { 
            header: '진료실', 
            key: 'clinic', 
            width: '12%', 
            render: (row: ScanOrderItem) => <span>{row.clinic}</span> 
        },
        { 
            header: '처방의', 
            key: 'doctor', 
            width: '12%', 
            render: (row: ScanOrderItem) => <span>{row.doctor}</span> 
        },
        { 
            header: '처방 오더명', 
            key: 'orderName', 
            width: '30%',
            render: (row: ScanOrderItem) => <span className={styles.orderName}>{row.orderName}</span>
        }
    ];

    // 우측 상세 처방 오더 목록 테이블 컬럼
    const detailColumns = [
        {
            header: '처방 오더명',
            key: 'name',
            width: '60%',
            render: (row: DetailOrderDetail) => <span className={styles.detailOrderName}>{row.name}</span>
        },
        {
            header: '장비',
            key: 'equipment',
            width: '20%',
            align: 'center' as const,
            render: (row: DetailOrderDetail) => <span>{row.equipment}</span>
        },
        {
            header: '부위',
            key: 'bodyPart',
            width: '20%',
            align: 'center' as const,
            render: (row: DetailOrderDetail) => <span>{row.bodyPart}</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 촬영 오더 목록 패널 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 필터 영역 (상태 필터 제거) */}
                        <div className={styles.filterSection}>
                            <div className={styles.filterRow}>
                                <div className={styles.filterItem}>
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="환자명 또는 생년월일 검색..."
                                        size="sm"
                                        color="indigo"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 장비구분 탭 모듈 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as ModalityType);
                                setSelectedItem(null); // 탭 변경 시 선택 항목 상세 리셋
                            }} color="violet">
                                <Tabs.List>
                                    {MODALITIES.map((modality) => (
                                        <Tabs.Tab key={modality} value={modality}>
                                            {modality}
                                        </Tabs.Tab>
                                    ))}
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 테이블 영역 */}
                        <div className={styles.tableSection}>
                            <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="violet">
                                <Tabs.Panel value="X-ray">
                                    <ScanOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="CT">
                                    <ScanOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="MRI">
                                    <ScanOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="초음파">
                                    <ScanOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedItem={selectedItem}
                                        setSelectedItem={setSelectedItem}
                                    />
                                </Tabs.Panel>
                            </Tabs>
                        </div>
                    </div>
                </div>

                {/* 우측 상세 패널 */}
                <div className={styles.rightPanel}>
                    {selectedItem ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>촬영 오더</h3>
                            </div>

                            {/* 환자 및 처방 의뢰 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedItem.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedItem.birthDate, selectedItem.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="장비구분" value={selectedItem.type} />
                                        <InfoField label="오더 일시" value={`${selectedItem.orderDate} ${selectedItem.orderTime}`} />
                                    </FormRow>
                                </FormGroup>
                            </div>

                            <hr className={styles.divider} />

                             {/* 세부 처방 오더 목록 테이블 */}
                             <div className={styles.detailTableSection}>
                                 <div className={styles.detailTableWrapper}>
                                    <Table
                                        columns={detailColumns}
                                        data={selectedItem.detailOrders || []}
                                        size="sm"
                                        color="indigo"
                                        emptyMessage="상세 처방 내역이 없습니다."
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.emptyIconDetail}>
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                <circle cx="9" cy="9" r="2" />
                                <path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                            </svg>
                            <p className={styles.emptyDetailText}>
                                좌측 목록에서 촬영 오더를 선택하여 상세 내역 및 판독 소견을 확인할 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
