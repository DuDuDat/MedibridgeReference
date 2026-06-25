import { useState, useCallback } from 'react';
import styles from './SpecimenOrder.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Button } from '../../../components/Button';
import JsBarcode from 'jsbarcode';

interface SpecimenOrderItem {
    id: string;
    patientName: string;
    birthDate: string;
    gender: '남' | '여';
    type: '혈액' | '요' | '체액';
    orderName: string;
    orderDate: string; // YYYY.MM.DD
    orderTime: string; // HH:MM
    status: '접수대기' | '검사중' | '검사완료';
    clinic: string;
    doctor: string;
}

const INITIAL_ORDERS: SpecimenOrderItem[] = [
    { id: 'O101', patientName: '김의료', birthDate: '811015', gender: '남', type: '혈액', orderName: 'CBC (일반혈액검사)', orderDate: '2026.06.17', orderTime: '10:00', status: '검사완료', clinic: '내과 1', doctor: '김의사' },
    { id: 'O102', patientName: '이환자', birthDate: '940312', gender: '여', type: '요', orderName: 'UA (요합성검사)', orderDate: '2026.06.17', orderTime: '11:20', status: '검사중', clinic: '가정의학과', doctor: '이의사' },
    { id: 'O103', patientName: '박진료', birthDate: '660520', gender: '남', type: '체액', orderName: 'CSF Analysis (뇌척수액검사)', orderDate: '2026.06.17', orderTime: '13:10', status: '접수대기', clinic: '내과 2', doctor: '박의사' },
    { id: 'O104', patientName: '최진찰', birthDate: '980724', gender: '여', type: '혈액', orderName: 'LFT (간기능검사)', orderDate: '2026.06.16', orderTime: '14:05', status: '검사완료', clinic: '이비인후과', doctor: '최의사' },
    { id: 'O105', patientName: '정검사', birthDate: '761102', gender: '남', type: '혈액', orderName: 'CRP (C-반응성단백)', orderDate: '2026.06.16', orderTime: '15:30', status: '접수대기', clinic: '외과', doctor: '정의사' },
    { id: 'O106', patientName: '홍길동', birthDate: '891212', gender: '남', type: '요', orderName: 'Urine Culture (요 배양검사)', orderDate: '2026.06.15', orderTime: '09:15', status: '검사완료', clinic: '비뇨의학과', doctor: '홍의사' },
    { id: 'O107', patientName: '송혜교', birthDate: '811122', gender: '여', type: '혈액', orderName: 'CBC 외 4개', orderDate: '2026.06.17', orderTime: '09:30', status: '접수대기', clinic: '가정의학과', doctor: '송의사' },
    { id: 'O108', patientName: '송혜교', birthDate: '811122', gender: '여', type: '요', orderName: 'UA 외 1개', orderDate: '2026.06.17', orderTime: '09:35', status: '검사중', clinic: '가정의학과', doctor: '송의사' },
    { id: 'O109', patientName: '송혜교', birthDate: '811122', gender: '여', type: '체액', orderName: 'CSF Analysis 외 1개', orderDate: '2026.06.17', orderTime: '09:40', status: '접수대기', clinic: '가정의학과', doctor: '송의사' },
    { id: 'O110', patientName: '공유', birthDate: '790710', gender: '남', type: '혈액', orderName: 'CRP 외 1개', orderDate: '2026.06.17', orderTime: '10:00', status: '접수대기', clinic: '피부과', doctor: '공의사' },
    { id: 'O111', patientName: '공유', birthDate: '790710', gender: '남', type: '요', orderName: 'Urine Culture', orderDate: '2026.06.17', orderTime: '10:05', status: '검사중', clinic: '피부과', doctor: '공의사' }
];

const SPECIMENS = ['혈액', '요', '체액'] as const;
type SpecimenType = typeof SPECIMENS[number];

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};

interface SpecimenOrderTableProps {
    filteredOrders: SpecimenOrderItem[];
    columns: any[];
    selectedOrder: SpecimenOrderItem | null;
    setSelectedOrder: (order: SpecimenOrderItem | null) => void;
}

const SpecimenOrderTable: React.FC<SpecimenOrderTableProps> = ({
    filteredOrders,
    columns,
    selectedOrder,
    setSelectedOrder,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredOrders}
            size="md"
            color="amber"
            onRowClick={(row) => setSelectedOrder(row as SpecimenOrderItem)}
            rowClassName={(row) => row.id === selectedOrder?.id ? styles.activeRow : ''}
            emptyMessage="조회 조건에 부합하는 검체 오더가 없습니다."
        />
    );
};

export const SpecimenOrder = () => {
    const [orders, setOrders] = useState<SpecimenOrderItem[]>(INITIAL_ORDERS);
    
    // 필터링 상태
    const [selectedTab, setSelectedTab] = useState<SpecimenType>('혈액');
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedOrder, setSelectedOrder] = useState<SpecimenOrderItem | null>(null);

    const barcodeCallbackRef = useCallback((node: SVGSVGElement | null) => {
        if (node && selectedOrder) {
            try {
                JsBarcode(node, `SPEC-${selectedOrder.id}`, {
                    format: "CODE128",
                    width: 2,
                    height: 80,
                    displayValue: false,
                    margin: 0
                });
            } catch (error) {
                console.error("Failed to generate barcode via JsBarcode", error);
            }
        }
    }, [selectedOrder]);

    // 바코드 인쇄 및 상태 전환 핸들러
    const handlePrintBarcode = (orderId: string) => {
        alert(`검체 바코드 라벨이 출력되었습니다.\n[검체번호: SPEC-${orderId}]`);
        setOrders(prev => prev.map(order => {
            if (order.id === orderId && order.status === '접수대기') {
                const updated = { ...order, status: '검사중' as const };
                setSelectedOrder(updated);
                return updated;
            }
            return order;
        }));
    };

    // 실시간 필터링 적용된 목록
    const filteredOrders = orders.filter(item => {
        // 0. 검사완료 오더는 목록에서 제외
        if (item.status === '검사완료') return false;

        // 1. 검체 구분 (탭) 필터
        if (item.type !== selectedTab) {
            return false;
        }

        // 3. 다중 검색어 (공백 구분 - 환자명, 주민번호 앞 6자리 생년월일)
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
            header: '번호',
            key: 'index',
            width: '5%',
            align: 'left' as const,
            render: (_row: SpecimenOrderItem, idx: number) => <span>{idx + 1}</span>
        },
        { 
            header: '오더 일시', 
            key: 'orderDate', 
            width: '12%', 
            render: (row: SpecimenOrderItem) => <span className={styles.dateText}>{row.orderDate} {row.orderTime}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '8%', 
            render: (row: SpecimenOrderItem) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { 
            header: '생년월일', 
            key: 'birthDate', 
            width: '11%',
            align: 'center' as const,
            render: (row: SpecimenOrderItem) => <span className={styles.personalNumber}>{row.birthDate}</span>
        },
        { 
            header: '나이/성별', 
            key: 'ageGender', 
            width: '10%',
            align: 'center' as const,
            render: (row: SpecimenOrderItem) => <span className={styles.personalNumber}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        { 
            header: '진료실', 
            key: 'clinic', 
            width: '12%', 
            render: (row: SpecimenOrderItem) => <span>{row.clinic}</span> 
        },
        { 
            header: '처방의', 
            key: 'doctor', 
            width: '12%', 
            render: (row: SpecimenOrderItem) => <span>{row.doctor}</span> 
        },
        { 
            header: '처방 오더명', 
            key: 'orderName', 
            width: '30%',
            render: (row: SpecimenOrderItem) => <span className={styles.orderName}>{row.orderName}</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 패널 (검체 오더 목록) */}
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
                                    color="amber"
                                />
                            </div>
                        </div>

                        {/* 검체구분 탭 모듈 */}
                        <div className={styles.tabContainer}>
                            <Tabs activeTab={selectedTab} onChange={(val) => {
                                setSelectedTab(val as SpecimenType);
                                setSelectedOrder(null); // 탭 변경 시 선택된 오더 초기화
                            }} color="amber">
                                <Tabs.List>
                                    {SPECIMENS.map((specimen) => (
                                        <Tabs.Tab key={specimen} value={specimen}>
                                            {specimen}
                                        </Tabs.Tab>
                                    ))}
                                </Tabs.List>
                            </Tabs>
                        </div>

                        {/* 테이블 영역 */}
                        <div className={styles.tableSection}>
                            <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="amber">
                                <Tabs.Panel value="혈액">
                                    <SpecimenOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedOrder={selectedOrder}
                                        setSelectedOrder={setSelectedOrder}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="요">
                                    <SpecimenOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedOrder={selectedOrder}
                                        setSelectedOrder={setSelectedOrder}
                                    />
                                </Tabs.Panel>
                                <Tabs.Panel value="체액">
                                    <SpecimenOrderTable
                                        filteredOrders={filteredOrders}
                                        columns={columns}
                                        selectedOrder={selectedOrder}
                                        setSelectedOrder={setSelectedOrder}
                                    />
                                </Tabs.Panel>
                            </Tabs>
                        </div>
                    </div>
                </div>

                {/* 우측 패널 (바코드 출력 카드) */}
                <div className={styles.rightPanel}>
                    {selectedOrder ? (
                        <div className={styles.detailCard}>
                            <div className={styles.detailHeader}>
                                <h3 className={styles.detailTitle}>검체 바코드 출력</h3>
                            </div>

                            {/* 바코드 라벨 카드 */}
                            <div className={styles.barcodeCard}>
                                <div className={styles.barcodeInfo}>
                                    <div className={styles.barcodeRow}>
                                        <span className={styles.barcodeLabel}>환자명</span>
                                        <span className={styles.barcodeValue}>{selectedOrder.patientName}</span>
                                    </div>
                                    <div className={styles.barcodeRow}>
                                        <span className={styles.barcodeLabel}>생년월일</span>
                                        <span className={styles.barcodeValue}>{selectedOrder.birthDate}</span>
                                    </div>
                                    <div className={styles.barcodeRow}>
                                        <span className={styles.barcodeLabel}>검체구분</span>
                                        <span className={styles.barcodeValue}>{selectedOrder.type}</span>
                                    </div>
                                    <div className={styles.barcodeRow}>
                                        <span className={styles.barcodeLabel}>처방오더명</span>
                                        <span className={styles.barcodeValue}>{selectedOrder.orderName}</span>
                                    </div>
                                    <div className={styles.barcodeRow}>
                                        <span className={styles.barcodeLabel}>접수일시</span>
                                        <span className={styles.barcodeValue}>{selectedOrder.orderDate} {selectedOrder.orderTime}</span>
                                    </div>
                                </div>

                                {/* 바코드 그래픽 (JsBarcode 연동) */}
                                <div className={styles.barcodeVisualContainer}>
                                    <div className={styles.barcodeLines}>
                                        <svg ref={barcodeCallbackRef} style={{ width: '100%', height: '100%' }} preserveAspectRatio="none" />
                                    </div>
                                    <span className={styles.barcodeText}>SPEC-{selectedOrder.id}</span>
                                </div>
                            </div>

                            <div className={styles.actionRow}>
                                <Button color="amber" size="lg" fullWidth onClick={() => handlePrintBarcode(selectedOrder.id)}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px', marginRight: '6px' }}>
                                        <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                        <rect x="6" y="14" width="12" height="8" />
                                    </svg>
                                    바코드 라벨 인쇄
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.emptyIconDetail}>
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                                <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
                            </svg>
                            <p className={styles.emptyDetailText}>
                                좌측 목록에서 오더를 선택하여 바코드를 출력하십시오.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
