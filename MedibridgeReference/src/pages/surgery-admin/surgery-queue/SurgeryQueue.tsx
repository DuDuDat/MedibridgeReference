import { useOutletContext } from 'react-router-dom';
import styles from './SurgeryQueue.module.css';

// 행정 수술 예약 확정 인터페이스 (SurgeryOrder.tsx와 일치)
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

// 의사 수술 오더 인터페이스 (동기화 롤백용)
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
}

export const SurgeryQueue = () => {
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

    const reservations = surgeryReservations;

    // 1. 수술 시작 처리
    const handleStartSurgery = (id: string) => {
        const updated = reservations.map(r => {
            if (r.id === id) {
                return { ...r, status: '수술중' as const };
            }
            return r;
        });
        setSurgeryReservations(updated);
    };

    // 2. 수술 완료 처리
    const handleCompleteSurgery = (id: string) => {
        const updated = reservations.map(r => {
            if (r.id === id) {
                return { ...r, status: '완료' as const };
            }
            return r;
        });
        setSurgeryReservations(updated);
    };

    // 3. 예약 취소 처리 (수술 오더 '대기' 상태로 롤백 및 예약 정보 제거)
    const handleCancelReservation = (reservation: SurgeryReservation) => {
        if (!window.confirm(`${reservation.patientName} 환자의 수술 예약을 취소하시겠습니까?\n취소 시 오더가 대기 목록으로 복원됩니다.`)) {
            return;
        }

        // 예약 목록에서 삭제
        const updatedReservations = reservations.filter(r => r.id !== reservation.id);
        setSurgeryReservations(updatedReservations);

        // doctor_surgery_orders 동기화 업데이트 ('대기'로 롤백)
        const updatedOrders = surgeryOrders.map(o => {
            if (o.id === reservation.orderId) {
                return { ...o, status: '대기' as const };
            }
            return o;
        });
        setSurgeryOrders(updatedOrders);

        alert('예약이 취소되었으며 오더가 복원되었습니다.');
    };

    // 통계 계산
    const scheduledCount = reservations.filter(r => r.status === '예약완료').length;
    const runningCount = reservations.filter(r => r.status === '수술중').length;
    const completedCount = reservations.filter(r => r.status === '완료').length;

    // 날짜 및 시간 기준 정렬 (다가오는 순서)
    const sortedReservations = [...reservations].sort((a, b) => {
        if (a.scheduledDate !== b.scheduledDate) {
            return a.scheduledDate.localeCompare(b.scheduledDate);
        }
        return a.scheduledTime.localeCompare(b.scheduledTime);
    });

    return (
        <div className={styles.container}>
            {/* 상단 타이틀 */}
            <div className={styles.headerRow}>
                <div className={styles.titleSection}>
                    <h2 className={styles.title}>수술 대기열 현황</h2>
                    <span className={styles.subtitle}>배정 및 확정된 수술 일정 목록을 확인하고 진행 상황을 모니터링합니다.</span>
                </div>
            </div>

            {/* 대시보드 요약 정보 */}
            <div className={styles.summaryRow}>
                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIconWrapper} ${styles.iconSchedule}`}>
                        예약
                    </div>
                    <div className={styles.summaryInfo}>
                        <span className={styles.summaryLabel}>수술 대기</span>
                        <span className={styles.summaryValue}>{scheduledCount}건</span>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIconWrapper} ${styles.iconRunning}`}>
                        진행
                    </div>
                    <div className={styles.summaryInfo}>
                        <span className={styles.summaryLabel}>수술 진행 중</span>
                        <span className={styles.summaryValue}>{runningCount}건</span>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIconWrapper} ${styles.iconDone}`}>
                        완료
                    </div>
                    <div className={styles.summaryInfo}>
                        <span className={styles.summaryLabel}>금일 완료</span>
                        <span className={styles.summaryValue}>{completedCount}건</span>
                    </div>
                </div>
            </div>

            {/* 메인 콘텐츠 카드 */}
            {sortedReservations.length === 0 ? (
                <div className={styles.emptyCard}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.emptyIcon}>
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <h2 className={styles.emptyTitle}>대기 중인 수술이 없습니다</h2>
                    <p className={styles.emptyText}>수술 오더 화면에서 새로운 일정을 배정해 주세요.</p>
                </div>
            ) : (
                <div className={styles.contentCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>수술 일시</th>
                                    <th>환자 정보</th>
                                    <th>수술명</th>
                                    <th>마취 구분</th>
                                    <th>배정 수술실</th>
                                    <th>배정 병상</th>
                                    <th>진행 상태</th>
                                    <th style={{ textAlign: 'center' }}>상태 제어</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedReservations.map(res => (
                                    <tr key={res.id} className={styles.tr}>
                                        <td style={{ fontWeight: 600 }}>
                                            {res.scheduledDate} {res.scheduledTime}
                                        </td>
                                        <td>
                                            <strong style={{ fontSize: '14px' }}>{res.patientName}</strong>
                                            <div style={{ fontSize: '11px', color: '#64748b' }}>({res.patientId})</div>
                                        </td>
                                        <td style={{ fontWeight: 500, color: '#1e293b' }}>
                                            {res.surgeryName}
                                        </td>
                                        <td>{res.anesthesiaType}</td>
                                        <td>
                                            <span className={styles.roomTag}>{res.surgeryRoom}</span>
                                        </td>
                                        <td>
                                            <span className={styles.wardTag}>{res.wardRoom}</span>
                                        </td>
                                        <td>
                                            <span className={`${styles.badgeStatus} ${styles[`status_${res.status}`]}`}>
                                                {res.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.actionGroup} style={{ justifyContent: 'center' }}>
                                                {res.status === '예약완료' && (
                                                    <>
                                                        <button
                                                            className={`${styles.actionBtn} ${styles.startBtn}`}
                                                            onClick={() => handleStartSurgery(res.id)}
                                                        >
                                                            수술 시작
                                                        </button>
                                                        <button
                                                            className={styles.actionBtn}
                                                            style={{ color: '#e11d48', borderColor: '#ffe4e6' }}
                                                            onClick={() => handleCancelReservation(res)}
                                                        >
                                                            예약 취소
                                                        </button>
                                                    </>
                                                )}
                                                {res.status === '수술중' && (
                                                    <button
                                                        className={`${styles.actionBtn} ${styles.completeBtn}`}
                                                        onClick={() => handleCompleteSurgery(res.id)}
                                                    >
                                                        수술 완료
                                                    </button>
                                                )}
                                                {res.status === '완료' && (
                                                    <span style={{ fontSize: '12.5px', color: '#94a3b8', fontStyle: 'italic' }}>
                                                        종료됨
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
