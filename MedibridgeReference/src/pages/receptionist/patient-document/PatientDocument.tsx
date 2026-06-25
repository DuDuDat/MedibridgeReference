import { useState } from 'react';
import styles from './PatientDocument.module.css';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Table, type Column } from '../../../components/Table';
import { Modal } from '../../../components/Modal';
import { FormControl } from '../../../components/FormControl';
import { FormRow, FormRowItem } from '../../../components/FormRow';

// 환자 인터페이스
interface Patient {
    id: string;
    name: string;
    phone: string;
    personalNumber: string;
}

// 진료 이력 인터페이스
interface ClinicalHistory {
    id: string;
    date: string;
    department: string;
    doctor: string;
    diagnosis: string;
}

// 서류 종류 인터페이스
interface DocumentType {
    id: string;
    name: string;
    price: number;
}

// 발급 신청 항목 인터페이스
interface IssuedItem {
    id: string;
    historyId: string;
    date: string;
    docName: string;
    price: number;
    diagnosis: string;
}

// Mock 데이터
const PATIENTS_LIST: Patient[] = [
    { id: 'P001', name: '김현우', phone: '01011112222', personalNumber: '910224-1******' },
    { id: 'P002', name: '박지선', phone: '01033334444', personalNumber: '850711-2******' },
    { id: 'P003', name: '최영민', phone: '01055556666', personalNumber: '991201-1******' },
    { id: 'P004', name: '정다은', phone: '01077778888', personalNumber: '940415-2******' },
    { id: 'P005', name: '송태섭', phone: '01099990000', personalNumber: '020304-3******' },
];

const CLINICAL_HISTORIES_MOCK: Record<string, ClinicalHistory[]> = {
    P001: [
        { id: 'H001', date: '2026.06.10', department: '내과', doctor: '이재훈', diagnosis: '급성 장염' },
        { id: 'H002', date: '2026.06.12', department: '내과', doctor: '이재훈', diagnosis: '역류성 식도염' },
    ],
    P002: [
        { id: 'H003', date: '2026.06.05', department: '외과', doctor: '강동원', diagnosis: '급성 충수염' },
        { id: 'H004', date: '2026.06.10', department: '외과', doctor: '강동원', diagnosis: '역류성 위염' },
        { id: 'H005', date: '2026.06.15', department: '외과', doctor: '강동원', diagnosis: '샅굴 탈장' },
    ],
    P003: [
        { id: 'H006', date: '2026.06.12', department: '정형외과', doctor: '김철수', diagnosis: '발목 외측인대 염좌' },
    ],
    P004: [
        { id: 'H007', date: '2026.06.14', department: '소아청소년과', doctor: '박민지', diagnosis: '급성 상기도감염' },
    ],
    P005: [
        { id: 'H008', date: '2026.06.01', department: '재활의학과', doctor: '최성우', diagnosis: '유착성 관절낭염 (오십견)' },
        { id: 'H009', date: '2026.06.08', department: '재활의학과', doctor: '최성우', diagnosis: '회전근개 부분 파열' },
    ]
};

const DOCUMENT_TYPES: DocumentType[] = [
    { id: 'D01', name: '일반 진단서', price: 10000 },
    { id: 'D02', name: '소견서', price: 5000 },
    { id: 'D03', name: '진료비 영수증', price: 0 },
    { id: 'D04', name: '처방전 재발급', price: 1000 },
    { id: 'D05', name: '입퇴원 확인서', price: 3000 },
];

// 전화번호 포맷팅 함수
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

export const PatientDocument = () => {
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedHistoryIds, setSelectedHistoryIds] = useState<string[]>([]);
    const [selectedDocTypeId, setSelectedDocTypeId] = useState('D01');
    const [issuedList, setIssuedList] = useState<IssuedItem[]>([]);
    const [dateRange, setDateRange] = useState('2026.06.10 ~ 2026.06.17');

    // 모달 내 검색어로 필터링된 환자 목록 (다중 조건 공백 필터링)
    const filteredPatients = PATIENTS_LIST.filter(p => {
        const query = searchQuery.trim();
        if (!query) return true;
        const terms = query.split(/\s+/).filter(Boolean);
        return terms.every(term => {
            const cleanTerm = term.replace(/-/g, '');
            return (
                p.name.includes(term) ||
                p.personalNumber.replace(/-/g, '').includes(cleanTerm) ||
                p.phone.includes(cleanTerm)
            );
        });
    });

    // 선택된 환자의 진료 이력 (이미 추가된 항목은 제외)
    const clinicalHistories = selectedPatient
        ? (CLINICAL_HISTORIES_MOCK[selectedPatient.id] || []).filter(
              h => !issuedList.some(item => item.historyId === h.id)
          )
        : [];

    // 발급 신청 목록에 추가
    const handleAddToIssuedList = () => {
        if (!selectedPatient) {
            alert('대상 환자를 먼저 선택해 주십시오.');
            return;
        }
        if (selectedHistoryIds.length === 0) {
            alert('발급 신청할 진료 이력을 선택해 주십시오.');
            return;
        }

        const docType = DOCUMENT_TYPES.find(d => d.id === selectedDocTypeId);
        if (!docType) return;

        const newItems = clinicalHistories
            .filter(h => selectedHistoryIds.includes(h.id))
            .map(h => ({
                id: `issued_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                historyId: h.id,
                date: h.date,
                docName: docType.name,
                price: docType.price,
                diagnosis: h.diagnosis
            }));

        setIssuedList(prev => [...prev, ...newItems]);
        setSelectedHistoryIds([]); // 체크박스 초기화
    };

    // 발급 목록 항목 삭제
    const handleRemoveIssuedItem = (id: string) => {
        setIssuedList(prev => prev.filter(item => item.id !== id));
    };

    // 최종 결제 합계 계산
    const totalPrice = issuedList.reduce((sum, item) => sum + item.price, 0);

    // 결제 처리
    const handlePayment = () => {
        if (issuedList.length === 0) {
            alert('신청된 서류 항목이 존재하지 않습니다.');
            return;
        }
        alert(`총 ${totalPrice.toLocaleString()}원이 결제 완료되었습니다. 서류가 성공적으로 발급되었습니다.`);
        setIssuedList([]);
        setSelectedPatient(null);
    };

    // 좌측 테이블 체크박스 전체 선택 토글
    const handleSelectAllToggle = () => {
        if (selectedHistoryIds.length === clinicalHistories.length) {
            setSelectedHistoryIds([]);
        } else {
            setSelectedHistoryIds(clinicalHistories.map(h => h.id));
        }
    };

    // 좌측 테이블 개별 체크박스 토글
    const handleSelectRowToggle = (id: string) => {
        setSelectedHistoryIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    // 환자 변경(선택) 모달 관련
    const handleSelectPatient = (patient: Patient) => {
        setSelectedPatient(patient);
        setIsModalOpen(false);
        setSearchQuery('');
        setSelectedHistoryIds([]);
    };

    // 좌측 진료이력 테이블 컬럼 정의
    const historyColumns: Column<ClinicalHistory>[] = [
        {
            header: (
                <input
                    type="checkbox"
                    checked={clinicalHistories.length > 0 && selectedHistoryIds.length === clinicalHistories.length}
                    onChange={handleSelectAllToggle}
                    disabled={clinicalHistories.length === 0}
                />
            ),
            key: 'checkbox',
            width: '50px',
            render: (row) => (
                <input
                    type="checkbox"
                    checked={selectedHistoryIds.includes(row.id)}
                    onChange={() => handleSelectRowToggle(row.id)}
                />
            )
        },
        { header: '진료 일자', key: 'date', width: '120px' },
        { header: '접수과', key: 'department', width: '120px' },
        { header: '담당의', key: 'doctor', width: '120px' },
        { header: '진단명', key: 'diagnosis' }
    ];

    // 우측 발급목록 테이블 컬럼 정의
    const issuedColumns: Column<IssuedItem>[] = [
        { header: '진료 일자', key: 'date', width: '100px' },
        { header: '발급 항목', key: 'docName', width: '130px' },
        { header: '진단명', key: 'diagnosis', width: '140px' },
        {
            header: '금액',
            key: 'price',
            width: '90px',
            render: (row) => `${row.price.toLocaleString()} 원`
        },
        {
            header: '삭제',
            key: 'action',
            width: '70px',
            render: (row) => (
                <button
                    type="button"
                    className={styles.deleteTextBtn}
                    onClick={() => handleRemoveIssuedItem(row.id)}
                >
                    삭제
                </button>
            )
        }
    ];

    // 모달 환자 리스트 테이블 컬럼 정의
    const modalPatientColumns: Column<Patient>[] = [
        { header: '환자명', key: 'name', width: '22%', render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span> },
        { header: '주민등록번호', key: 'personalNumber', width: '42%' },
        {
            header: '연락처',
            key: 'phone',
            width: '36%',
            render: (row) => formatPhoneNumber(row.phone)
        }
    ];

    return (
        <div className={styles.container}>
            {/* Top Section: Patient Selection Bar */}
            <div className={styles.patientBarCard}>
                <div className={styles.barField}>
                    <FormControl label="환자 선택" size="sm">
                        <FormRow layout="inline" align="center" gap="sm">
                            <FormRowItem>
                                <Input
                                    type="text"
                                    size="sm"
                                    placeholder="환자 선택 대기"
                                    value={selectedPatient ? selectedPatient.name : ''}
                                    readOnly
                                />
                            </FormRowItem>
                            <FormRowItem fixed>
                                <Button
                                    type="button"
                                    variant="outline"
                                    color="gray"
                                    size="sm"
                                    onClick={() => setIsModalOpen(true)}
                                >
                                    변경
                                </Button>
                            </FormRowItem>
                        </FormRow>
                    </FormControl>
                </div>

                <div className={styles.barField}>
                    <Input
                        label="연락처"
                        type="text"
                        size="sm"
                        placeholder="환자 정보 없음"
                        value={selectedPatient ? formatPhoneNumber(selectedPatient.phone) : ''}
                        readOnly
                    />
                </div>

                <div className={styles.barField}>
                    <Input
                        label="주민등록번호"
                        type="text"
                        size="sm"
                        placeholder="환자 정보 없음"
                        value={selectedPatient ? selectedPatient.personalNumber : ''}
                        readOnly
                    />
                </div>
            </div>

            {/* Bottom Section: Main content grid */}
            <div className={styles.billingContainer}>
                {/* Left Section: Clinical History & Selector */}
                <section className={styles.listSection}>
                    <div className={styles.filterBar}>
                        <div className={styles.dateRangeWrapper}>
                            <Input
                                type="text"
                                size="sm"
                                readOnly
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value)}
                                leftIcon={
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '14px', height: '14px' }}>
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                }
                            />
                        </div>
                        <div className={styles.selectWrapper}>
                            <Select
                                size="sm"
                                value={selectedDocTypeId}
                                onChange={(e) => setSelectedDocTypeId(e.target.value)}
                            >
                                {DOCUMENT_TYPES.map(doc => (
                                    <option key={doc.id} value={doc.id}>
                                        {doc.name} (수수료: {doc.price.toLocaleString()}원)
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </div>

                    {/* Table Container */}
                    <div className={styles.tableWrapper}>
                        <Table
                            columns={historyColumns}
                            data={clinicalHistories}
                            emptyMessage="대상 환자를 로드하여 진료 이력을 조회해주십시오."
                        />
                    </div>

                    <div className={styles.actionBlock}>
                        <Button
                            color="slate"
                            size="lg"
                            fullWidth
                            onClick={handleAddToIssuedList}
                            disabled={!selectedPatient || selectedHistoryIds.length === 0}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: '16px', height: '16px', marginRight: '6px' }}>
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            추가
                        </Button>
                    </div>
                </section>

                {/* Right Section: Issued Document List & Final Payment */}
                <section className={styles.detailSection}>
                    <div className={styles.detailCard}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>
                                발급 목록 확인
                            </h2>
                        </div>

                        <div className={styles.issuedTableWrapper}>
                            <Table
                                columns={issuedColumns}
                                data={issuedList}
                                emptyMessage="신청된 서류 항목이 존재하지 않습니다."
                            />
                        </div>

                        <div className={styles.totalPriceBlock}>
                            <span className={styles.totalLabel}>최종 결제 합계</span>
                            <span className={styles.totalValue}>{totalPrice.toLocaleString()} 원</span>
                        </div>

                        <div className={styles.paymentActionBlock}>
                            <Button
                                color="indigo"
                                size="lg"
                                fullWidth
                                className={styles.btnMildIndigo}
                                onClick={handlePayment}
                                disabled={issuedList.length === 0}
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '18px', height: '18px', marginRight: '8px', verticalAlign: 'middle' }}>
                                    <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
                                    <line x1="2" y1="10" x2="22" y2="10" />
                                </svg>
                                결제하기
                            </Button>
                        </div>
                    </div>
                </section>
            </div>

            {/* --- Patient Selection Modal --- */}
            {isModalOpen && (
                <Modal width="520px" height="570px" onClick={() => setIsModalOpen(false)}>
                    <Modal.Header>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>환자 조회</span>
                        <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                    </Modal.Header>

                    <Modal.Content>
                        <div className={styles.tabContentPanel}>
                            <div className={styles.modalSearchRow}>
                                <Input
                                    type="text"
                                    size="sm"
                                    placeholder="환자명 또는 생년월일 또는 연락처 검색"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <Table
                                columns={modalPatientColumns}
                                data={filteredPatients}
                                size="sm"
                                onRowClick={handleSelectPatient}
                                emptyMessage="검색 결과가 없습니다."
                            />
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
