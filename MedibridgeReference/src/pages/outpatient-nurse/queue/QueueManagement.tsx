import { useState } from 'react';
import styles from './QueueManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { Tabs } from '../../../components/Tabs';

interface TreatmentQueueItem {
    id: string; // 환자 등록번호 (예: P5001)
    name: string;
    birthDate: string;
    gender: '남' | '여'; // 성별 추가
    clinic: '진료실1' | '진료실2' | '진료실3';
    orderName: string;
    time: string; // 접수 시간 (HH:MM)
    status: '대기중' | '호출중' | '진료중' | '보류중';
    type: '예약' | '당일'; // 접수 구분
    sequence: number; // 순번
    deferReason?: string; // 보류 사유
    estimatedWaitTime?: number; // 예상 대기 시간 (분)
}

const INITIAL_QUEUE: TreatmentQueueItem[] = [
    { id: 'P5001', name: '송혜교', birthDate: '811122', gender: '여', clinic: '진료실1', orderName: '내과 일반 진료', time: '09:30', status: '호출중', type: '예약', sequence: 1, estimatedWaitTime: 0 },
    { id: 'P5002', name: '공유', birthDate: '790710', gender: '남', clinic: '진료실1', orderName: '내과 일반 진료', time: '10:00', status: '대기중', type: '당일', sequence: 2, estimatedWaitTime: 10 },
    { id: 'P5003', name: '조인성', birthDate: '810728', gender: '남', clinic: '진료실2', orderName: '소아청소년과 진료', time: '10:15', status: '진료중', type: '예약', sequence: 1, estimatedWaitTime: 0 },
    { id: 'P5004', name: '강동원', birthDate: '810118', gender: '남', clinic: '진료실3', orderName: '정형외과 진료', time: '10:30', status: '보류중', type: '예약', sequence: 2, deferReason: '진료 전 혈압 측정' },
    { id: 'P5005', name: '이정재', birthDate: '721215', gender: '남', clinic: '진료실1', orderName: '내과 일반 진료', time: '10:30', status: '대기중', type: '예약', sequence: 3, estimatedWaitTime: 20 },
    { id: 'P5006', name: '정우성', birthDate: '730422', gender: '남', clinic: '진료실3', orderName: '정형외과 진료', time: '10:45', status: '대기중', type: '당일', sequence: 3, estimatedWaitTime: 15 },
    { id: 'P5007', name: '손예진', birthDate: '820111', gender: '여', clinic: '진료실2', orderName: '소아청소년과 진료', time: '11:00', status: '호출중', type: '당일', sequence: 4, estimatedWaitTime: 0 }
];

const CLINICS = ['진료실1', '진료실2', '진료실3'] as const;
type ClinicType = typeof CLINICS[number];

interface ClinicQueueTableProps {
    filteredQueue: TreatmentQueueItem[];
    leftColumns: Column<TreatmentQueueItem>[];
    selectedTab: string;
}

const ClinicQueueTable: React.FC<ClinicQueueTableProps> = ({
    filteredQueue,
    leftColumns,
    selectedTab,
}) => {
    return (
        <Table
            columns={leftColumns}
            data={filteredQueue}
            size="md"
            color="red"
            emptyMessage={`${selectedTab} 대기열에 대기 중인 환자가 없습니다.`}
        />
    );
};

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};


export const QueueManagement = () => {
    const [queue, setQueue] = useState<TreatmentQueueItem[]>(INITIAL_QUEUE);
    const [selectedTab, setSelectedTab] = useState<ClinicType>('진료실1');
    const [searchQuery, setSearchQuery] = useState('');

    // 실시간 카운트 계산
    const totalWaitCount = queue.filter(item => item.status === '대기중').length;
    const activeCount = queue.filter(item => item.status === '진료중' || item.status === '호출중').length;
    const holdCount = queue.filter(item => item.status === '보류중').length;

    // 대기 보류 처리 핸들러
    const handleHold = (patientId: string, reason = '기초 검사 지연') => {
        setQueue(prev => prev.map(item => {
            if (item.id === patientId) {
                return { ...item, status: '보류중', deferReason: reason };
            }
            return item;
        }));
    };

    // 대기 복귀 처리 핸들러
    const handleRestore = (patientId: string) => {
        setQueue(prev => prev.map(item => {
            if (item.id === patientId) {
                return { ...item, status: '대기중', deferReason: undefined };
            }
            return item;
        }));
    };

    // 다음 순번 호출 핸들러
    const handleNext = (clinic: ClinicType) => {
        setQueue(prev => {
            // 1. 해당 진료실에서 현재 '진료중' 또는 '호출중'인 환자 탐색
            const currentActive = prev.find(item => item.clinic === clinic && (item.status === '진료중' || item.status === '호출중'));
            
            // 2. 해당 진료실의 '대기중'인 환자 중 가장 첫 번째 순번 탐색
            const nextCandidate = prev
                .filter(item => item.clinic === clinic && item.status === '대기중')
                .sort((a, b) => a.sequence - b.sequence)[0];

            if (!nextCandidate) {
                alert(`${clinic} 대기열에 호출 대기 중인 환자가 없습니다.`);
                return prev;
            }

            return prev.map(item => {
                // 기존 진료/호출 중인 환자는 다시 대기중으로 복귀
                if (currentActive && item.id === currentActive.id) {
                    return { ...item, status: '대기중' as const };
                }
                // 다음 대기자를 호출중으로 변경
                if (item.id === nextCandidate.id) {
                    return { ...item, status: '호출중' as const };
                }
                return item;
            });
        });
    };

    // 좌측 대기 목록 테이블 필터링 데이터
    const filteredQueue = queue.filter(item => {
        // 1. 진료실(탭) 필터링
        if (item.clinic !== selectedTab) return false;
        
        // 2. 대기중 또는 호출/진료중 상태만 좌측 테이블에 표시 (보류 상태 제외)
        if (item.status === '보류중') return false;

        // 3. 검색어 필터링 (이름, 생년월일, 등록번호)
        if (searchQuery.trim()) {
            const queries = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const matchesAll = queries.every(q => {
                return (
                    item.name.toLowerCase().includes(q) ||
                    item.birthDate.includes(q) ||
                    item.id.toLowerCase().includes(q)
                );
            });
            if (!matchesAll) return false;
        }

        return true;
    });

    // 우측 하단 대기 보류 목록 데이터
    const deferredQueue = queue.filter(item => item.status === '보류중');

    // 1. 좌측 대기 목록 테이블 컬럼
    const leftColumns = [
        {
            header: '환자명',
            key: 'name',
            width: '15%',
            render: (row: TreatmentQueueItem) => (
                <div className={styles.patientInfoWrapper}>
                    <span className={styles.boldText}>{row.name}</span>
                    <button className={styles.settingsIconButton} onClick={() => alert(`${row.name} 환자 설정`)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </div>
            )
        },
        {
            header: '생년월일',
            key: 'birthDate',
            width: '18%',
            align: 'center' as const,
            render: (row: TreatmentQueueItem) => <span className={styles.normalText}>{row.birthDate}</span>
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '15%',
            align: 'center' as const,
            render: (row: TreatmentQueueItem) => <span className={styles.normalText}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>접수 구분</div>,
            key: 'type',
            width: '10%',
            render: (row: TreatmentQueueItem) => {
                let dotClass = styles.statusDot;
                if (row.type === '예약') dotClass += ` ${styles.statusDotReserve}`;
                else if (row.type === '당일') dotClass += ` ${styles.statusDotWait}`;

                return (
                    <span className={styles.statusDotWrapper} style={{ justifyContent: 'center', width: '100%' }}>
                        <span className={dotClass} />
                        <span className={styles.statusText}>{row.type}</span>
                    </span>
                );
            }
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>예상 대기시간</div>,
            key: 'estimatedWaitTime',
            width: '22%',
            render: (row: TreatmentQueueItem) => (
                <div className={styles.normalText} style={{ textAlign: 'center', width: '100%' }}>
                    {row.estimatedWaitTime !== undefined ? `${row.estimatedWaitTime}분` : '-'}
                </div>
            )
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>접수 시간</div>,
            key: 'time',
            width: '12%',
            render: (row: TreatmentQueueItem) => (
                <div className={styles.normalText} style={{ textAlign: 'center', width: '100%' }}>
                    {row.time}
                </div>
            )
        },
        {
            header: <div style={{ textAlign: 'right', width: '100%', paddingRight: '8px' }}>순번</div>,
            key: 'sequence',
            width: '8%',
            render: (row: TreatmentQueueItem) => (
                <div className={styles.boldText} style={{ textAlign: 'right', width: '100%', paddingRight: '8px' }}>
                    {row.sequence}
                </div>
            )
        }
    ];

    // 2. 우측 하단 대기 보류 테이블 컬럼
    const rightColumns = [
        {
            header: '이름(나이/성별)',
            key: 'name',
            width: '36%',
            render: (row: TreatmentQueueItem) => (
                <div className={styles.patientInfoWrapper}>
                    <span className={styles.boldText}>
                        {row.name} <span className={styles.patientIdText}>({getAgeAndGender(row.birthDate, row.gender)})</span>
                    </span>
                    <button className={styles.settingsIconButton} onClick={() => alert(`${row.name} 환자 설정`)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </div>
            )
        },
        {
            header: '진료실 구분',
            key: 'clinic',
            width: '20%',
            render: (row: TreatmentQueueItem) => <span className={styles.normalText}>{row.clinic}</span>
        },
        {
            header: '보류 사유',
            key: 'deferReason',
            width: '28%',
            render: (row: TreatmentQueueItem) => (
                <span className={styles.normalText}>
                    {row.deferReason || '대기'}
                </span>
            )
        },
        {
            header: '제어',
            key: 'action',
            width: '16%',
            render: (row: TreatmentQueueItem) => (
                <Button
                    size="xs"
                    color="indigo"
                    variant="outline"
                    onClick={() => handleRestore(row.id)}
                >
                    대기 복귀
                </Button>
            )
        }
    ];

    return (
        <div className={styles.container}>
            {/* 1. 상단 요약 카드 영역 */}
            <div className={styles.summaryRow}>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>대기 중</span>
                    <span className={`${styles.summaryValue} ${styles.colorRed}`}>{totalWaitCount}</span>
                </div>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>진료 중</span>
                    <span className={`${styles.summaryValue} ${styles.colorGreen}`}>{activeCount}</span>
                </div>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>대기 보류</span>
                    <span className={`${styles.summaryValue} ${styles.colorAmber}`}>{holdCount}</span>
                </div>
            </div>

            {/* 2. 하단 메인 2단 레이아웃 */}
            <div className={styles.contentRow}>
                
                {/* 좌측: 진료 대기 환자 목록 */}
                <div className={styles.leftColumn}>
                    <div className={styles.filterRow}>
                        <Input
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="환자명 또는 생년월일 검색..."
                            size="sm"
                            color="red"
                        />
                    </div>

                    <div className={styles.tabContainer}>
                        <Tabs activeTab={selectedTab} onChange={(val) => setSelectedTab(val as ClinicType)} color="red">
                            <Tabs.List>
                                {CLINICS.map(clinic => (
                                    <Tabs.Tab key={clinic} value={clinic}>
                                        {clinic}
                                    </Tabs.Tab>
                                ))}
                            </Tabs.List>
                        </Tabs>
                    </div>

                    <div className={styles.tableContainer}>
                        <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="red">
                            <Tabs.Panel value="진료실1">
                                <ClinicQueueTable
                                    filteredQueue={filteredQueue}
                                    leftColumns={leftColumns}
                                    selectedTab={selectedTab}
                                />
                            </Tabs.Panel>
                            <Tabs.Panel value="진료실2">
                                <ClinicQueueTable
                                    filteredQueue={filteredQueue}
                                    leftColumns={leftColumns}
                                    selectedTab={selectedTab}
                                />
                            </Tabs.Panel>
                            <Tabs.Panel value="진료실3">
                                <ClinicQueueTable
                                    filteredQueue={filteredQueue}
                                    leftColumns={leftColumns}
                                    selectedTab={selectedTab}
                                />
                            </Tabs.Panel>
                        </Tabs>
                    </div>
                </div>

                {/* 우측: 호출 현황 및 대기 보류 목록 */}
                <div className={styles.rightColumn}>
                    
                    {/* 우측 상단: 호출 현황 */}
                    <div className={styles.rightCard}>
                        <div className={styles.cardTitleRow}>
                            <h3 className={styles.cardTitle}>진료실 호출 현황</h3>
                        </div>

                        <div className={styles.callingBoard}>
                            {CLINICS.map(clinic => {
                                const currentActive = queue.find(
                                    item => item.clinic === clinic && (item.status === '진료중' || item.status === '호출중')
                                );
                                return (
                                    <div key={clinic} className={styles.roomCard}>
                                        <div className={styles.roomHeader}>
                                            <span className={styles.roomName}>{clinic}</span>
                                            {currentActive ? (
                                                currentActive.status === '호출중' ? (
                                                    <span className={`${styles.statusBadge} ${styles.badgeCall}`}>호출중</span>
                                                ) : (
                                                    <span className={`${styles.statusBadge} ${styles.badgeProgress}`}>진료중</span>
                                                )
                                            ) : (
                                                <span className={`${styles.statusBadge} ${styles.badgeEmpty}`}>비어있음</span>
                                            )}
                                        </div>
                                        
                                        <div className={styles.roomContent}>
                                            {currentActive ? (
                                                <div className={styles.patientInfoWrapper}>
                                                    <span className={styles.patientInfoText}>
                                                        {currentActive.name}
                                                        <span className={styles.patientIdText}>({getAgeAndGender(currentActive.birthDate, currentActive.gender)})</span>
                                                    </span>
                                                    <button className={styles.settingsIconButton} onClick={() => alert(`${currentActive.name} 환자 설정`)}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
                                                            <circle cx="12" cy="12" r="3"/>
                                                        </svg>
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className={styles.emptyStateText}>진료 중인 환자가 없습니다.</span>
                                            )}
                                        </div>

                                        <div className={styles.roomFooter}>
                                            {currentActive && currentActive.status === '호출중' ? (
                                                <div className={styles.actionButtons}>
                                                    <Button size="xs" color="indigo" variant="outline" onClick={() => handleHold(currentActive.id, '진료 전 대기')}>
                                                        대기 보류
                                                    </Button>
                                                    <Button size="xs" color="slate" variant="outline" onClick={() => handleNext(clinic)}>
                                                        다음 순번으로
                                                    </Button>
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* 우측 하단: 대기 보류 현황 */}
                    <div className={`${styles.rightCard} ${styles.rightCardFlex}`}>
                        <div className={styles.cardTitleRow}>
                            <h3 className={styles.cardTitle}>대기 보류 현황</h3>
                        </div>

                        <div className={styles.tableContainer}>
                            <Table
                                columns={rightColumns}
                                data={deferredQueue}
                                size="sm"
                                color="red"
                                emptyMessage="보류 중인 진료 건이 없습니다."
                            />
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};
