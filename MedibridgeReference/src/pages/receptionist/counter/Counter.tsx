import { useState } from 'react';
import styles from './Counter.module.css';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import feeData from '../../admin/fee/fee_data.json';
import { Table, type Column } from '../../../components/Table';
import { Tabs } from '../../../components/Tabs';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import type { ActiveReceptionPatient, Patient } from './receptionist.schema';
import { DEPARTMENTS, DOCTORS_BY_DEPT } from './receptionist.schema';
import { MOCK_EXISTING_PATIENTS, MOCK_APPOINTMENTS, INITIAL_PATIENTS } from './receptionist.mock';
import { PatientDetailCard } from './components/PatientDetailCard';
import { PatientReceptionCard } from './components/PatientReceptionCard';
import { NewPatientRegistrationForm } from './components/NewPatientRegistrationForm';

const DUMMY_WAITING_DATA: Record<string, { count: number; minutes: number }> = {
    '정형외과': { count: 3, minutes: 30 },
    '재활의학과': { count: 2, minutes: 20 },
    '김철수': { count: 1, minutes: 10 },
    '박재범': { count: 2, minutes: 20 },
    '이영희': { count: 1, minutes: 10 },
    '최성우': { count: 1, minutes: 10 }
};

interface CounterTableProps {
    filteredPatients: Patient[];
    columns: Column<Patient>[];
    selectedPatientId: string | null;
    setSelectedPatientId: (id: string | null) => void;
    setActiveReceptionPatient: (p: ActiveReceptionPatient | null) => void;
}

const CounterTable: React.FC<CounterTableProps> = ({
    filteredPatients,
    columns,
    selectedPatientId,
    setSelectedPatientId,
    setActiveReceptionPatient,
}) => {
    return (
        <Table
            columns={columns}
            data={filteredPatients}
            size="md"
            onRowClick={(row) => {
                setSelectedPatientId(row.id);
                setActiveReceptionPatient(null);
            }}
            rowClassName={(row) => selectedPatientId === row.id ? styles.selectedRow : ''}
            emptyMessage="조회된 환자가 없습니다."
        />
    );
};

export const Counter = () => {
    const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<'접수완료' | '진료중' | '수납대기' | '수납완료'>('접수완료');
    const [searchQuery, setSearchQuery] = useState('');

    const mainColumns = [
        { header: '환자명', key: 'name', width: '12%', render: (row: Patient) => <span className={styles.patientName}>{row.name}</span> },
        { header: '주민등록번호', key: 'personalNumber', width: '24%' },
        { header: '접수과', key: 'department', width: '16%' },
        { header: '담당의', key: 'doctor', width: '16%' },
        { header: '진료실', key: 'room', width: '16%' },
        { header: '접수시간', key: 'receptionTime', width: '16%' }
    ];

    const patientSearchColumns = [
        { header: '환자명', key: 'name', width: '22%', render: (row: { name: string }) => <span style={{ fontWeight: 600 }}>{row.name}</span> },
        { header: '주민등록번호', key: 'personalNumber', width: '42%' },
        { header: '연락처', key: 'phone', width: '36%' }
    ];

    const appointmentColumns = [
        { header: '예약 시간', key: 'time', width: '20%', render: (row: { time: string }) => <span style={{ fontWeight: 600, color: '#475569' }}>{row.time}</span> },
        { header: '환자명', key: 'name', width: '25%', render: (row: { name: string }) => <span style={{ fontWeight: 600 }}>{row.name}</span> },
        { header: '접수과', key: 'department', width: '25%' },
        { header: '담당의', key: 'doctor', width: '30%' }
    ];
    
    // 모달 활성 및 탭 관리 상태로 격상
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'환자 조회' | '예약 조회' | '신규 등록'>('환자 조회');

    // 모달 검색 및 목록 선택 관리 상태
    const [modalSearchQuery, setModalSearchQuery] = useState('');
    const [appointments, setAppointments] = useState(MOCK_APPOINTMENTS);

    // 예약 조회 필터 상태
    const [appointmentDeptFilter, setAppointmentDeptFilter] = useState('전체');
    const [appointmentTimeRange, setAppointmentTimeRange] = useState('전체');


    // 필터링된 예약 목록 계산
    const filteredAppointments = appointments.filter(app => {
        const nameMatch = app.name.includes(modalSearchQuery);
        const deptMatch = appointmentDeptFilter === '전체' || app.department === appointmentDeptFilter;
        
        let timeMatch = true;
        if (appointmentTimeRange !== '전체') {
            if (appointmentTimeRange === '오전') {
                timeMatch = app.time >= '09:00' && app.time <= '13:00';
            } else if (appointmentTimeRange === '오후') {
                timeMatch = app.time >= '13:00' && app.time <= '18:00';
            }
        }
        return nameMatch && deptMatch && timeMatch;
    });

    // 기존 환자 검색 목록 계산 (다중 조건 공백 필터링)
    const filteredExistingPatients = MOCK_EXISTING_PATIENTS.filter(p => {
        const query = modalSearchQuery.trim();
        if (!query) return true;
        const terms = query.split(/\s+/).filter(Boolean);
        return terms.every(term => {
            const cleanTerm = term.replace(/-/g, '');
            return (
                p.name.includes(term) ||
                p.birthDate.replace(/-/g, '').includes(cleanTerm) ||
                p.phone.includes(cleanTerm)
            );
        });
    });



    // 진료과 및 담당의 검색 필터 상태 추가
    const [deptFilter, setDeptFilter] = useState<string>('전체');
    const [docFilter, setDocFilter] = useState<string>('전체');

    // 현재 접수 진행 중인 임시 환자 정보 (우측 환자 선택 section에 정보가 노출됨)
    const [activeReceptionPatient, setActiveReceptionPatient] = useState<ActiveReceptionPatient | null>(null);


    // 선택된 환자 객체
    const selectedPatient = patients.find(p => p.id === selectedPatientId) || null;

    // 예상 대기시간 데이터 반환 헬퍼 (대기시간 분 및 예상 완료시각)
    const getWaitingTimeDataDummy = (key: string) => {
        const data = DUMMY_WAITING_DATA[key] || { count: 0, minutes: 0 };
        const minutes = data.minutes;
        const now = new Date();
        now.setMinutes(now.getMinutes() + minutes);
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        return { minutes, timeStr: `(${hh}:${mm})` };
    };

    // 수납 처리 실행
    const handlePayment = (id: string) => {
        setPatients(prev => 
            prev.map(p => p.id === id ? { ...p, status: '수납완료' as const } : p)
        );
        alert('수납이 완료되었습니다. 영수증이 출력 대기열에 추가되었습니다.');
    };



    // 서류 발급 실행
    const handleDocumentIssue = (name: string) => {
        alert(`${name} 환자의 증명서 및 처방전 발급 요청이 완료되었습니다.`);
    };

    // 접수 취소 실행 (진료대기 상태이면서 청구 금액이 0원일 때 활성화)
    const handleCancelReception = (id: string) => {
        if (window.confirm('접수를 취소하시겠습니까?')) {
            setPatients(prev => prev.filter(p => p.id !== id));
            setSelectedPatientId(null);
            alert('접수가 취소되었습니다.');
        }
    };

    // 2. 최종 접수 실행 및 목록에 반영
    const handleFinalizeReception = (dept: '정형외과' | '재활의학과', doctor: string) => {
        if (!activeReceptionPatient) return;

        const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
        const suffix = String(patients.length + 1).padStart(3, '0');
        const generatedId = `R${dateStr}${suffix}`;

        const selectedDocInfo = DOCTORS_BY_DEPT[dept].find(d => d.name === doctor) || DOCTORS_BY_DEPT[dept][0];

        const firstVisitFee = feeData.clinic_first_visit_fee;
        const returnVisitFee = feeData.clinic_return_visit_fee;
        const nightPremiumRate = feeData.clinic_night_premium;
        const childPremiumRate = feeData.clinic_child_premium;
        const proxyDiscountRate = feeData.clinic_proxy_discount;
        const checkupDiscountRate = feeData.clinic_checkup_discount;

        const baseFee = activeReceptionPatient.isNew ? firstVisitFee : returnVisitFee;

        // 야간/공휴일 가산 적용 (오후 18시 ~ 오전 9시 접수 시 가산)
        const currentHour = new Date().getHours();
        const isNight = currentHour >= 18 || currentHour < 9;
        let nightAdd = 0;
        if (isNight) {
            nightAdd = Math.round(baseFee * (nightPremiumRate / 100));
        }

        // 소아 가산 적용 (만 6세 미만)
        let childAdd = 0;
        if (activeReceptionPatient.birthDate) {
            const birthYear = parseInt(activeReceptionPatient.birthDate.split('-')[0], 10);
            const currentYear = new Date().getFullYear();
            const age = currentYear - birthYear;
            if (age < 6) {
                childAdd = Math.round(baseFee * (childPremiumRate / 100));
            }
        }

        // 감면 적용 (대리처방 / 검진 당일 진료)
        let discount = 0;
        const symptomText = activeReceptionPatient.symptom || '';
        if (symptomText.includes('대리')) {
            discount += Math.round(baseFee * (proxyDiscountRate / 100));
        }
        if (symptomText.includes('검진')) {
            discount += Math.round(baseFee * (checkupDiscountRate / 100));
        }

        // 최종 기본 진료비 계산 (가산 반영 및 감면 차감, 최소 0원 보장)
        const finalTreatmentFee = Math.max(0, baseFee + nightAdd + childAdd - discount);

        const newPatient: Patient = {
            id: generatedId,
            name: activeReceptionPatient.name,
            birthDate: activeReceptionPatient.birthDate,
            personalNumber: activeReceptionPatient.personalNumber,
            phone: activeReceptionPatient.phone,
            department: dept,
            doctor: selectedDocInfo.name,
            room: selectedDocInfo.room,
            receptionTime: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
            status: '진료대기',
            billingDetails: {
                treatmentFee: finalTreatmentFee,
                radiologyFee: 0,
                labFee: 0,
                prescriptionFee: 3000,
                therapyFee: 0
            },
            postcode: activeReceptionPatient.postcode,
            address: activeReceptionPatient.address,
            guardianName: activeReceptionPatient.guardianName,
            emergencyPhone: activeReceptionPatient.emergencyPhone
        };

        setPatients(prev => [newPatient, ...prev]);

        // 예약 환자로부터 전환된 경우 예약 목록에서 지움
        if (activeReceptionPatient.appointmentTime) {
            setAppointments(prev => prev.filter(a => a.name !== activeReceptionPatient.name));
        }

        alert(`${newPatient.name} 환자의 접수가 정상 완료되었습니다.`);

        setSelectedPatientId(newPatient.id);
        setActiveReceptionPatient(null);
    };

    // 진료 시작 전이
    const handleStartTreatment = (id: string) => {
        setPatients(prev => 
            prev.map(p => p.id === id ? { ...p, status: '진료중' as const } : p)
        );
        alert('진료가 시작되었습니다.');
    };

    // 진료 완료 전이 및 수납금액 모사 생성
    const handleCompleteTreatment = (id: string) => {
        setPatients(prev => 
            prev.map(p => {
                if (p.id === id) {
                    const treatmentFee = p.department === '정형외과' ? 12000 : 9500;
                    const prescriptionFee = 3000;
                    const radiologyFee = Math.random() > 0.5 ? 25000 : 0;
                    const therapyFee = p.department === '재활의학과' && Math.random() > 0.3 ? 15000 : 0;
                    return {
                         ...p,
                         status: '수납대기' as const,
                         billingDetails: {
                             treatmentFee,
                             radiologyFee,
                             labFee: 0,
                             prescriptionFee,
                             therapyFee
                         }
                    };
                }
                return p;
            })
        );
        alert('진료가 완료되어 수납 대기 상태로 전환되었습니다.');
    };

    // 필터 및 검색 적용 환자 목록
    const filteredPatients = patients.filter(p => {
        const matchesStatus = 
            statusFilter === '접수완료' ? p.status === '진료대기' :
            statusFilter === '진료중' ? p.status === '진료중' :
            p.status === statusFilter;

        const cleanQuery = searchQuery.replace(/-/g, '').trim();
        const matchesQuery = 
            p.name.includes(searchQuery) || 
            p.personalNumber.replace(/-/g, '').slice(0, 6).includes(cleanQuery);
        const matchesDept = deptFilter === '전체' || p.department === deptFilter;
        const matchesDoc = docFilter === '전체' || p.doctor === docFilter;
        
        return matchesStatus && matchesQuery && matchesDept && matchesDoc;
    });

    return (
        <div className={styles.billingContainer}>
            {/* Left Section: Patients List Card */}
            <section className={styles.listSection}>
                <div className={styles.dropdownFilterRow}>
                    <div className={styles.filterSelectGroup}>
                        <Select
                            value={deptFilter}
                            onChange={(e) => {
                                setDeptFilter(e.target.value);
                                setDocFilter('전체');
                            }}
                            size="sm"
                            color="green"
                        >
                            <option value="전체">전체 접수과</option>
                            {DEPARTMENTS.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </Select>
                    </div>
                    <div className={styles.filterSelectGroup}>
                        <Select
                            value={docFilter}
                            onChange={(e) => setDocFilter(e.target.value)}
                            size="sm"
                            color="green"
                        >
                            <option value="전체">전체 담당의</option>
                            {(deptFilter === '전체' 
                                ? Object.values(DOCTORS_BY_DEPT).flat() 
                                : DOCTORS_BY_DEPT[deptFilter as keyof typeof DOCTORS_BY_DEPT] || []
                            ).map(doc => (
                                <option key={doc.name} value={doc.name}>{doc.name}</option>
                            ))}
                        </Select>
                    </div>
                </div>

                <div className={styles.searchBar}>
                    <Input
                        type="text"
                        size="sm"
                        placeholder="환자명 또는 생년월일 검색 (공백 구분)..."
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

                <Tabs activeTab={statusFilter} onChange={(v) => setStatusFilter(v as '접수완료' | '진료중' | '수납대기' | '수납완료')}>
                    <Tabs.List>
                        <Tabs.Tab value="접수완료">접수완료</Tabs.Tab>
                        <Tabs.Tab value="진료중">진료중</Tabs.Tab>
                        <Tabs.Tab value="수납대기">수납대기</Tabs.Tab>
                        <Tabs.Tab value="수납완료">수납완료</Tabs.Tab>
                    </Tabs.List>
                </Tabs>

                <Tabs activeTab={statusFilter} onChange={(v) => setStatusFilter(v as '접수완료' | '진료중' | '수납대기' | '수납완료')}>
                    <Tabs.Panel value="접수완료">
                        <CounterTable
                            filteredPatients={filteredPatients}
                            columns={mainColumns}
                            selectedPatientId={selectedPatientId}
                            setSelectedPatientId={setSelectedPatientId}
                            setActiveReceptionPatient={setActiveReceptionPatient}
                        />
                    </Tabs.Panel>
                    <Tabs.Panel value="진료중">
                        <CounterTable
                            filteredPatients={filteredPatients}
                            columns={mainColumns}
                            selectedPatientId={selectedPatientId}
                            setSelectedPatientId={setSelectedPatientId}
                            setActiveReceptionPatient={setActiveReceptionPatient}
                        />
                    </Tabs.Panel>
                    <Tabs.Panel value="수납대기">
                        <CounterTable
                            filteredPatients={filteredPatients}
                            columns={mainColumns}
                            selectedPatientId={selectedPatientId}
                            setSelectedPatientId={setSelectedPatientId}
                            setActiveReceptionPatient={setActiveReceptionPatient}
                        />
                    </Tabs.Panel>
                    <Tabs.Panel value="수납완료">
                        <CounterTable
                            filteredPatients={filteredPatients}
                            columns={mainColumns}
                            selectedPatientId={selectedPatientId}
                            setSelectedPatientId={setSelectedPatientId}
                            setActiveReceptionPatient={setActiveReceptionPatient}
                        />
                    </Tabs.Panel>
                </Tabs>
            </section>

            {/* Right Section: Details or Action Card */}
            <section className={styles.detailSection}>
                {selectedPatient ? (
                    <PatientDetailCard
                        selectedPatient={selectedPatient}
                        onClose={() => setSelectedPatientId(null)}
                        onPayment={handlePayment}
                        onDocumentIssue={handleDocumentIssue}
                        onCancelReception={handleCancelReception}
                        onStartTreatment={handleStartTreatment}
                        onCompleteTreatment={handleCompleteTreatment}
                    />
                ) : activeReceptionPatient ? (
                    <PatientReceptionCard
                        activeReceptionPatient={activeReceptionPatient}
                        onCancel={() => setActiveReceptionPatient(null)}
                        onRegister={handleFinalizeReception}
                        getWaitingTimeData={getWaitingTimeDataDummy}
                        waitingData={DUMMY_WAITING_DATA}
                    />
                ) : (
                    // 3. 환자 미선택 초기 상태
                    <div className={styles.emptyCard}>
                        <div className={styles.emptyContent}>
                            <div className={styles.emptyIconWrapper}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={styles.emptyIcon}>
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                            </div>
                            <p className={styles.emptyMessage}>선택된 환자가 없습니다.</p>
                            
                            <Button
                                color="green"
                                size="md"
                                onClick={() => {
                                    setIsModalOpen(true);
                                    setActiveTab('환자 조회');
                                    setModalSearchQuery('');
                                }}
                                leftIcon={
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.plusIcon}>
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                }
                            >
                                환자 접수
                            </Button>
                        </div>
                    </div>
                )}
            </section>

            {/* --- 접수 모달 팝업 --- */}
            {isModalOpen && (
                <Modal variant="tabbed" width="520px" height="570px" onClick={() => setIsModalOpen(false)}>


                    <Tabs activeTab={activeTab} onChange={setActiveTab} variant="modal">
                        <Modal.Header>
                            <Tabs.List>
                                <Tabs.Tab value="환자 조회">환자 조회</Tabs.Tab>
                                <Tabs.Tab value="예약 조회">예약 조회</Tabs.Tab>
                                <Tabs.Tab value="신규 등록">신규 등록</Tabs.Tab>
                            </Tabs.List>
                            <Modal.CloseBtn onClick={() => setIsModalOpen(false)} />
                        </Modal.Header>

                        <Modal.Content>
                            <Tabs.Panel value="환자 조회">
                                <div className={styles.tabContentPanel}>
                                    <div className={styles.modalSearchRow}>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="환자명 또는 생년월일 또는 연락처 검색"
                                            value={modalSearchQuery}
                                            onChange={(e) => setModalSearchQuery(e.target.value)}
                                        />
                                    </div>


                                    <Table
                                        columns={patientSearchColumns}
                                        data={filteredExistingPatients}
                                        size="sm"
                                        onRowClick={(row) => {
                                            setActiveReceptionPatient({
                                                name: row.name,
                                                birthDate: row.birthDate,
                                                personalNumber: row.personalNumber,
                                                phone: row.phone,
                                                isNew: false
                                            });
                                            setSelectedPatientId(null);
                                            setIsModalOpen(false);
                                        }}
                                        emptyMessage="검색 결과가 없습니다."
                                    />
                                </div>
                            </Tabs.Panel>

                            <Tabs.Panel value="예약 조회">
                                <div className={styles.tabContentPanel}>
                                    <div className={styles.modalFilterContainer}>
                                        <div className={styles.modalFilterRow}>
                                            <div className={styles.modalFilterSelect}>
                                                <Select
                                                    value={appointmentDeptFilter}
                                                    onChange={(e) => setAppointmentDeptFilter(e.target.value)}
                                                    size="sm"
                                                >
                                                    <option value="전체">접수과: 전체</option>
                                                    <option value="정형외과">정형외과</option>
                                                    <option value="재활의학과">재활의학과</option>
                                                </Select>
                                            </div>
                                            <div className={styles.modalFilterSelect}>
                                                <Select
                                                    value={appointmentTimeRange}
                                                    onChange={(e) => setAppointmentTimeRange(e.target.value)}
                                                    size="sm"
                                                >
                                                    <option value="전체">시간: 전체</option>
                                                    <option value="오전">오전 (09:00 ~ 13:00)</option>
                                                    <option value="오후">오후 (13:00 ~ 18:00)</option>
                                                </Select>
                                            </div>

                                        </div>
                                        <div className={styles.modalSearchRow}>
                                            <Input
                                                type="text"
                                                size="sm"
                                                placeholder="예약 환자명 검색..."
                                                value={modalSearchQuery}
                                                onChange={(e) => setModalSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <Table
                                        columns={appointmentColumns}
                                        data={filteredAppointments}
                                        size="sm"
                                        onRowClick={(row) => {
                                            setActiveReceptionPatient({
                                                name: row.name,
                                                birthDate: row.birthDate,
                                                personalNumber: `${row.birthDate.replace(/-/g, '').slice(2)}-1******`,
                                                phone: row.phone,
                                                isNew: false,
                                                appointmentTime: row.time
                                            });
                                            setSelectedPatientId(null);
                                            setIsModalOpen(false);
                                        }}
                                        emptyMessage="조건에 부합하는 예약 건이 없습니다."
                                    />
                                </div>
                            </Tabs.Panel>

                            <Tabs.Panel value="신규 등록">
                                <NewPatientRegistrationForm
                                    onComplete={(patient) => {
                                        setActiveReceptionPatient(patient);
                                        setSelectedPatientId(null);
                                        setIsModalOpen(false);
                                    }}
                                />
                            </Tabs.Panel>
                        </Modal.Content>
                    </Tabs>
                </Modal>
            )}
        </div>
    );
};
