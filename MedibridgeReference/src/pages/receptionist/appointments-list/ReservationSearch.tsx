import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './ReservationSearch.module.css';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { DateRangeInput } from './components/DateRangeInput';
import { Dropdown } from '../../../components/Dropdown';
import { Modal } from '../../../components/Modal';
import { InfoField } from '../../../components/InfoField';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';

interface Reservation {
    id: string;
    patientName: string;
    personalNumber: string;
    phone: string;
    dept: '내과' | '정형외과' | '물리치료' | '도수치료';
    doctorName: string;
    date: string; // YYYY.MM.DD
    time: string; // HH:MM
    status: '예약완료' | '내원완료' | '예약취소';
}

const DEPT_DOCTORS: Record<string, string[]> = {
    '내과': ['김종현', '이미라'],
    '정형외과': ['김정형'],
    '물리치료': ['최관절', '박물리'],
    '도수치료': ['강도수']
};

const INITIAL_RESERVATIONS: Reservation[] = [
    { id: 'R001', patientName: '한소망', personalNumber: '930120-2******', phone: '010-2222-8888', dept: '내과', doctorName: '김종현', date: '2026.06.16', time: '10:00', status: '예약완료' },
    { id: 'R002', patientName: '윤하늘', personalNumber: '870515-2******', phone: '010-3333-9999', dept: '내과', doctorName: '이미라', date: '2026.06.17', time: '14:30', status: '내원완료' },
    { id: 'R003', patientName: '임바다', personalNumber: '000909-3******', phone: '010-4444-0000', dept: '정형외과', doctorName: '김정형', date: '2026.06.18', time: '11:00', status: '예약완료' },
    { id: 'R004', patientName: '김도형', personalNumber: '851123-1******', phone: '010-3492-9182', dept: '물리치료', doctorName: '최관절', date: '2026.06.16', time: '15:00', status: '내원완료' },
    { id: 'R005', patientName: '박서아', personalNumber: '920704-2******', phone: '010-8821-4432', dept: '도수치료', doctorName: '강도수', date: '2026.06.20', time: '09:30', status: '예약완료' },
    { id: 'R006', patientName: '이민우', personalNumber: '740315-1******', phone: '010-4491-0021', dept: '물리치료', doctorName: '박물리', date: '2026.06.19', time: '16:00', status: '예약취소' },
    { id: 'R007', patientName: '최예린', personalNumber: '151009-4******', phone: '010-9092-1244', dept: '내과', doctorName: '김종현', date: '2026.06.16', time: '10:30', status: '내원완료' },
    { id: 'R008', patientName: '강건우', personalNumber: '981201-1******', phone: '010-7788-9900', dept: '정형외과', doctorName: '김정형', date: '2026.06.15', time: '13:30', status: '내원완료' },
    { id: 'R009', patientName: '송지효', personalNumber: '910304-2******', phone: '010-1111-2222', dept: '내과', doctorName: '이미라', date: '2026.06.17', time: '09:30', status: '예약완료' },
    { id: 'R010', patientName: '정우성', personalNumber: '730422-1******', phone: '010-5555-6666', dept: '도수치료', doctorName: '강도수', date: '2026.06.16', time: '16:30', status: '예약취소' }
];

export const ReservationSearch = () => {
    const navigate = useNavigate();
    const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);
    
    // 필터링 상태
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [timeRange, setTimeRange] = useState('전체');
    const [deptFilter, setDeptFilter] = useState('전체');
    const [docFilter, setDocFilter] = useState('전체');
    const [searchQuery, setSearchQuery] = useState('');

    const [statusFilter, setStatusFilter] = useState('예약완료');

    // 다중 선택 상태 (체크박스 제어용)
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // 상세 보기 모달 상태
    const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
    const [isDeleteToggled, setIsDeleteToggled] = useState(false);

    // 단일 예약 삭제 처리
    const handleDelete = (id: string) => {
        if (window.confirm('정말 이 예약을 삭제하시겠습니까?')) {
            setReservations(prev => prev.filter(res => res.id !== id));
            setSelectedRes(null);
            alert('예약이 삭제되었습니다.');
        }
    };

    // 일괄 액션 핸들러
    const handleWebSend = () => {
        if (selectedIds.length === 0) {
            alert('선택된 예약이 없습니다.');
            return;
        }
        alert(`선택된 ${selectedIds.length}건의 예약에 대해 web 발신 메시지를 전송합니다.`);
    };

    const handleBulkCancel = () => {
        if (selectedIds.length === 0) {
            alert('선택된 예약이 없습니다.');
            return;
        }
        if (window.confirm(`선택된 ${selectedIds.length}건의 예약을 일괄 취소하시겠습니까?`)) {
            setReservations(prev => 
                prev.map(res => 
                    selectedIds.includes(res.id) 
                        ? { ...res, status: '예약취소' as const } 
                        : res
                )
            );
            setSelectedIds([]); // 선택 해제
            alert('일괄 취소가 완료되었습니다.');
        }
    };

    // 필터 초기화
    const handleResetFilters = () => {
        setStartDate('');
        setEndDate('');
        setTimeRange('전체');
        setDeptFilter('전체');
        setDocFilter('전체');
        setSearchQuery('');
        setStatusFilter('전체');
        setSelectedIds([]);
    };

    // 실시간 필터링 적용된 목록
    const filteredReservations = reservations.filter(res => {
        // 1. 기간 필터링
        if (startDate) {
            const rDate = res.date.replace(/\./g, '-');
            if (rDate < startDate) return false;
        }
        if (endDate) {
            const rDate = res.date.replace(/\./g, '-');
            if (rDate > endDate) return false;
        }

        // 2. 예약 시간 필터링 (오전: 09:00 ~ 13:00 / 오후: 13:00 ~ 18:00)
        if (timeRange !== '전체') {
            if (timeRange === '오전') {
                if (res.time > '13:00') return false;
            } else if (timeRange === '오후') {
                if (res.time < '13:00') return false;
            }
        }

        // 3. 접수과 필터링
        if (deptFilter !== '전체' && res.dept !== deptFilter) return false;

        // 4. 담당의 필터링
        if (docFilter !== '전체' && res.doctorName !== docFilter) return false;

        // 5. 검색어 필터링 (환자명, 주민번호, 연락처)
        if (searchQuery.trim()) {
            const query = searchQuery.trim().toLowerCase();
            const matchesQuery = 
                res.patientName.toLowerCase().includes(query) ||
                res.personalNumber.replace(/-/g, '').includes(query) ||
                res.phone.replace(/-/g, '').includes(query);
            if (!matchesQuery) return false;
        }

        // 6. 예약 상태 필터링
        if (statusFilter !== '전체' && res.status !== statusFilter) return false;

        return true;
    });

    // 다중 선택 이벤트 핸들러
    const isAllSelected = filteredReservations.length > 0 && selectedIds.length === filteredReservations.length;
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(filteredReservations.map(r => r.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectRow = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    };

    // 테이블 컬럼 정의
    const columns = [
        {
            header: (
                <input 
                    type="checkbox" 
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className={styles.checkbox}
                />
            ),
            key: 'checkbox',
            width: '4%',
            render: (row: Reservation) => (
                <input 
                    type="checkbox" 
                    checked={selectedIds.includes(row.id)}
                    onChange={(e) => handleSelectRow(row.id, e.target.checked)}
                    onClick={(e) => e.stopPropagation()} // 행 클릭 동작 방지
                    className={styles.checkbox}
                />
            )
        },
        { 
            header: '예약 일자', 
            key: 'date', 
            width: '11%', 
            render: (row: Reservation) => <span className={styles.dateText}>{row.date}</span> 
        },
        { 
            header: '예약 시간', 
            key: 'time', 
            width: '9%', 
            render: (row: Reservation) => <span className={styles.normalTimeText}>{row.time}</span> 
        },
        { 
            header: '환자명', 
            key: 'patientName', 
            width: '9%', 
            render: (row: Reservation) => <span className={styles.patientName}>{row.patientName}</span> 
        },
        { header: '주민등록번호', key: 'personalNumber', width: '14%' },
        { header: '연락처', key: 'phone', width: '14%' },
        { header: '접수과', key: 'dept', width: '11%' },
        { header: '담당의', key: 'doctorName', width: '9%' },
        { 
            header: (
                <Dropdown
                    align="left"
                    color="green"
                    trigger={(isOpen) => (
                        <button 
                            type="button"
                            className={styles.statusDropdownBtn}
                        >
                            <span className={statusFilter !== '전체' ? styles.statusFilterTextActive : ''}>
                                {statusFilter === '전체' ? '예약 상태' : statusFilter}
                            </span>
                            <svg className={`${styles.dropdownSvg} ${isOpen ? styles.isOpen : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    )}
                >
                    {['전체', '예약완료', '내원완료', '예약취소'].map((status) => (
                        <div 
                            key={status}
                            className={statusFilter === status ? 'active' : ''} 
                            onClick={() => {
                                setStatusFilter(status);
                                setSelectedIds([]);
                            }}
                        >
                            {status}
                        </div>
                    ))}
                </Dropdown>
            ),
            key: 'status', 
            width: '11%', 
            render: (row: Reservation) => {
                let dotClass = styles.statusDot;
                if (row.status === '예약완료') dotClass += ` ${styles.statusDotGreen}`;
                else if (row.status === '내원완료') dotClass += ` ${styles.statusDotBlue}`;
                else if (row.status === '예약취소') dotClass += ` ${styles.statusDotRed}`;

                return (
                    <span className={styles.statusDotWrapper}>
                        <span className={dotClass} />
                        <span className={styles.statusText}>{row.status}</span>
                    </span>
                );
            } 
        },
        {
            header: '상세보기',
            key: 'details',
            width: '8%',
            align: 'center' as const,
            render: (row: Reservation) => (
                <Button 
                    size="xs" 
                    color="blue" 
                    variant="outline"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsDeleteToggled(false);
                        setSelectedRes(row);
                    }}
                >
                    상세보기
                </Button>
            )
        }
    ];

    return (
        <div className={styles.reservationListContainer}>
            <div className={styles.mainCard}>
                {/* 필터 영역 */}
                <div className={styles.filterSection}>
                    <div className={styles.compactFilterRow}>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel}>기간</span>
                            <DateRangeInput
                                startDate={startDate}
                                endDate={endDate}
                                onRangeChange={(start, end) => {
                                    setStartDate(start);
                                    setEndDate(end);
                                    setSelectedIds([]);
                                }}
                            />
                        </div>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel}>예약시간</span>
                            <Select
                                value={timeRange}
                                onChange={(e) => {
                                    setTimeRange(e.target.value);
                                    setSelectedIds([]);
                                }}
                                size="sm"
                            >
                                <option value="전체">전체 시간</option>
                                <option value="오전">오전 (09:00~13:00)</option>
                                <option value="오후">오후 (13:00~18:00)</option>
                            </Select>
                        </div>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel}>접수과</span>
                            <Select
                                value={deptFilter}
                                onChange={(e) => {
                                    setDeptFilter(e.target.value);
                                    setDocFilter('전체');
                                    setSelectedIds([]);
                                }}
                                size="sm"
                            >
                                <option value="전체">전체</option>
                                {Object.keys(DEPT_DOCTORS).map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </Select>
                        </div>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel}>담당의</span>
                            <Select
                                value={docFilter}
                                onChange={(e) => {
                                    setDocFilter(e.target.value);
                                    setSelectedIds([]);
                                }}
                                size="sm"
                            >
                                <option value="전체">전체</option>
                                {(DEPT_DOCTORS[deptFilter] || []).map(doc => (
                                    <option key={doc} value={doc}>{doc}</option>
                                ))}
                            </Select>
                        </div>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel}>통합 검색</span>
                            <Input
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSelectedIds([]);
                                }}
                                placeholder="환자명/주민번호/연락처"
                                size="sm"
                            />
                        </div>
                        <div className={styles.filterItem}>
                            <span className={styles.filterLabel} style={{ visibility: 'hidden' }}>초기화</span>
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

                {/* 테이블 상단 툴바 영역 */}
                <div className={styles.tableToolbar}>
                    <div className={styles.selectionInfo}>
                        선택된 개수 <span className={styles.highlightCount}>{selectedIds.length}</span> / <span className={styles.totalCount}>{filteredReservations.length}</span>
                    </div>
                    <div className={styles.actionButtons}>
                        <Button 
                            variant="outline" 
                            color="indigo" 
                            size="xs"
                            onClick={handleWebSend}
                        >
                            web 발신
                        </Button>
                        <Button 
                            variant="outline" 
                            color="slate" 
                            size="xs"
                            onClick={handleBulkCancel}
                        >
                            일괄 예약 취소
                        </Button>
                    </div>
                </div>

                {/* 테이블 영역 */}
                <div className={styles.tableSection}>
                    <Table
                        columns={columns}
                        data={filteredReservations}
                        size="md"
                        emptyMessage="조회 조건에 부합하는 예약 건이 없습니다."
                    />
                </div>
            </div>

            {/* 예약 상세 모달 */}
            {selectedRes && (
                <Modal width="480px" height="auto" onClick={() => setSelectedRes(null)}>
                    <Modal.Header style={{ marginBottom: '30px' }}>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                            예약 상세 정보
                        </span>
                        <Modal.CloseBtn onClick={() => setSelectedRes(null)} />
                    </Modal.Header>
                    <Modal.Content>
                        <FormGroup size="md">
                            <FormRow columns={2}>
                                <InfoField label="예약 번호" value={selectedRes.id} />
                                <InfoField 
                                    label="예약 상태" 
                                    value={
                                        <span className={
                                            selectedRes.status === '예약완료' ? styles.statusTextGreen :
                                            selectedRes.status === '내원완료' ? styles.statusTextBlue :
                                            styles.statusTextRed
                                        } style={{ fontWeight: 600 }}>
                                            {selectedRes.status}
                                        </span>
                                    } 
                                />
                            </FormRow>
                            <FormRow columns={2}>
                                <InfoField label="환자명" value={selectedRes.patientName} />
                                <InfoField label="주민등록번호" value={selectedRes.personalNumber} />
                            </FormRow>
                            <FormRow columns={2}>
                                <InfoField label="연락처" value={selectedRes.phone} />
                                <InfoField label="접수과" value={selectedRes.dept} />
                            </FormRow>
                            <FormRow columns={2}>
                                <InfoField label="담당의" value={selectedRes.doctorName} />
                                <InfoField label="예약 일시" value={`${selectedRes.date} ${selectedRes.time}`} />
                            </FormRow>
                        </FormGroup>

                        <div className={styles.modalFooter}>
                            <Button 
                                color="blue" 
                                size="md" 
                                onClick={() => {
                                    navigate(`/receptionist/reservation-add-change?id=${selectedRes.id}`);
                                    setSelectedRes(null);
                                }} 
                                fullWidth
                            >
                                변경
                            </Button>
                        </div>

                        {/* 고급 설정 및 삭제 영역 */}
                        <div className={styles.advancedToggleContainer}>
                            <span 
                                className={styles.advancedToggleBtn}
                                onClick={() => setIsDeleteToggled(!isDeleteToggled)}
                            >
                                {isDeleteToggled ? '고급 설정 숨기기' : '고급 설정'}
                            </span>
                        </div>

                        {isDeleteToggled && (
                            <div className={styles.deleteWarningArea}>
                                <Button
                                    type="button"
                                    color="red"
                                    size="sm"
                                    onClick={() => handleDelete(selectedRes.id)}
                                    fullWidth
                                >
                                    삭제하기
                                </Button>
                            </div>
                        )}
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};

