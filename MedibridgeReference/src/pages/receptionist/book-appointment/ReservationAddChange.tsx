import { useState } from 'react';
import styles from './ReservationAddChange.module.css';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { FormControl } from '../../../components/FormControl';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow, FormRowItem } from '../../../components/FormRow';
import { Tabs } from '../../../components/Tabs';
import { Table } from '../../../components/Table';
import { NewPatientRegistrationForm } from '../counter/components/NewPatientRegistrationForm';
import { SchedulerCalendar } from './components/SchedulerCalendar';
import { MOCK_APPOINTMENTS } from '../counter/receptionist.mock';


interface DoctorInfo {
    name: string;
    dept: '내과' | '정형외과' | '물리치료' | '도수치료';
    room: string;
}

// 시연용 환자 검색 Mock 데이터 (기존 예약 내역 추가)
interface DemoPatient {
    name: string;
    personalNumber: string;
    phone: string;
    existingDate: string;  // 기존 예약일
    existingTime: string;  // 기존 예약시간
}

const DEMO_PATIENTS: DemoPatient[] = [
    { name: '한소망', personalNumber: '930120-2******', phone: '010-2222-8888', existingDate: '2026.06.16', existingTime: '10:00' },
    { name: '윤하늘', personalNumber: '870515-2******', phone: '010-3333-9999', existingDate: '2026.06.17', existingTime: '14:30' },
    { name: '임바다', personalNumber: '000909-3******', phone: '010-4444-0000', existingDate: '2026.06.18', existingTime: '11:00' },
    { name: '김도형', personalNumber: '851123-1******', phone: '010-3492-9182', existingDate: '2026.06.15', existingTime: '15:00' },
    { name: '박서아', personalNumber: '920704-2******', phone: '010-8821-4432', existingDate: '2026.06.20', existingTime: '09:30' },
    { name: '이민우', personalNumber: '740315-1******', phone: '010-4491-0021', existingDate: '2026.06.19', existingTime: '16:00' },
    { name: '최예린', personalNumber: '151009-4******', phone: '010-9092-1244', existingDate: '2026.06.12', existingTime: '10:30' }
];

export const ReservationAddChange = () => {
    const patientSearchColumns = [
        { header: '환자명', key: 'name', width: '22%', render: (row: { name: string }) => <span style={{ fontWeight: 600 }}>{row.name}</span> },
        { header: '주민등록번호', key: 'personalNumber', width: '42%' },
        { header: '연락처', key: 'phone', width: '36%' }
    ];

    // 선택된 셀 및 선택된 시간 상태
    const [selectedCell, setSelectedCell] = useState<{
        doctor: DoctorInfo;
        dateStr: string;
    } | null>(null);
    const [timeMode, setTimeMode] = useState<'AM' | 'PM'>('AM');
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [registrationMode, setRegistrationMode] = useState<'new' | 'change'>('new');

    // 우측 폼 상태 관리
    const [patientName, setPatientName] = useState('');
    const [personalNumber, setPersonalNumber] = useState('');
    const [phone, setPhone] = useState('');
    const [existingDate, setExistingDate] = useState('');
    const [existingTime, setExistingTime] = useState('');
    
    // 환자 조회 가상 모달 상태
    const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
    const [modalSearchQuery, setModalSearchQuery] = useState('');
    const [modalActiveTab, setModalActiveTab] = useState<'환자 조회' | '신규 등록'>('환자 조회');

    // 예약 조회 모달 전용 상태들
    const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
    const [appointmentSearchQuery, setAppointmentSearchQuery] = useState('');
    const [appointmentDeptFilter, setAppointmentDeptFilter] = useState('전체');
    const [appointmentTimeRange, setAppointmentTimeRange] = useState('전체');

    const appointmentColumns = [
        { header: '예약 시간', key: 'time', width: '20%', render: (row: { time: string }) => <span style={{ fontWeight: 600, color: '#475569' }}>{row.time}</span> },
        { header: '환자명', key: 'name', width: '25%', render: (row: { name: string }) => <span style={{ fontWeight: 600 }}>{row.name}</span> },
        { header: '접수과', key: 'department', width: '25%' },
        { header: '담당의', key: 'doctor', width: '30%' }
    ];

    // 필터링된 예약 목록 계산
    const filteredAppointments = MOCK_APPOINTMENTS.filter(app => {
        const nameMatch = app.name.includes(appointmentSearchQuery);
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

    const handleSelectAppointmentPatient = (row: typeof MOCK_APPOINTMENTS[0]) => {
        setPatientName(row.name);
        const cleanBirth = row.birthDate.replace(/-/g, '');
        const yyMMdd = cleanBirth.slice(2);
        setPersonalNumber(`${yyMMdd}-1******`);
        setPhone(row.phone);
        setExistingDate('2026.06.16'); // Mock 상의 기준일
        setExistingTime(row.time);
        
        setIsReservationModalOpen(false);
        setAppointmentSearchQuery('');
    };

    // 필터 적용 의사 목록
    // 셀 클릭 핸들러
    const handleCellClick = (doctor: DoctorInfo, dateStr: string) => {
        setSelectedCell({ doctor, dateStr });
        setSelectedTime(null); // 다른 셀을 누르면 시간 초기화
    };

    // 폼 초기화 핸들러
    const handleReset = () => {
        setPatientName('');
        setPersonalNumber('');
        setPhone('');
        setExistingDate('');
        setExistingTime('');
        setSelectedCell(null);
        setSelectedTime(null);
    };

    // 가상 모달에서 환자 선택 시 폼 바인딩
    const handleSelectPatient = (patient: DemoPatient) => {
        setPatientName(patient.name);
        setPersonalNumber(patient.personalNumber);
        setPhone(patient.phone);
        setExistingDate(patient.existingDate);
        setExistingTime(patient.existingTime);
        setIsPatientModalOpen(false);
        setModalSearchQuery('');
    };

    // 제출 핸들러
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formattedNewDate = selectedCell ? selectedCell.dateStr.replace(/-/g, '.') : '';
        if (registrationMode === 'new') {
            alert(`[신규 예약 완료]\n환자명: ${patientName}\n의사: ${selectedCell?.doctor.name}\n일시: ${formattedNewDate} ${selectedTime}\n예약이 성공적으로 등록되었습니다.`);
        } else {
            alert(`[예약 변경 완료]\n환자명: ${patientName}\n기존 예약: ${existingDate} ${existingTime}\n변경 일시: ${formattedNewDate} ${selectedTime}\n예약 정보 변경이 정상 처리되었습니다.`);
        }
        handleReset();
    };

    // 시간 슬롯 생성
    const amSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
    const pmSlots = ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];
    const timeSlots = timeMode === 'AM' ? amSlots : pmSlots;

    // 모달 내 환자 검색 필터링
    const filteredDemoPatients = DEMO_PATIENTS.filter(p =>
        p.name.includes(modalSearchQuery) || p.phone.includes(modalSearchQuery)
    );

    // 날짜 포맷팅 YYYY.MM.DD
    const formattedNewDate = selectedCell ? selectedCell.dateStr.replace(/-/g, '.') : '날짜 선택 대기';

    return (
        <div className={styles.container}>
            {/* Left Section: 상단 타임테이블 & 하단 시간선택 */}
            <section className={styles.leftSection}>
                <SchedulerCalendar
                    selectedCell={selectedCell}
                    onCellClick={handleCellClick}
                    onClearSelection={() => {
                        setSelectedCell(null);
                        setSelectedTime(null);
                    }}
                />

                {/* 하단 진료 예약 시간 선택 카드 */}
                <div className={styles.leftSectionBottom}>
                    <div className={styles.bottomHeader}>
                        <div className={styles.timeTabs}>
                            <button
                                onClick={() => setTimeMode('AM')}
                                className={`${styles.timeTabBtn} ${timeMode === 'AM' ? styles.timeTabBtnActive : ''}`}
                            >
                                오전
                            </button>
                            <button
                                onClick={() => setTimeMode('PM')}
                                className={`${styles.timeTabBtn} ${timeMode === 'PM' ? styles.timeTabBtnActive : ''}`}
                            >
                                오후
                            </button>
                        </div>
                    </div>
                    <div className={styles.timeContentArea}>
                        {selectedCell ? (
                            <div className={styles.timeSlotGrid}>
                                {timeSlots.map((time) => {
                                    const isSelected = selectedTime === time;
                                    return (
                                        <button
                                            key={time}
                                            type="button"
                                            onClick={() => setSelectedTime(time)}
                                            className={`${styles.timeSlotBtn} ${isSelected ? styles.timeSlotBtnActive : ''}`}
                                        >
                                            {time}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className={styles.timePlaceholder}>
                                <span className={styles.timePlaceholderText}>진료 예약 시간 선택</span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Right Section: 환자 등록 탭 및 폼 영역 */}
            <section className={styles.rightSection}>
                <div className={styles.registrationTabs} role="tablist" aria-label="환자 등록 유형">
                    <button
                        id="new-registration-tab"
                        type="button"
                        role="tab"
                        aria-selected={registrationMode === 'new'}
                        aria-controls="registration-tab-panel"
                        className={`${styles.registrationTab} ${registrationMode === 'new' ? styles.registrationTabActive : ''}`}
                        onClick={() => {
                            setRegistrationMode('new');
                            handleReset();
                        }}
                    >
                        신규
                    </button>
                    <button
                        id="change-registration-tab"
                        type="button"
                        role="tab"
                        aria-selected={registrationMode === 'change'}
                        aria-controls="registration-tab-panel"
                        className={`${styles.registrationTab} ${registrationMode === 'change' ? styles.registrationTabActive : ''}`}
                        onClick={() => {
                            setRegistrationMode('change');
                            handleReset();
                        }}
                    >
                        변경
                    </button>
                </div>

                <div id="registration-tab-panel" className={styles.registrationTabPanel}>
                    <form onSubmit={handleSubmit} className={styles.appointmentForm}>
                        {/* 환자 선택 영역 (환자명 및 변경 버튼 - 전면 readOnly 수정 차단 적용) */}
                        <FormGroup size="md">
                            <FormControl label="환자명" required>
                                <FormRow layout="inline" align="center" gap="sm">
                                    <FormRowItem>
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="환자 선택 대기"
                                            value={patientName}
                                            required
                                            readOnly
                                        />
                                    </FormRowItem>
                                    <FormRowItem fixed>
                                        <Button
                                            type="button"
                                            onClick={() => {
                                                if (registrationMode === 'change') {
                                                    setIsReservationModalOpen(true);
                                                } else {
                                                    setIsPatientModalOpen(true);
                                                    setModalActiveTab('환자 조회');
                                                }
                                            }}
                                            variant="outline"
                                            color="gray"
                                            size="sm"
                                        >
                                            변경
                                        </Button>
                                    </FormRowItem>
                                </FormRow>
                            </FormControl>

                            {/* 주민등록번호 (전면 readOnly 수정 차단 적용) */}
                            <Input
                                label="주민등록번호"
                                type="text"
                                required
                                size="sm"
                                placeholder="환자 선택 대기"
                                value={personalNumber}
                                readOnly
                            />

                            <Input
                                label="연락처"
                                type="tel"
                                required
                                size="sm"
                                placeholder="환자 선택 대기"
                                value={phone}
                                readOnly
                            />
                        </FormGroup>

                        <div className={styles.formDivider} />

                        <FormGroup size="md">
                            <FormRow columns={2} gap="sm">
                                <Input
                                    label="접수과"
                                    type="text"
                                    size="sm"
                                    value={selectedCell ? selectedCell.doctor.dept : '의료진 선택 대기'}
                                    readOnly
                                />
                                <Input
                                    label="담당의"
                                    type="text"
                                    size="sm"
                                    value={selectedCell ? `${selectedCell.doctor.name} (${selectedCell.doctor.room})` : '의료진 선택 대기'}
                                    readOnly
                                />
                            </FormRow>

                            {/* 변경 탭일 때의 기존 예약 정보 필드 분기 구성 */}
                            {registrationMode === 'change' && (
                                <FormRow columns={2} gap="sm">
                                    <Input
                                        label="기존 예약"
                                        type="text"
                                        size="sm"
                                        value={existingDate ? existingDate : '환자 선택 대기'}
                                        readOnly
                                    />
                                    <Input
                                        label="기존 시간"
                                        type="text"
                                        size="sm"
                                        value={existingTime ? existingTime : '환자 선택 대기'}
                                        readOnly
                                    />
                                </FormRow>
                            )}

                            {/* 예약일자 & 예약시간 (자동 연동 - YYYY.MM.DD 포맷 및 변경 시에도 표시) */}
                            <FormRow columns={2} gap="sm">
                                <Input
                                    label="예약 일자"
                                    type="text"
                                    size="sm"
                                    value={formattedNewDate}
                                    readOnly
                                />
                                <Input
                                    label="예약 시간"
                                    type="text"
                                    size="sm"
                                    value={selectedTime ? selectedTime : '시간 선택 대기'}
                                    readOnly
                                />
                            </FormRow>
                        </FormGroup>

                        {/* 완료 버튼 */}
                        <Button
                            type="submit"
                            color="green"
                            size="md"
                            fullWidth
                            disabled={!patientName || !selectedCell || !selectedTime}
                        >
                            {registrationMode === 'new' ? '예약 등록' : '예약 변경'}
                        </Button>
                    </form>


                </div>
            </section>

            {/* --- 환자 조회 및 선택 모달 (탭형태) --- */}
            {isPatientModalOpen && (
                <Modal variant="tabbed" width="520px" height="570px" onClick={() => setIsPatientModalOpen(false)}>
                    <Tabs activeTab={modalActiveTab} onChange={(tab) => setModalActiveTab(tab as '환자 조회' | '신규 등록')} variant="modal">
                        <Modal.Header>
                            <Tabs.List>
                                <Tabs.Tab value="환자 조회">환자 조회</Tabs.Tab>
                                <Tabs.Tab value="신규 등록">신규 등록</Tabs.Tab>
                            </Tabs.List>
                            <Modal.CloseBtn onClick={() => setIsPatientModalOpen(false)} />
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
                                        data={filteredDemoPatients}
                                        size="sm"
                                        onRowClick={(row) => handleSelectPatient(row)}
                                        emptyMessage="검색 결과가 없습니다."
                                    />
                                </div>
                            </Tabs.Panel>

                            <Tabs.Panel value="신규 등록">
                                <NewPatientRegistrationForm
                                    onComplete={(newPatient) => {
                                        setPatientName(newPatient.name);
                                        setPersonalNumber(newPatient.personalNumber);
                                        setPhone(newPatient.phone);
                                        setExistingDate('');
                                        setExistingTime('');
                                        setIsPatientModalOpen(false);
                                        setModalSearchQuery('');
                                    }}
                                />
                            </Tabs.Panel>
                        </Modal.Content>
                    </Tabs>
                </Modal>
            )}

            {/* --- 예약 조회 모달 (변경 탭에서 환자 변경 클릭 시) --- */}
            {isReservationModalOpen && (
                <Modal width="520px" height="570px" onClick={() => setIsReservationModalOpen(false)}>
                    <Modal.Header>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>예약 조회</span>
                        <Modal.CloseBtn onClick={() => setIsReservationModalOpen(false)} />
                    </Modal.Header>
                    <Modal.Content>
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
                                        value={appointmentSearchQuery}
                                        onChange={(e) => setAppointmentSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>
                            <Table
                                columns={appointmentColumns}
                                data={filteredAppointments}
                                size="sm"
                                onRowClick={(row) => handleSelectAppointmentPatient(row)}
                                emptyMessage="조건에 부합하는 예약 건이 없습니다."
                            />
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
