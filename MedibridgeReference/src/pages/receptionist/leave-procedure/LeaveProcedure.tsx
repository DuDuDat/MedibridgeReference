import { useState, useEffect } from 'react';
import styles from './LeaveProcedure.module.css';
import { Input } from '../../../components/Input';
import { Tabs } from '../../../components/Tabs';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';


// 퇴원 환자 데이터 인터페이스
interface DischargePatient {
    id: string;
    name: string;
    personalNumber: string;
    phone: string;
    department: string;
    doctor: string;
    room: string;
    status: '수속대기' | '수속완료';
    admissionPeriod: string;
    totalAmount: number;    // 진료비 총액
    patientAmount: number;  // 본인 부담금
}

// 초기 퇴원 환자 Mock 데이터 (연도 제외 포맷 적용)
const INITIAL_DISCHARGE_PATIENTS: DischargePatient[] = [
    {
        id: 'D260616001',
        name: '김현우',
        personalNumber: '910224-1******',
        phone: '01011112222',
        department: '내과',
        doctor: '이재훈',
        room: '502호 (4인실)',
        status: '수속대기',
        admissionPeriod: '06.10 - 06.16 (6일)',
        totalAmount: 320000,
        patientAmount: 120000
    },
    {
        id: 'D260616002',
        name: '박지선',
        personalNumber: '850711-2******',
        phone: '01033334444',
        department: '외과',
        doctor: '강동원',
        room: '301호 (1인실)',
        status: '수속완료',
        admissionPeriod: '06.05 - 06.15 (10일)',
        totalAmount: 850000,
        patientAmount: 250000
    },
    {
        id: 'D260616003',
        name: '최영민',
        personalNumber: '991201-1******',
        phone: '01055556666',
        department: '정형외과',
        doctor: '김철수',
        room: '501호 (4인실)',
        status: '수속대기',
        admissionPeriod: '06.12 - 06.18 (6일)',
        totalAmount: 410000,
        patientAmount: 150000
    },
    {
        id: 'D260616004',
        name: '정다은',
        personalNumber: '940415-2******',
        phone: '01077778888',
        department: '소아청소년과',
        doctor: '박민지',
        room: '201호 (2인실)',
        status: '수속완료',
        admissionPeriod: '06.14 - 06.16 (2일)',
        totalAmount: 150000,
        patientAmount: 50000
    },
    {
        id: 'D260616005',
        name: '송태섭',
        personalNumber: '020304-3******',
        phone: '01099990000',
        department: '재활의학과',
        doctor: '최성우',
        room: '303호 (2인실)',
        status: '수속대기',
        admissionPeriod: '06.01 - 06.15 (14일)',
        totalAmount: 1200000,
        patientAmount: 400000
    }
];

// 가상 바코드 CSS 패턴 정의
const BARCODE_PATTERN = [
    2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1
];

// 전화번호 하이픈 포맷팅 함수
const formatPhoneNumber = (phone: string): string => {
    const clean = phone.replace(/[^0-9]/g, '');
    if (clean.length === 11) {
        return `${clean.slice(0, 3)}-${clean.slice(3, 7)}-${clean.slice(7)}`;
    }
    if (clean.length === 10) {
        if (clean.startsWith('02')) {
            return `${clean.slice(0, 2)}-${clean.slice(2, 6)}-${clean.slice(6)}`;
        }
        return `${clean.slice(0, 3)}-${clean.slice(3, 6)}-${clean.slice(6)}`;
    }
    return phone;
};

interface LeaveTableProps {
    filteredPatients: any[];
    columns: any[];
    selectedPatientId: string | null;
    setSelectedPatientId: (id: string | null) => void;
}

const LeaveTable: React.FC<LeaveTableProps> = ({
    filteredPatients,
    columns,
    selectedPatientId,
    setSelectedPatientId,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredPatients}
            size="md"
            onRowClick={(row) => setSelectedPatientId(row.id)}
            rowClassName={(row) => selectedPatientId === row.id ? styles.selectedRow : ''}
            emptyMessage="조회된 환자가 없습니다."
        />
    );
};

export const LeaveProcedure = () => {
    const [patients, setPatients] = useState<DischargePatient[]>(INITIAL_DISCHARGE_PATIENTS);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    
    // 대분류 메인 탭 상태 ('registration': 퇴원 수속 등록, 'history': 당일 수속 내역)
    const [activeTab, setActiveTab] = useState<'registration' | 'history'>('registration');
    const [searchQuery, setSearchQuery] = useState('');
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

    // 토스트 알림 상태
    const [toast, setToast] = useState<{
        show: boolean;
        message: string;
        actionText?: string;
        actionCallback?: () => void;
    }>({
        show: false,
        message: '',
    });

    // 토스트 자동 닫힘 효과
    useEffect(() => {
        if (toast.show) {
            const timer = setTimeout(() => {
                setToast(prev => ({ ...prev, show: false }));
            }, 6000);
            return () => clearTimeout(timer);
        }
    }, [toast.show]);

    const columns: Column<DischargePatient>[] = [
        {
            header: '환자명',
            key: 'name',
            render: (row) => <span className={styles.patientName}>{row.name}</span>
        },
        { header: '주민등록번호', key: 'personalNumber' },
        { header: '담당과', key: 'department' },
        { header: '담당의', key: 'doctor' },
        { header: '배정병실', key: 'room' }
    ];

    // 선택된 환자
    const selectedPatient = patients.find(p => p.id === selectedPatientId) || null;

    // 퇴원 수속 진행 핸들러
    const handleDischargeProcess = (id: string) => {
        const targetPatient = patients.find(p => p.id === id);
        setPatients(prev =>
            prev.map(p => (p.id === id ? { ...p, status: '수속완료' } : p))
        );

        // 실행 취소 토스트 활성화
        setToast({
            show: true,
            message: `${targetPatient ? targetPatient.name : '환자'}의 퇴원 수속이 완료되었습니다.`,
            actionText: '당일 수속 내역 보기',
            actionCallback: () => {
                setActiveTab('history');
                setSelectedPatientId(id);
                setToast(prev => ({ ...prev, show: false }));
            }
        });
    };

    // 퇴원 수속 취소 핸들러
    const handleCancelDischarge = (id: string) => {
        const targetPatient = patients.find(p => p.id === id);
        if (!targetPatient) return;

        if (!window.confirm(`${targetPatient.name} 환자의 퇴원 수속을 취소하고 수속 대기 상태로 되돌리시겠습니까?`)) {
            return;
        }

        setPatients(prev =>
            prev.map(p => (p.id === id ? { ...p, status: '수속대기' } : p))
        );

        alert('퇴원 수속이 정상적으로 취소되었습니다.');
        setSelectedPatientId(null);
    };

    // 영수증 가상 인쇄 핸들러
    const handlePrintReceipt = () => {
        alert('퇴원 진료비 영수증 인쇄 명령이 전송되었습니다.');
        setIsReceiptModalOpen(false);
    };

    // 필터링 및 검색된 환자 목록
    const filteredPatients = patients.filter(p => {
        const targetStatus = activeTab === 'registration' ? '수속대기' : '수속완료';
        const matchesStatus = p.status === targetStatus;
        const matchesQuery =
            p.name.includes(searchQuery) ||
            p.personalNumber.replace(/-/g, '').includes(searchQuery.replace(/-/g, ''));

        return matchesStatus && matchesQuery;
    });

    // 금액 콤마 포맷 함수
    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('ko-KR') + ' 원';
    };

    return (
        <div className={styles.billingContainer}>
            {/* Left Section: Patients List Table */}
            <section className={styles.listSection}>
                <div className={styles.searchBar}>
                    <Input
                        type="text"
                        size="sm"
                        placeholder="환자명 또는 생년월일 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        leftIcon={
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        }
                    />
                </div>

                <Tabs activeTab={activeTab} onChange={setActiveTab}>
                    <Tabs.List>
                        <Tabs.Tab value="registration">퇴원 수속 등록</Tabs.Tab>
                        <Tabs.Tab value="history">당일 수속 내역</Tabs.Tab>
                    </Tabs.List>
                </Tabs>

                {/* Table Container */}
                <div className={styles.tableContainer}>
                    <Tabs activeTab={activeTab} onChange={setActiveTab}>
                        <Tabs.Panel value="registration">
                            <LeaveTable
                                filteredPatients={filteredPatients}
                                columns={columns}
                                selectedPatientId={selectedPatientId}
                                setSelectedPatientId={setSelectedPatientId}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="history">
                            <LeaveTable
                                filteredPatients={filteredPatients}
                                columns={columns}
                                selectedPatientId={selectedPatientId}
                                setSelectedPatientId={setSelectedPatientId}
                            />
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </section>

            {/* Right Section: Details View */}
            <section className={styles.detailSection}>
                {selectedPatient ? (
                    <div className={styles.detailCard}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>퇴원 수속 상세</h2>
                            <Button color="gray" size="sm" onClick={() => setSelectedPatientId(null)}>닫기</Button>
                        </div>

                        <div className={styles.patientInfoBlock}>
                            <FormGroup size="md">
                                <FormRow columns={2}>
                                    <Input 
                                        label="환자명" 
                                        value={selectedPatient.name} 
                                        readOnly
                                    />
                                    <Input 
                                        label="수속 상태" 
                                        value={selectedPatient.status} 
                                        readOnly
                                        style={{ 
                                            fontWeight: 600,
                                            color: selectedPatient.status === '수속완료' ? '#059669' : '#2563eb'
                                        }} 
                                    />
                                </FormRow>
                                <FormRow columns={2}>
                                    <Input label="주민등록번호" value={selectedPatient.personalNumber} readOnly />
                                    <Input label="연락처" value={formatPhoneNumber(selectedPatient.phone)} readOnly />
                                </FormRow>
                                <FormRow columns={2}>
                                    <Input label="담당과" value={selectedPatient.department} readOnly />
                                    <Input label="담당의" value={selectedPatient.doctor} readOnly />
                                </FormRow>
                                <FormRow columns={2}>
                                    <Input label="배정 병실" value={selectedPatient.room} readOnly />
                                    <Input label="입원 기간" value={selectedPatient.admissionPeriod} readOnly />
                                </FormRow>
                            </FormGroup>
                        </div>

                        <div className={styles.actionBlock}>
                            {selectedPatient.status === '수속대기' ? (
                                <Button
                                    color="green"
                                    size="lg"
                                    fullWidth
                                    onClick={() => handleDischargeProcess(selectedPatient.id)}
                                >
                                    퇴원 수속 완료
                                </Button>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <Button
                                        color="indigo"
                                        size="lg"
                                        fullWidth
                                        onClick={() => setIsReceiptModalOpen(true)}
                                    >
                                        영수증 출력
                                    </Button>
                                    <Button
                                        color="red"
                                        size="md"
                                        fullWidth
                                        variant="outline"
                                        onClick={() => handleCancelDischarge(selectedPatient.id)}
                                    >
                                        수속 취소
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className={styles.emptyCard}>
                        <div className={styles.emptyContent}>
                            <div className={styles.emptyIconWrapper}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={styles.emptyIcon}>
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                            </div>
                            <p className={styles.emptyMessage}>선택된 환자가 없습니다.</p>
                        </div>
                    </div>
                )}
            </section>

            {/* --- 퇴원 영수증 모달 --- */}
            {isReceiptModalOpen && selectedPatient && (
                <Modal>
                    <Modal.Header>
                        <Modal.Title>영수증 미리보기</Modal.Title>
                        <Modal.CloseBtn onClick={() => setIsReceiptModalOpen(false)} />
                    </Modal.Header>

                    <Modal.Content>
                        {/* 영수증 카드 UI (출입증 카드 스타일링 재활용) */}
                        <div className={styles.passCard}>
                            <div className={styles.passHeader}>
                                <span className={styles.logoText}>MEDIBRIDGE</span>
                                <span className={styles.passType}>진료비 영수증</span>
                            </div>

                            <div className={styles.passBody}>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>환자명</span>
                                    <span className={styles.passValue}>{selectedPatient.name}</span>
                                </div>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>배정병실</span>
                                    <span className={styles.passValue}>{selectedPatient.room}</span>
                                </div>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>입원기간</span>
                                    <span className={styles.passValue}>{selectedPatient.admissionPeriod.split(' (')[0]}</span>
                                </div>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>진료비 총액</span>
                                    <span className={styles.passValue}>{formatCurrency(selectedPatient.totalAmount)}</span>
                                </div>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>본인부담금</span>
                                    <span className={styles.passValue} style={{ color: '#818cf8' }}>{formatCurrency(selectedPatient.patientAmount)}</span>
                                </div>
                                <div className={styles.passRow}>
                                    <span className={styles.passLabel}>수납일시</span>
                                    <span className={styles.passValue}>{new Date().toLocaleDateString('ko-KR')}</span>
                                </div>
                            </div>

                            {/* 바코드 영역 */}
                            <div className={styles.passBarcodeContainer}>
                                <div className={styles.barcodeLines}>
                                    {BARCODE_PATTERN.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className={styles.barcodeLine}
                                            style={{
                                                width: `${width}px`,
                                                opacity: idx % 3 === 0 ? 0.3 : 1
                                            }}
                                        />
                                    ))}
                                </div>
                                <span className={styles.barcodeText}>RCpt-{selectedPatient.id}</span>
                            </div>
                        </div>

                        <div className={styles.passFooter}>
                            본 영수증은 수납이 완료되었음을 증명하는 서류입니다. 연말정산 등 세액공제 증빙 목적으로 사용이 가능합니다.
                        </div>

                        <div className={styles.modalActions}>
                            <Button color="green" size="lg" fullWidth onClick={handlePrintReceipt}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                    <rect x="6" y="14" width="12" height="8" />
                                </svg>
                                영수증 인쇄
                            </Button>
                            <Button color="gray" size="md" fullWidth onClick={() => setIsReceiptModalOpen(false)}>
                                닫기
                            </Button>
                        </div>
                    </Modal.Content>
                </Modal>
            )}

            {/* 토스트 알림 메시지 */}
            {toast.show && (
                <div className={styles.toastNotification}>
                    <span className={styles.toastMessage}>{toast.message}</span>
                    {toast.actionText && toast.actionCallback && (
                        <button 
                            type="button" 
                            className={styles.toastActionBtn} 
                            onClick={toast.actionCallback}
                        >
                            {toast.actionText}
                        </button>
                    )}
                    <button 
                        type="button" 
                        className={styles.toastCloseBtn} 
                        onClick={() => setToast(prev => ({ ...prev, show: false }))}
                    >
                        &times;
                    </button>
                </div>
            )}
        </div>
    );
};
