import { useState, useEffect } from 'react';
import styles from './HospitalizationProcedure.module.css';
import { Input } from '../../../components/Input';
import { Tabs } from '../../../components/Tabs';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Select } from '../../../components/Select';


// 입원 환자 데이터 인터페이스
interface AdmissionPatient {
    id: string;
    name: string;
    personalNumber: string;
    phone: string;
    department: string;
    doctor: string;
    room: string;
    status: '수속대기' | '수속완료';
    admissionPeriod: string;
}

// 초기 입원 환자 Mock 데이터
const INITIAL_ADMISSION_PATIENTS: AdmissionPatient[] = [
    {
        id: 'A260616001',
        name: '한소망',
        personalNumber: '930120-2******',
        phone: '01022228888',
        department: '정형외과',
        doctor: '김철수',
        room: '501호 (4인실)',
        status: '수속대기',
        admissionPeriod: '06.16 - 06.23 (7일)'
    },
    {
        id: 'A260616002',
        name: '윤하늘',
        personalNumber: '870515-2******',
        phone: '01033339999',
        department: '재활의학과',
        doctor: '최성우',
        room: '302호 (1인실)',
        status: '수속완료',
        admissionPeriod: '06.17 - 06.30 (13일)'
    },
    {
        id: 'A260616003',
        name: '임바다',
        personalNumber: '000909-3******',
        phone: '01044440000',
        department: '정형외과',
        doctor: '박재범',
        room: '503호 (2인실)',
        status: '수속대기',
        admissionPeriod: '06.18 - 06.25 (7일)'
    },
    {
        id: 'A260616004',
        name: '김도형',
        personalNumber: '851123-1******',
        phone: '01034929182',
        department: '정형외과',
        doctor: '박재범',
        room: '502호 (4인실)',
        status: '수속완료',
        admissionPeriod: '06.15 - 06.22 (7일)'
    },
    {
        id: 'A260616005',
        name: '박서아',
        personalNumber: '920704-2******',
        phone: '01088214432',
        department: '재활의학과',
        doctor: '이영희',
        room: '305호 (2인실)',
        status: '수속대기',
        admissionPeriod: '06.20 - 07.04 (14일)'
    },
    {
        id: 'A260616006',
        name: '이민우',
        personalNumber: '740315-1******',
        phone: '01044910021',
        department: '정형외과',
        doctor: '김철수',
        room: '501호 (4인실)',
        status: '수속대기',
        admissionPeriod: '06.19 - 06.26 (7일)'
    },
    {
        id: 'A260616007',
        name: '최예린',
        personalNumber: '151009-4******',
        phone: '01090921244',
        department: '재활의학과',
        doctor: '최성우',
        room: '306호 (4인실)',
        status: '수속완료',
        admissionPeriod: '06.12 - 06.19 (7일)'
    }
];

// 바코드 출력을 위한 가상 바코드 CSS 패턴 정의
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

interface HospitalizationTableProps {
    filteredPatients: any[];
    columns: any[];
    selectedPatientId: string | null;
    setSelectedPatientId: (id: string | null) => void;
}

const HospitalizationTable: React.FC<HospitalizationTableProps> = ({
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

interface WardRoom {
    id: string;
    name: string;
    type: string;
    capacity: number;
    currentOccupancy: number;
}

const INITIAL_WARD_ROOMS: WardRoom[] = [
    { id: '301', name: '301호', type: '1인실', capacity: 1, currentOccupancy: 0 },
    { id: '302', name: '302호', type: '1인실', capacity: 1, currentOccupancy: 1 },
    { id: '305', name: '305호', type: '2인실', capacity: 2, currentOccupancy: 1 },
    { id: '306', name: '306호', type: '4인실', capacity: 4, currentOccupancy: 1 },
    { id: '501', name: '501호', type: '4인실', capacity: 4, currentOccupancy: 2 },
    { id: '502', name: '502호', type: '4인실', capacity: 4, currentOccupancy: 1 },
    { id: '503', name: '503호', type: '2인실', capacity: 2, currentOccupancy: 1 }
];

export const HospitalizationProcedure = () => {
    const [patients, setPatients] = useState<AdmissionPatient[]>(INITIAL_ADMISSION_PATIENTS);
    const [rooms, setRooms] = useState<WardRoom[]>(INITIAL_WARD_ROOMS);
    const [selectedRoomId, setSelectedRoomId] = useState<string>('');
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    
    // 대분류 메인 탭 상태 ('registration': 입원 수속 등록, 'history': 당일 수속 내역)
    const [activeTab, setActiveTab] = useState<'registration' | 'history'>('registration');
    const [searchQuery, setSearchQuery] = useState('');
    const [isPassModalOpen, setIsPassModalOpen] = useState(false);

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

    const columns: Column<AdmissionPatient>[] = [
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

    useEffect(() => {
        if (selectedPatient) {
            const matchedRoom = rooms.find(room => selectedPatient.room.includes(room.name));
            setSelectedRoomId(matchedRoom ? matchedRoom.id : '');
        } else {
            setSelectedRoomId('');
        }
    }, [selectedPatientId, selectedPatient, rooms]);

    // 입원 수속 진행 핸들러
    const handleAdmissionProcess = (id: string) => {
        const targetRoom = rooms.find(room => room.id === selectedRoomId);
        const targetPatient = patients.find(p => p.id === id);
        if (!targetRoom) {
            alert('배정할 병실을 선택해주세요.');
            return;
        }
        if (targetRoom.currentOccupancy >= targetRoom.capacity) {
            alert('선택하신 병실은 이미 만석입니다. 다른 병실을 선택해주세요.');
            return;
        }

        setPatients(prev =>
            prev.map(p => (p.id === id ? {
                ...p,
                status: '수속완료',
                room: `${targetRoom.name} (${targetRoom.type})`
            } : p))
        );

        setRooms(prevRooms =>
            prevRooms.map(r => r.id === targetRoom.id ? {
                ...r,
                currentOccupancy: r.currentOccupancy + 1
            } : r)
        );

        // 실행 취소 토스트 알림 활성화
        setToast({
            show: true,
            message: `${targetPatient ? targetPatient.name : '환자'}의 입원 수속이 완료되었습니다.`,
            actionText: '당일 수속 내역 보기',
            actionCallback: () => {
                setActiveTab('history');
                setSelectedPatientId(id);
                setToast(prev => ({ ...prev, show: false }));
            }
        });
    };

    // 입원 수속 취소 핸들러
    const handleCancelAdmission = (id: string) => {
        const targetPatient = patients.find(p => p.id === id);
        if (!targetPatient) return;

        if (!window.confirm(`${targetPatient.name} 환자의 입원 수속을 취소하고 수속 대기 상태로 되돌리시겠습니까?`)) {
            return;
        }

        // 이전 배정 병실 인원 차감
        const matchedRoom = rooms.find(room => targetPatient.room.includes(room.name));
        if (matchedRoom) {
            setRooms(prevRooms =>
                prevRooms.map(r => r.id === matchedRoom.id ? {
                    ...r,
                    currentOccupancy: Math.max(0, r.currentOccupancy - 1)
                } : r)
            );
        }

        setPatients(prev =>
            prev.map(p => (p.id === id ? {
                ...p,
                status: '수속대기',
                room: ''
            } : p))
        );

        alert('입원 수속이 정상적으로 취소되었습니다.');
        setSelectedPatientId(null);
    };

    // 병실 배정 즉시 변경 핸들러
    const handleRoomChange = (patientId: string, newRoomId: string) => {
        if (!newRoomId) return;

        const targetPatient = patients.find(p => p.id === patientId);
        const targetRoom = rooms.find(r => r.id === newRoomId);

        if (!targetPatient || !targetRoom) return;

        if (targetPatient.room.includes(targetRoom.name)) {
            return;
        }

        if (targetRoom.currentOccupancy >= targetRoom.capacity) {
            alert('선택하신 병실은 이미 만석입니다. 다른 병실을 선택해주세요.');
            return;
        }

        if (!window.confirm(`${targetPatient.name} 환자의 병실을 ${targetRoom.name}으로 변경하시겠습니까?`)) {
            return;
        }

        const oldRoom = rooms.find(room => targetPatient.room.includes(room.name));

        setRooms(prevRooms =>
            prevRooms.map(r => {
                let updatedOccupancy = r.currentOccupancy;
                if (oldRoom && r.id === oldRoom.id) {
                    updatedOccupancy = Math.max(0, updatedOccupancy - 1);
                }
                if (r.id === targetRoom.id) {
                    updatedOccupancy = updatedOccupancy + 1;
                }
                return { ...r, currentOccupancy: updatedOccupancy };
            })
        );

        setPatients(prev =>
            prev.map(p => (p.id === patientId ? {
                ...p,
                room: `${targetRoom.name} (${targetRoom.type})`
            } : p))
        );

        alert('병실 배정이 정상적으로 변경되었습니다.');
    };

    // 출입증 가상 인쇄 핸들러
    const handlePrintPass = () => {
        alert('출입증 인쇄 명령이 전송되었습니다.');
        setIsPassModalOpen(false);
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
                        <Tabs.Tab value="registration">입원 수속 등록</Tabs.Tab>
                        <Tabs.Tab value="history">당일 수속 내역</Tabs.Tab>
                    </Tabs.List>
                </Tabs>

                {/* Table Container */}
                <div className={styles.tableContainer}>
                    <Tabs activeTab={activeTab} onChange={setActiveTab}>
                        <Tabs.Panel value="registration">
                            <HospitalizationTable
                                filteredPatients={filteredPatients}
                                columns={columns}
                                selectedPatientId={selectedPatientId}
                                setSelectedPatientId={setSelectedPatientId}
                            />
                        </Tabs.Panel>
                        <Tabs.Panel value="history">
                            <HospitalizationTable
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
                            <h2 className={styles.cardTitle}>입원 수속 상세</h2>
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
                                    {selectedPatient.status === '수속대기' ? (
                                        <Select
                                            label="병실 등록"
                                            value={selectedRoomId}
                                            onChange={(e) => setSelectedRoomId(e.target.value)}
                                        >
                                            <option value="">-- 병실 선택 --</option>
                                            {rooms.map(room => (
                                                <option
                                                    key={room.id}
                                                    value={room.id}
                                                    disabled={room.currentOccupancy >= room.capacity}
                                                >
                                                    {room.name} ({room.type} - {room.currentOccupancy}/{room.capacity}명)
                                                </option>
                                            ))}
                                        </Select>
                                    ) : (
                                        <Select
                                            label="병실 등록"
                                            value={selectedRoomId}
                                            onChange={(e) => handleRoomChange(selectedPatient.id, e.target.value)}
                                        >
                                            {rooms.map(room => {
                                                const isCurrent = selectedPatient.room.includes(room.name);
                                                return (
                                                    <option
                                                        key={room.id}
                                                        value={room.id}
                                                        disabled={!isCurrent && room.currentOccupancy >= room.capacity}
                                                    >
                                                        {room.name} ({room.type} - {room.currentOccupancy}/{room.capacity}명) {isCurrent ? '[현재]' : ''}
                                                    </option>
                                                );
                                            })}
                                        </Select>
                                    )}
                                    <Input label="입원 예정 기간" value={selectedPatient.admissionPeriod} readOnly />
                                </FormRow>
                            </FormGroup>
                        </div>

                        <div className={styles.actionBlock}>
                            {selectedPatient.status === '수속대기' ? (
                                <Button
                                    color="green"
                                    size="lg"
                                    fullWidth
                                    onClick={() => handleAdmissionProcess(selectedPatient.id)}
                                >
                                    입원 수속 완료
                                </Button>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <Button
                                        color="indigo"
                                        size="lg"
                                        fullWidth
                                        onClick={() => setIsPassModalOpen(true)}
                                    >
                                        출입증 출력
                                    </Button>
                                    <Button
                                        color="red"
                                        size="md"
                                        fullWidth
                                        variant="outline"
                                        onClick={() => handleCancelAdmission(selectedPatient.id)}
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

            {/* --- 출입증 모달 --- */}
            {isPassModalOpen && selectedPatient && (
                <Modal>
                    <Modal.Header>
                        <Modal.Title>출입증 미리보기</Modal.Title>
                        <Modal.CloseBtn onClick={() => setIsPassModalOpen(false)} />
                    </Modal.Header>

                    <Modal.Content>
                        {/* 출입증 카드 UI */}
                        <div className={styles.passCard}>
                            <div className={styles.passHeader}>
                                <span className={styles.logoText}>MEDIBRIDGE</span>
                                <span className={styles.passType}>보호자 출입증</span>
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
                                    <span className={styles.passLabel}>발급일시</span>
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
                                                opacity: idx % 3 === 0 ? 0.3 : 1 // 불규칙한 모양을 위한 간단 변조
                                            }}
                                        />
                                    ))}
                                </div>
                                <span className={styles.barcodeText}>PASS-{selectedPatient.id}</span>
                            </div>
                        </div>

                        <div className={styles.passFooter}>
                            본 출입증은 원내 입원실 출입 및 면회 시 반드시 지참해 주시기 바랍니다. 분실 시 원무과에서 재발급이 가능합니다.
                        </div>

                        <div className={styles.modalActions}>
                            <Button color="green" size="lg" fullWidth onClick={handlePrintPass}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                    <rect x="6" y="14" width="12" height="8" />
                                </svg>
                                출입증 인쇄
                            </Button>
                            <Button color="gray" size="md" fullWidth onClick={() => setIsPassModalOpen(false)}>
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
