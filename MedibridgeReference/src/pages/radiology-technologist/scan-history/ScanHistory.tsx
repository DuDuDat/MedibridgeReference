import { useState } from 'react';
import styles from './ScanHistory.module.css';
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
import { Modal } from '../../../components/Modal';
import type { DetailOrderDetail } from '../scan-order/ScanOrder';

interface ScanHistoryItem {
    id: string;
    patientId: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: 'X-ray' | 'CT' | 'MRI' | '초음파';
    orderName: string;
    scanDate: string; // YYYY.MM.DD
    scanTime: string; // HH:MM
    finding: string; // 판독 소견
    detailOrders?: DetailOrderDetail[];
}

const INITIAL_HISTORY: ScanHistoryItem[] = [
    { 
        id: 'H001', 
        patientId: 'P1001', 
        patientName: '김의료', 
        birthDate: '811015', 
        gender: '남',
        type: 'X-ray', 
        orderName: 'Chest PA (흉부 X-ray)', 
        scanDate: '2026.06.17', 
        scanTime: '10:15', 
        finding: '[AI 분석 결과: Chest PA]\n- 양측 폐야에 특이적인 활동성 병변이나 병적 침윤 소견 관찰되지 않음.',
        detailOrders: [
            { 
                code: 'R001', 
                name: '흉부 단순 촬영 (Chest PA)', 
                equipment: 'X-ray', 
                bodyPart: '흉부',
                finding: '[AI 분석 결과: Chest PA]\n- 양측 폐야에 특이적인 활동성 병변이나 병적 침윤 소견 관찰되지 않음.',
                imageUrl: '/images/xray_chest.png'
            }
        ]
    },
    { 
        id: 'H002', 
        patientId: 'P1002', 
        patientName: '이환자', 
        birthDate: '940312', 
        gender: '여',
        type: 'CT', 
        orderName: 'Brain CT (뇌 CT)', 
        scanDate: '2026.06.17', 
        scanTime: '11:30', 
        finding: '[AI 분석 결과: Brain CT]\n- 뇌실질 내 고밀도의 급성 출혈 또는 저밀도의 허혈성 병변 관찰되지 않음.',
        detailOrders: [
            { 
                code: 'R003', 
                name: '뇌 컴퓨터단층촬영 (Brain CT)', 
                equipment: 'CT', 
                bodyPart: '머리',
                finding: '[AI 분석 결과: Brain CT]\n- 뇌실질 내 고밀도의 급성 출혈 또는 저밀도의 허혈성 병변 관찰되지 않음.',
                imageUrl: '/images/ct_brain.png'
            }
        ]
    },
    { 
        id: 'H003', 
        patientId: 'P1003', 
        patientName: '박진료', 
        birthDate: '660520', 
        gender: '남',
        type: 'MRI', 
        orderName: 'Spine MRI (척추 MRI)', 
        scanDate: '2026.06.17', 
        scanTime: '13:00', 
        finding: '요추 4-5번 팽윤성 추간판 탈출증 소견 및 퇴행성 디스크 변화 관찰됨.',
        detailOrders: [
            { 
                code: 'R006', 
                name: '요추 자기공명영상 (L-Spine MRI)', 
                equipment: 'MRI', 
                bodyPart: '척추',
                finding: '요추 4-5번 팽윤성 추간판 탈출증 소견 및 퇴행성 디스크 변화 관찰됨.',
                imageUrl: '/images/ct_brain.png'
            }
        ]
    },
    { 
        id: 'H004', 
        patientId: 'P1004', 
        patientName: '최진찰', 
        birthDate: '980724', 
        gender: '여',
        type: 'X-ray', 
        orderName: 'Hand X-ray (손목 X-ray)', 
        scanDate: '2026.06.16', 
        scanTime: '14:20', 
        finding: '특이 골절 소견 관찰되지 않음. 주변 연부조직 부종 경미함.',
        detailOrders: [
            { 
                code: 'R002', 
                name: '손목 단순 촬영 (Hand PA/Lat)', 
                equipment: 'X-ray', 
                bodyPart: '손목',
                finding: '특이 골절 소견 관찰되지 않음. 주변 연부조직 부종 경미함.',
                imageUrl: '/images/xray_chest.png'
            }
        ]
    },
    { 
        id: 'H005', 
        patientId: 'P1005', 
        patientName: '정검사', 
        birthDate: '761102', 
        gender: '남',
        type: 'CT', 
        orderName: 'Abdomen CT (복부 CT)', 
        scanDate: '2026.06.16', 
        scanTime: '15:45', 
        finding: '[AI 분석 결과: Abdomen CT]\n- 담낭, 담도, 췌장 및 비장에서 국소성 종괴나 결석 등의 특이 병변 없음.',
        detailOrders: [
            { 
                code: 'R004', 
                name: '복부 컴퓨터단층촬영 (Abdomen CT)', 
                equipment: 'CT', 
                bodyPart: '복부',
                finding: '[AI 분석 결과: Abdomen CT]\n- 담낭, 담도, 췌장 및 비장에서 국소성 종괴나 결석 등의 특이 병변 없음.',
                imageUrl: '/images/ct_brain.png'
            }
        ]
    },
    { 
        id: 'H006', 
        patientId: 'P1006', 
        patientName: '홍길동', 
        birthDate: '891212', 
        gender: '남',
        type: '초음파', 
        orderName: 'Abdomen US (복부 초음파)', 
        scanDate: '2026.06.15', 
        scanTime: '09:20', 
        finding: '경도 지방간 의심.',
        detailOrders: [
            { 
                code: 'R007', 
                name: '상복부 초음파 (Upper Abdomen US)', 
                equipment: '초음파', 
                bodyPart: '복부',
                finding: '경도 지방간 의심.',
                imageUrl: '/images/ct_brain.png'
            }
        ]
    }
];

const MODALITIES = ['전체', 'X-ray', 'CT', 'MRI', '초음파'] as const;
type ModalityType = typeof MODALITIES[number];

interface ScanHistoryTableProps {
    filteredHistory: ScanHistoryItem[];
    columns: Column<ScanHistoryItem>[];
    selectedItem: ScanHistoryItem | null;
    setSelectedItem: (item: ScanHistoryItem | null) => void;
    setSelectedDetailOrder: (item: DetailOrderDetail | null) => void;
}

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};

const ScanHistoryTable: React.FC<ScanHistoryTableProps> = ({
    filteredHistory,
    columns,
    selectedItem,
    setSelectedItem,
    setSelectedDetailOrder,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredHistory}
            size="md"
            color="indigo"
            onRowClick={(row) => {
                setSelectedItem(row as ScanHistoryItem);
                setSelectedDetailOrder(null);
            }}
            emptyMessage="조회 조건에 부합하는 촬영 이력이 없습니다."
            rowClassName={(row) => row.id === selectedItem?.id ? styles.activeRow : ''}
        />
    );
};

export const ScanHistory = () => {
    const [history] = useState<ScanHistoryItem[]>(INITIAL_HISTORY);
    
    // 필터링 상태
    const [selectedTab, setSelectedTab] = useState<ModalityType>('전체');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [timeRange, setTimeRange] = useState('전체');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItem, setSelectedItem] = useState<ScanHistoryItem | null>(null);
    const [selectedDetailOrder, setSelectedDetailOrder] = useState<DetailOrderDetail | null>(null);

    // 필터 초기화
    const handleResetFilters = () => {
        setSelectedTab('전체');
        setStartDate('');
        setEndDate('');
        setTimeRange('전체');
        setSearchQuery('');
        setSelectedItem(null);
        setSelectedDetailOrder(null);
    };

    // 실시간 필터링 적용된 목록
    const filteredHistory = history.filter(item => {
        // 1. 장비 구분 (탭) 필터
        if (selectedTab !== '전체' && item.type !== selectedTab) {
            return false;
        }

        // 2. 기간 필터링
        if (startDate && item.scanDate < startDate) return false;
        if (endDate && item.scanDate > endDate) return false;

        // 3. 시간대 필터링 (오전: 09:00 ~ 13:00 / 오후: 13:00 ~ 18:00)
        if (timeRange !== '전체') {
            if (timeRange === '오전') {
                if (item.scanTime > '13:00') return false;
            } else if (timeRange === '오후') {
                if (item.scanTime < '13:00') return false;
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
            header: '촬영 일시', 
            key: 'scanDate', 
            width: '18%', 
            render: (row: ScanHistoryItem) => <span className={styles.dateText}>{row.scanDate} {row.scanTime}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '9%', 
            render: (row: ScanHistoryItem) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { 
            header: '나이/성별', 
            key: 'ageGender', 
            width: '13%',
            align: 'center' as const,
            render: (row: ScanHistoryItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        { 
            header: '장비구분', 
            key: 'type', 
            width: '10%',
            render: (row: ScanHistoryItem) => <span>{row.type}</span>
        },
        { 
            header: '처방 오더명', 
            key: 'orderName', 
            width: '50%',
            render: (row: ScanHistoryItem) => <span className={styles.orderName}>{row.orderName}</span>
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
                {/* 좌측 촬영 이력 목록 패널 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 필터 영역 (라벨 제거, 시간대 필터 추가) */}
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
                                        color="indigo"
                                    />
                                </div>
                                <div className={styles.filterItem}>
                                    <Select
                                        value={timeRange}
                                        onChange={(e) => setTimeRange(e.target.value)}
                                        size="sm"
                                        color="indigo"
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
                                        placeholder="환자명 또는 생년월일 검색 (공백 구분)..."
                                        size="sm"
                                        color="indigo"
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

                        {/* 장비구분 탭 모듈 (공통 Tabs 컴포넌트 재활용 - color="violet" 테마 적용) */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as ModalityType);
                                setSelectedItem(null); // 탭 변경 시 선택 항목 상세 리셋
                                setSelectedDetailOrder(null);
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
                            <ScanHistoryTable
                                filteredHistory={filteredHistory}
                                columns={columns}
                                selectedItem={selectedItem}
                                setSelectedItem={setSelectedItem}
                                setSelectedDetailOrder={setSelectedDetailOrder}
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 상세 패널 */}
                <div className={styles.rightPanel}>
                    {selectedItem ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>촬영 이력 상세</h3>
                            </div>

                            {/* 환자 및 촬영 정보 */}
                            <div className={styles.patientInfoSection}>
                                <FormGroup size="md">
                                    <FormRow columns={2}>
                                        <InfoField label="환자명" value={selectedItem.patientName} />
                                        <InfoField label="나이/성별" value={getAgeAndGender(selectedItem.birthDate, selectedItem.gender)} />
                                    </FormRow>
                                    <FormRow columns={2}>
                                        <InfoField label="장비구분" value={selectedItem.type} />
                                        <InfoField label="촬영 일시" value={`${selectedItem.scanDate} ${selectedItem.scanTime}`} />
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
                                        onRowClick={(row) => setSelectedDetailOrder(row)}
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
                                좌측 목록에서 촬영 이력을 선택하여 상세 내역 및 판독 소견을 확인할 수 있습니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* 촬영 이미지 및 판독 소견 모달 뷰어 */}
            {selectedDetailOrder && (
                <Modal onClick={() => setSelectedDetailOrder(null)} width="760px">
                    <Modal.Header>
                        <Modal.Title>{selectedDetailOrder.name}</Modal.Title>
                        <Modal.CloseBtn onClick={() => setSelectedDetailOrder(null)} />
                    </Modal.Header>
                    <Modal.Content>
                        <div className={styles.modalBody}>
                            {/* 좌측: 이미지 */}
                            <div className={styles.modalImageWrapper}>
                                {selectedDetailOrder.imageUrl ? (
                                    <div className={styles.modalImageContainer}>
                                        <img 
                                            src={selectedDetailOrder.imageUrl} 
                                            alt={selectedDetailOrder.name} 
                                            className={styles.modalImage} 
                                        />
                                    </div>
                                ) : (
                                    <div className={styles.noImagePlaceholder}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.placeholderIcon}>
                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                            <circle cx="9" cy="9" r="2" />
                                            <path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                                        </svg>
                                        <p>촬영 이미지가 없습니다.</p>
                                    </div>
                                )}
                            </div>

                            {/* 우측: 촬영 정보 및 판독 소견 */}
                            {selectedItem && (
                                <div className={styles.modalRightSection}>
                                    {/* 2열 배열 형식의 환자/촬영 정보 그리드 (카드 형태 및 헤더 제거) */}
                                    <div className={styles.modalInfoGrid2Col}>
                                        <div className={styles.modalInfoItem}>
                                            <span className={styles.modalInfoLabel}>환자명</span>
                                            <span className={styles.modalInfoValue}>{selectedItem.patientName}</span>
                                        </div>
                                        <div className={styles.modalInfoItem}>
                                            <span className={styles.modalInfoLabel}>나이/성별</span>
                                            <span className={styles.modalInfoValue}>{getAgeAndGender(selectedItem.birthDate, selectedItem.gender)}</span>
                                        </div>

                                        <div className={styles.modalInfoItem}>
                                            <span className={styles.modalInfoLabel}>장비구분</span>
                                            <span className={styles.modalInfoValue}>{selectedItem.type}</span>
                                        </div>
                                        <div className={styles.modalInfoItem}>
                                            <span className={styles.modalInfoLabel}>촬영일시</span>
                                            <span className={styles.modalInfoValue}>{`${selectedItem.scanDate} ${selectedItem.scanTime}`}</span>
                                        </div>
                                    </div>

                                    {/* 판독소견이 촬영 정보 아래에 공존 */}
                                    <div className={styles.modalFindingContainer}>
                                        <h4 className={styles.modalFindingTitle}>판독 소견</h4>
                                        <div className={styles.modalFindingBox}>
                                            <p className={styles.modalFindingContent}>
                                                {selectedDetailOrder.finding || '등록된 판독 소견이 없습니다.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};

