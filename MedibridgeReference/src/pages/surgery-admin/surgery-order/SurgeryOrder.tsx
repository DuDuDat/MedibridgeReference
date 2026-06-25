import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import styles from './SurgeryOrder.module.css';
import { Button } from '../../../components/Button';
import { Tabs } from '../../../components/Tabs';

// 의사 수술 오더 인터페이스
export interface SurgeryOrderData {
    id: string;
    patientId: string;
    patientName: string;
    surgeryCode: string;
    surgeryName: string;
    anesthesiaType: string;
    hopeDate: string;
    isUrgent: boolean;
    memo: string;
    status: '대기' | '예약완료' | '취소됨';
    createdAt: string;
    clinic: string;
    doctorName: string;
}

// 행정 수술 예약 확정 인터페이스
export interface SurgeryReservation {
    id: string;
    orderId: string;
    patientId: string;
    patientName: string;
    surgeryName: string;
    anesthesiaType: string;
    scheduledDate: string;  // 확정 수술일자 (YYYY-MM-DD)
    scheduledTime: string;  // 확정 수술시간 (HH:MM)
    surgeryRoom: string;    // 배정 수술실
    wardRoom: string;       // 배정 입원실/병상
    doctorName: string;     // 담당의
    adminMemo: string;      // 행정 특이사항
    status: '예약완료' | '수술중' | '완료';
    createdAt: string;
}

// 환자 마스터 정보 (나이/성별 매핑용)
const WAITING_PATIENTS_MASTER = [
    { id: 'PT001', name: '강태형', age: 34, gender: '남' },
    { id: 'PT002', name: '이유리', age: 38, gender: '여' },
    { id: 'PT003', name: '최민준', age: 30, gender: '남' },
    { id: 'PT004', name: '한지혜', age: 35, gender: '여' }
];

export const SurgeryOrder = () => {
    const {
        surgeryOrders,
        setSurgeryOrders,
        surgeryReservations,
        setSurgeryReservations
    } = useOutletContext<{
        surgeryOrders: SurgeryOrderData[];
        setSurgeryOrders: React.Dispatch<React.SetStateAction<SurgeryOrderData[]>>;
        surgeryReservations: SurgeryReservation[];
        setSurgeryReservations: React.Dispatch<React.SetStateAction<SurgeryReservation[]>>;
    }>();

    const orders = surgeryOrders;
    const reservations = surgeryReservations;

    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [filter, setFilter] = useState<'긴급' | '일반'>('긴급');

    // 배정 폼 상태
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('09:00');
    const [surgeryRoom, setSurgeryRoom] = useState('1수술실');
    const [wardRoom, setWardRoom] = useState('501호 1병상');
    const [adminMemo, setAdminMemo] = useState('');

    // 오늘 날짜 및 스케줄러 캘린더 생성에 사용할 기준 일자
    const SYSTEM_TODAY = new Date();

    // 선택된 오더 객체
    const selectedOrder = orders.find(o => o.id === selectedOrderId);

    // 날짜 포맷팅 헬퍼 (YYYY-MM-DD)
    function formatDateStr(date: Date): string {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    // 환자 나이/성별 문자열 획득 헬퍼
    const getPatientAgeGender = (patientId: string): string => {
        const match = WAITING_PATIENTS_MASTER.find(p => p.id === patientId);
        if (match) {
            return `${match.age}/${match.gender}`;
        }
        return '30/남'; // 기본 폴백값
    };

    // 오더 선택 핸들러
    const handleSelectOrder = (order: SurgeryOrderData) => {
        setSelectedOrderId(order.id);
        // 희망 수술일자를 디폴트 수술일자로 매핑
        setScheduledDate(order.hopeDate || '');
        setScheduledTime('09:00');
        setSurgeryRoom('1수술실');
        setWardRoom('501호 1병상');
        setAdminMemo('');
    };

    // 대시보드 통계 계산 (수술 오더 '대기' 상태 기준)
    const pendingCount = orders.filter(o => o.status === '대기').length;
    const urgentCount = orders.filter(o => o.status === '대기' && o.isUrgent).length;
    const generalCount = orders.filter(o => o.status === '대기' && !o.isUrgent).length;

    // 필터링 적용 (대기 중인 오더들을 대상으로 긴급/일반 분류)
    const getFilteredOrdersByValue = (val: '긴급' | '일반') => {
        return orders
            .filter(o => {
                if (o.status !== '대기') return false;
                if (val === '긴급') return o.isUrgent;
                return !o.isUrgent;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // 최신 생성일 우선 정렬
    };

    // 오늘 날짜로부터 14일 동안의 캘린더 슬롯 생성
    const generateSchedulerDays = () => {
        const days = [];
        for (let i = 0; i < 14; i++) {
            const date = new Date(SYSTEM_TODAY.getTime() + i * 24 * 60 * 60 * 1000);
            const dateStr = formatDateStr(date);
            
            // 해당 날짜에 이미 잡힌 수술 예약 개수 세기
            const count = reservations.filter(r => r.scheduledDate === dateStr && r.status !== '완료').length;
            
            days.push({
                date,
                dateStr,
                dayNum: date.getDate(),
                dayOfWeek: ['일', '월', '화', '수', '목', '금', '토'][date.getDay()],
                isToday: i === 0,
                reservationsCount: count
            });
        }
        return days;
    };

    const schedulerDays = generateSchedulerDays();

    // 배정 확정 핸들러
    const handleAssignConfirm = () => {
        if (!selectedOrder) return;
        if (!scheduledDate) {
            alert('확정 수술일자를 선택해 주세요.');
            return;
        }
        if (!scheduledTime) {
            alert('확정 수술시간을 입력해 주세요.');
            return;
        }

        // 1. doctor_surgery_orders 내 해당 오더의 상태를 '예약완료'로 변경
        const updatedOrders = orders.map(o => {
            if (o.id === selectedOrder.id) {
                return { ...o, status: '예약완료' as const };
            }
            return o;
        });
        setSurgeryOrders(updatedOrders);

        // 2. surgery_reservations 에 신규 예약 정보 추가
        const now = new Date();
        const newReservation: SurgeryReservation = {
            id: `SRV${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}${Math.floor(Math.random() * 1000)}`,
            orderId: selectedOrder.id,
            patientId: selectedOrder.patientId,
            patientName: selectedOrder.patientName,
            surgeryName: selectedOrder.surgeryName,
            anesthesiaType: selectedOrder.anesthesiaType,
            scheduledDate,
            scheduledTime,
            surgeryRoom,
            wardRoom,
            doctorName: selectedOrder.doctorName || '주치의',
            adminMemo,
            status: '예약완료',
            createdAt: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        };

        const updatedReservations = [newReservation, ...reservations];
        setSurgeryReservations(updatedReservations);

        alert('수술 및 병실 배정이 확정되었습니다.');

        // 폼 초기화 및 선택 해제
        setSelectedOrderId(null);
        setScheduledDate('');
        setScheduledTime('09:00');
        setSurgeryRoom('1수술실');
        setWardRoom('501호 1병상');
        setAdminMemo('');
    };

    // 오더 리스트 렌더러
    const renderOrderList = (targetFilter: '긴급' | '일반') => {
        const list = getFilteredOrdersByValue(targetFilter);
        if (list.length === 0) {
            return (
                <div className={styles.emptyDetail} style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', margin: '12px 0' }}>
                    <p className={styles.emptyDetailText}>대기 중인 {targetFilter} 오더가 없습니다.</p>
                </div>
            );
        }

        return list.map(order => {
            const isUrgent = order.isUrgent;
            const patientChipStyle = isUrgent 
                ? { background: '#ffe4e6', color: '#e11d48', borderColor: '#fecdd3' }
                : { background: '#eff6ff', color: '#1e3a8a', borderColor: '#bfdbfe' };
            const patientIconColor = isUrgent ? '#e11d48' : '#1e3a8a';

            return (
                <div
                    key={order.id}
                    className={`
                        ${styles.orderCard}
                        ${selectedOrderId === order.id ? styles.orderCardActive : ''}
                        ${isUrgent ? styles.orderCardUrgent : ''}
                    `.trim()}
                    onClick={() => handleSelectOrder(order)}
                >
                    {/* 1. 상단 칩 정렬 영역 (환자 정보 칩, 희망일 칩, 마취 칩, 요청일 칩, 진료실 칩, 의사 칩) */}
                    <div className={styles.metaRow}>
                        <span className={styles.metaChip} style={patientChipStyle}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: patientIconColor }}>
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            {order.patientName} ({getPatientAgeGender(order.patientId)})
                        </span>
                        <span className={styles.metaChip}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            희망일: {order.hopeDate}
                        </span>
                        <span className={styles.metaChip}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M4.5 16.5c-1.5 1.26-2 3.44-1 4.5s3.24.5 4.5-1L20.5 7.5a3.18 3.18 0 0 0 0-4.5 3.18 3.18 0 0 0-4.5 0L4.5 16.5Z" />
                                <path d="m14 6 4 4" />
                            </svg>
                            마취: {order.anesthesiaType}
                        </span>
                        <span className={styles.metaChip}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                            요청: {order.createdAt}
                        </span>
                        <span className={styles.metaChip}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5" />
                            </svg>
                            진료실: {order.clinic}
                        </span>
                        <span className={styles.metaChip}>
                            <svg className={styles.chipIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            의사: {order.doctorName}
                        </span>
                    </div>

                    {/* 2. 본문 영역: 수술명 단독 굵게 노출 */}
                    <div className={styles.cardBody} style={{ marginTop: '4px' }}>
                        <div className={styles.surgeryName}>{order.surgeryName}</div>
                    </div>

                    {/* 3. 소견 메모 영역 */}
                    {order.memo && (
                        <div className={styles.cardMemo} style={{ marginTop: '2px' }}>
                            {order.memo}
                        </div>
                    )}
                </div>
            );
        });
    };

    return (
        <div className={styles.container}>
            {/* 좌측 패널: 통계 대시보드, 통합 오더 목록 카드 */}
            <div className={styles.leftPanel}>
                {/* 대시보드 요약 */}
                <div className={styles.summaryContainer}>
                    <div className={styles.summaryCard}>
                        <div className={`${styles.summaryIconWrapper} ${styles.iconTotal}`}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                        </div>
                        <div className={styles.summaryInfo}>
                            <span className={styles.summaryLabel}>대기 오더</span>
                            <span className={styles.summaryValue}>{pendingCount}건</span>
                        </div>
                    </div>
                    <div className={styles.summaryCard}>
                        <div className={`${styles.summaryIconWrapper} ${styles.iconUrgent}`}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                        </div>
                        <div className={styles.summaryInfo}>
                            <span className={styles.summaryLabel}>긴급 수술</span>
                            <span className={styles.summaryValue}>{urgentCount}건</span>
                        </div>
                    </div>
                    <div className={styles.summaryCard}>
                        <div className={`${styles.summaryIconWrapper} ${styles.iconPending}`}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                        </div>
                        <div className={styles.summaryInfo}>
                            <span className={styles.summaryLabel}>일반 수술</span>
                            <span className={styles.summaryValue}>{generalCount}건</span>
                        </div>
                    </div>
                </div>

                {/* 📦 탭과 목록이 하나로 내장된 단일 카드 컨테이너 */}
                <div className={styles.listCard}>
                    <Tabs color="blue" activeTab={filter} onChange={(val) => setFilter(val as '긴급' | '일반')}>
                        <Tabs.List>
                            <Tabs.Tab value="긴급">긴급 수술 ({urgentCount}건)</Tabs.Tab>
                            <Tabs.Tab value="일반">일반 수술 ({generalCount}건)</Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value="긴급">
                            <div className={styles.listScrollArea}>
                                {renderOrderList('긴급')}
                            </div>
                        </Tabs.Panel>
                        <Tabs.Panel value="일반">
                            <div className={styles.listScrollArea}>
                                {renderOrderList('일반')}
                            </div>
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </div>

            {/* 우측 패널: 상세 배정 폼 및 스케줄러 캘린더 */}
            <div className={styles.rightPanel}>
                {!selectedOrder ? (
                    <div className={styles.detailCard} style={{ justifyContent: 'center' }}>
                        <div className={styles.emptyDetail}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyDetailIcon}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            <p className={styles.emptyDetailText}>좌측 목록에서 배정할 수술 오더를 선택하세요.</p>
                        </div>
                    </div>
                ) : (
                    <div className={styles.detailCard}>
                        {/* 상세 헤더 */}
                        <div className={styles.detailHeader}>
                            <h3 className={styles.detailTitle}>수술 및 입원 배정</h3>
                            <span className={styles.detailSub}>오더 ID: {selectedOrder.id}</span>
                        </div>

                        {/* 상세 본문 */}
                        <div className={styles.detailBody}>
                            {/* 환자 및 의사 요청 정보 요약 */}
                            <div>
                                <h4 className={styles.sectionTitle}>의사 요청 사항</h4>
                                <div className={styles.infoGrid}>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoKey}>환자명 (나이/성별)</span>
                                        <span className={styles.infoValue}>
                                            {selectedOrder.patientName} ({getPatientAgeGender(selectedOrder.patientId)})
                                        </span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoKey}>요청 수술명</span>
                                        <span className={styles.infoValue}>{selectedOrder.surgeryName}</span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoKey}>마취 구분</span>
                                        <span className={styles.infoValue}>{selectedOrder.anesthesiaType}</span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoKey}>희망 수술일자</span>
                                        <span className={styles.infoValue} style={{ color: '#1e3a8a', fontWeight: 700 }}>{selectedOrder.hopeDate}</span>
                                    </div>
                                    {selectedOrder.memo && (
                                        <div className={styles.infoRow} style={{ flexDirection: 'column', gap: '4px', marginTop: '6px', borderTop: '1px solid #f1f5f9', paddingTop: '6px' }}>
                                            <span className={styles.infoKey}>의사 소견 / 메모</span>
                                            <span style={{ fontSize: '13px', color: '#475569', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{selectedOrder.memo}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 📅 수술 예약 현황 스케줄러 캘린더 */}
                            <div>
                                <h4 className={styles.sectionTitle}>수술 예약 현황 캘린더 (오늘 기준 14일)</h4>
                                <div className={styles.schedulerWrapper}>
                                    <div className={styles.schedulerTitleRow}>
                                        <span>날짜 선택 시 배정일이 자동 조율됩니다.</span>
                                        <span style={{ color: '#64748b' }}>* 예약 가능 현황</span>
                                    </div>
                                    
                                    <div className={styles.calendarGrid}>
                                        {/* 요일 헤더 */}
                                        {['일', '월', '화', '수', '목', '금', '토'].map((d, idx) => (
                                            <div key={idx} className={styles.dayHeader} style={{ color: d === '일' ? '#ef4444' : d === '토' ? '#3b82f6' : undefined }}>
                                                {d}
                                            </div>
                                        ))}

                                        {/* 날짜 셀 그리드 */}
                                        {schedulerDays.map(slot => {
                                            const isSelected = scheduledDate === slot.dateStr;
                                            const dayOfWeekNum = slot.date.getDay();
                                            const isSunday = dayOfWeekNum === 0;
                                            const isSaturday = dayOfWeekNum === 6;

                                            return (
                                                <div
                                                    key={slot.dateStr}
                                                    className={`
                                                        ${styles.dateCell}
                                                        ${isSelected ? styles.dateCellSelected : ''}
                                                    `.trim()}
                                                    onClick={() => setScheduledDate(slot.dateStr)}
                                                >
                                                    <span 
                                                        className={styles.dateNum}
                                                        style={{ color: isSelected ? '#ffffff' : isSunday ? '#ef4444' : isSaturday ? '#3b82f6' : undefined }}
                                                    >
                                                        {slot.dayNum}
                                                    </span>
                                                    <span className={styles.dateCount}>
                                                        {slot.reservationsCount > 0 ? `${slot.reservationsCount}건` : '0건'}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* 행정 배정 폼 */}
                            <div>
                                <h4 className={styles.sectionTitle}>자원 배정</h4>
                                
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* 확정 수술일시 */}
                                    <div className={styles.formGroup}>
                                        <label className={styles.formLabel}>선택된 수술일시</label>
                                        <div className={styles.formRow}>
                                            <input
                                                type="date"
                                                className={styles.input}
                                                value={scheduledDate}
                                                onChange={e => setScheduledDate(e.target.value)}
                                            />
                                            <input
                                                type="time"
                                                className={styles.input}
                                                value={scheduledTime}
                                                onChange={e => setScheduledTime(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* 배정 수술실 */}
                                    <div className={styles.formGroup}>
                                        <label className={styles.formLabel}>수술실 배정</label>
                                        <select
                                            className={styles.select}
                                            value={surgeryRoom}
                                            onChange={e => setSurgeryRoom(e.target.value)}
                                        >
                                            <option value="1수술실">제 1수술실</option>
                                            <option value="2수술실">제 2수술실</option>
                                            <option value="3수술실">제 3수술실</option>
                                        </select>
                                    </div>

                                    {/* 배정 입원실 */}
                                    <div className={styles.formGroup}>
                                        <label className={styles.formLabel}>입원 병상 배정</label>
                                        <select
                                            className={styles.select}
                                            value={wardRoom}
                                            onChange={e => setWardRoom(e.target.value)}
                                        >
                                            <option value="501호 1병상">501호 - 1병상</option>
                                            <option value="501호 2병상">501호 - 2병상</option>
                                            <option value="502호 1병상">502호 - 1병상</option>
                                            <option value="502호 2병상">502호 - 2병상</option>
                                            <option value="503호 1병상">503호 - 1병상</option>
                                            <option value="당일 통원">당일 통원 (외래 수술)</option>
                                        </select>
                                    </div>

                                    {/* 행정 특이사항 메모 */}
                                    <div className={styles.formGroup}>
                                        <label className={styles.formLabel}>행정 메모</label>
                                        <textarea
                                            className={styles.textarea}
                                            placeholder="환자 선호 사항, 보호자 연락 등 행정 특이사항 기입"
                                            value={adminMemo}
                                            onChange={e => setAdminMemo(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 상세 하단 버튼 */}
                        {selectedOrder.status === '대기' && (
                            <div className={styles.detailFooter}>
                                <Button
                                    fullWidth
                                    color="indigo"
                                    onClick={handleAssignConfirm}
                                >
                                    수술 및 입원 배정 확정
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
