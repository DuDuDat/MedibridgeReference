import { useState, useEffect } from 'react';
import styles from './TherapyQueue.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { Tabs } from '../../../components/Tabs';

interface PatientQueueItem {
    id: string; // 환자 등록번호 (예: P6001)
    name: string;
    birthDate: string;
    gender: '남' | '여'; // 성별 추가
    therapyItems: string;
    therapyType: 'general' | 'manual' | 'traction'; // 베드 종류 매핑
    durationMinutes: number; // 치료 기본 소요 시간 (분)
    time: string; // 예약/접수 시간 (HH:MM)
    status: '대기중' | '치료중' | '보류중' | '치료완료';
    type: '예약' | '당일'; // 접수 구분
    sequence: number; // 순번
    deferReason?: string; // 보류 사유
    estimatedWaitTime?: number; // 예상 대기 시간 (분)
}

interface BedState {
    id: number;
    type: 'general' | 'manual' | 'traction';
    patientId: string | null;
    patientName: string | null;
    therapyName: string | null;
    remainingSeconds: number;
    status: 'available' | 'occupied';
}

const INITIAL_QUEUE: PatientQueueItem[] = [
    { id: 'P6001', name: '김우빈', birthDate: '890716', gender: '남', therapyItems: '온열치료 + 간섭파치료(ICT)', therapyType: 'general', durationMinutes: 30, time: '09:30', status: '대기중', type: '예약', sequence: 1, estimatedWaitTime: 10 },
    { id: 'P6003', name: '신민아', birthDate: '840405', gender: '여', therapyItems: '견인치료 (Spine Traction)', therapyType: 'traction', durationMinutes: 20, time: '10:15', status: '대기중', type: '예약', sequence: 1, estimatedWaitTime: 20 },
    { id: 'P6004', name: '배수지', birthDate: '941010', gender: '여', therapyItems: '체외충격파치료(ESWT)', therapyType: 'general', durationMinutes: 15, time: '10:30', status: '대기중', type: '예약', sequence: 2, estimatedWaitTime: 25 },
    { id: 'P6005', name: '김수현', birthDate: '880216', gender: '남', therapyItems: '파라핀욕 + 레이저치료', therapyType: 'general', durationMinutes: 30, time: '10:45', status: '대기중', type: '당일', sequence: 3, estimatedWaitTime: 30 },
    { id: 'P6006', name: '손예진', birthDate: '820111', gender: '여', therapyItems: '견인치료 (Neck Traction)', therapyType: 'traction', durationMinutes: 20, time: '11:00', status: '보류중', type: '당일', sequence: 3, deferReason: '진료실 대기 지연', estimatedWaitTime: 0 }
];

const INITIAL_BEDS: BedState[] = [
    // 일반 치료베드 (Bed 1 ~ 4)
    { id: 1, type: 'general', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' },
    { id: 2, type: 'general', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' },
    { id: 3, type: 'general', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' },
    { id: 4, type: 'general', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' },
    // 견인치료 베드 (Bed 7 ~ 8)
    { id: 7, type: 'traction', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' },
    { id: 8, type: 'traction', patientId: null, patientName: null, therapyName: null, remainingSeconds: 0, status: 'available' }
];

const BED_TABS = [
    { label: '일반치료', value: 'general' },
    { label: '견인치료', value: 'traction' }
] as const;

type BedTabType = typeof BED_TABS[number]['value'];

const getAgeAndGender = (birthDate: string, gender?: '남' | '여') => {
    if (!birthDate) return '';
    const yearPrefix = parseInt(birthDate.substring(0, 2)) >= 50 ? '19' : '20';
    const birthYear = parseInt(yearPrefix + birthDate.substring(0, 2));
    const currentYear = 2026;
    const age = currentYear - birthYear;
    return `${age}세/${gender || '남'}`;
};


interface GeneralTractionQueueProps {
    filteredQueue: PatientQueueItem[];
    selectedPatient: PatientQueueItem | null;
    setSelectedPatient: (p: PatientQueueItem | null) => void;
}

const GeneralTractionQueueTable: React.FC<GeneralTractionQueueProps> = ({
    filteredQueue,
    selectedPatient,
    setSelectedPatient,
}) => {
    const columns = [
        {
            header: '환자명',
            key: 'name',
            width: '12%',
            render: (row: PatientQueueItem) => (
                <div className={styles.patientInfoWrapper}>
                    <span className={styles.boldText}>{row.name}</span>
                    <button 
                        className={styles.settingsIconButton} 
                        onClick={(e) => {
                            e.stopPropagation();
                            alert(`${row.name} 환자 설정`);
                        }}
                    >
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
            width: '15%',
            align: 'center' as const,
            render: (row: PatientQueueItem) => <span className={styles.normalText}>{row.birthDate}</span>
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '10%',
            align: 'center' as const,
            render: (row: PatientQueueItem) => <span className={styles.normalText}>{getAgeAndGender(row.birthDate, row.gender)}</span>
        },
        {
            header: '처방 치료',
            key: 'therapyItems',
            width: '23%',
            render: (row: PatientQueueItem) => (
                <span className={styles.ellipsisText} title={row.therapyItems}>
                    {row.therapyItems}
                </span>
            )
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>예상 대기시간</div>,
            key: 'estimatedWaitTime',
            width: '12%',
            render: (row: PatientQueueItem) => (
                <div className={styles.normalText} style={{ textAlign: 'center', width: '100%' }}>
                    {row.estimatedWaitTime !== undefined ? `${row.estimatedWaitTime}분` : '-'}
                </div>
            )
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>소요 시간</div>,
            key: 'durationMinutes',
            width: '8%',
            render: (row: PatientQueueItem) => (
                <div className={styles.normalText} style={{ textAlign: 'center', width: '100%' }}>
                    {row.durationMinutes ? `${row.durationMinutes}분` : '-'}
                </div>
            )
        },
        {
            header: <div style={{ textAlign: 'center', width: '100%' }}>접수 시간</div>,
            key: 'time',
            width: '12%',
            render: (row: PatientQueueItem) => (
                <div className={styles.normalText} style={{ textAlign: 'center', width: '100%' }}>
                    {row.time}
                </div>
            )
        },
        {
            header: <div style={{ textAlign: 'right', width: '100%', paddingRight: '8px' }}>순번</div>,
            key: 'sequence',
            width: '8%',
            render: (row: PatientQueueItem) => (
                <div className={styles.boldText} style={{ textAlign: 'right', width: '100%', paddingRight: '8px' }}>
                    {row.sequence}
                </div>
            )
        }
    ];

    return (
        <Table
            columns={columns}
            data={filteredQueue}
            size="md"
            color="indigo"
            onRowClick={(row) => setSelectedPatient(row as PatientQueueItem)}
            emptyMessage="이 베드 종류의 대기 환자가 없습니다."
            rowClassName={(row) => row.id === selectedPatient?.id ? styles.activeRow : ''}
        />
    );
};





interface BedBoardProps {
    currentTabBeds: BedState[];
    selectedPatient: PatientQueueItem | null;
    handleCompleteTherapy: (bedId: number) => void;
    handleStartTherapy: (bedId: number, patient: PatientQueueItem) => void;
    formatTime: (seconds: number) => string;
}

const BedBoard: React.FC<BedBoardProps> = ({
    currentTabBeds,
    selectedPatient,
    handleCompleteTherapy,
    handleStartTherapy,
    formatTime,
}) => {
    return (
        <>
            {currentTabBeds.map(bed => {
                const isOccupied = bed.status === 'occupied';

                return (
                    <div key={bed.id} className={styles.bedItemCard}>
                        <div className={styles.bedItemHeader}>
                            <span className={styles.bedItemName}>Bed {bed.id}</span>
                            <div className={styles.badgeWrapper}>
                                {isOccupied ? (
                                    <span className={`${styles.statusBadge} ${styles.badgeProgress}`}>치료중</span>
                                ) : (
                                    <span className={`${styles.statusBadge} ${styles.badgeEmpty}`}>사용가능</span>
                                )}
                            </div>
                        </div>

                        <div className={styles.bedItemContent}>
                            {isOccupied ? (
                                <div className={styles.bedPatientInfoWrapper}>
                                    <span className={styles.patientTherapyText} title={`${bed.patientName} (${bed.therapyName})`}>
                                        <span className={styles.patientNameText}>{bed.patientName}</span>
                                        <span className={styles.therapyNameText}> ({bed.therapyName})</span>
                                    </span>
                                    <span className={styles.bedTimerText}>{formatTime(bed.remainingSeconds)}</span>
                                </div>
                            ) : (
                                <span className={styles.emptyStateText}>비어 있음</span>
                            )}
                        </div>

                        <div className={styles.bedItemFooter}>
                            {isOccupied ? (
                                <Button
                                    size="xs"
                                    color="red"
                                    variant="outline"
                                    fullWidth
                                    onClick={() => handleCompleteTherapy(bed.id)}
                                >
                                    치료 완료
                                </Button>
                            ) : (
                                selectedPatient ? (
                                    <Button
                                        size="xs"
                                        color="teal"
                                        fullWidth
                                        onClick={() => handleStartTherapy(bed.id, selectedPatient)}
                                    >
                                        이 베드에 배정
                                    </Button>
                                ) : null
                            )}
                        </div>
                    </div>
                );
            })}
        </>
    );
};



export const TherapyQueue = () => {
    const [queue, setQueue] = useState<PatientQueueItem[]>(INITIAL_QUEUE);
    const [beds, setBeds] = useState<BedState[]>(INITIAL_BEDS);
    const [selectedTab, setSelectedTab] = useState<BedTabType>('general');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<PatientQueueItem | null>(null);

    // 1초 단위 타이머 카운트다운 (렌더링 낭비 방지 및 메모리 누수 방지 최적화)
    useEffect(() => {
        const hasOccupiedBed = beds.some(b => b.status === 'occupied');
        if (!hasOccupiedBed) return;

        const interval = setInterval(() => {
            setBeds(prevBeds => {
                const needsUpdate = prevBeds.some(b => b.status === 'occupied' && b.remainingSeconds > 0);
                if (!needsUpdate) return prevBeds;

                return prevBeds.map(bed => {
                    if (bed.status === 'occupied' && bed.remainingSeconds > 0) {
                        return {
                            ...bed,
                            remainingSeconds: bed.remainingSeconds - 1
                        };
                    }
                    return bed;
                });
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [beds]);

    // 실시간 현황 카운트 계산
    const totalWaitCount = queue.filter(item => item.status === '대기중').length;
    const activeCount = beds.filter(item => item.status === 'occupied').length;
    const holdCount = queue.filter(item => item.status === '보류중').length;

    // 대기 복귀 처리 핸들러
    const handleRestore = (patientId: string) => {
        setQueue(prev => prev.map(item => {
            if (item.id === patientId) {
                return { ...item, status: '대기중', deferReason: undefined };
            }
            return item;
        }));
        alert('환자가 대기 중 상태로 복귀했습니다.');
    };

    // 치료 시작 (베드 배정) 핸들러
    const handleStartTherapy = (bedId: number, patient: PatientQueueItem) => {
        const targetBed = beds.find(b => b.id === bedId);
        if (targetBed?.status === 'occupied') {
            alert('이미 사용 중인 베드입니다.');
            return;
        }

        // 1. 베드 배정
        setBeds(prev => prev.map(bed => {
            if (bed.id === bedId) {
                return {
                    ...bed,
                    status: 'occupied',
                    patientId: patient.id,
                    patientName: patient.name,
                    therapyName: patient.therapyItems,
                    remainingSeconds: patient.durationMinutes * 60 // 분단위 초 계산
                };
            }
            return bed;
        }));

        // 2. 대기열 상태 업데이트
        setQueue(prev => prev.map(p => {
            if (p.id === patient.id) {
                return { ...p, status: '치료중' };
            }
            return p;
        }));

        alert(`[${patient.name}] 환자님이 Bed ${bedId}에 배정되었습니다. (치료시간: ${patient.durationMinutes}분)`);
        setSelectedPatient(null);
    };

    // 치료 완료 핸들러
    const handleCompleteTherapy = (bedId: number) => {
        const targetBed = beds.find(b => b.id === bedId);
        if (!targetBed || targetBed.status === 'available') return;

        const pId = targetBed.patientId;
        const pName = targetBed.patientName;

        if (confirm(`Bed ${bedId} [${pName}] 환자의 치료를 완료 처리하시겠습니까?`)) {
            // 1. 베드 비움
            setBeds(prev => prev.map(bed => {
                if (bed.id === bedId) {
                    return {
                        ...bed,
                        status: 'available',
                        patientId: null,
                        patientName: null,
                        therapyName: null,
                        remainingSeconds: 0
                    };
                }
                return bed;
            }));

            // 2. 대기열 완료 처리
            setQueue(prev => prev.map(p => {
                if (p.id === pId) {
                    return { ...p, status: '치료완료' };
                }
                return p;
            }));

            alert('물리치료가 완료되어 퇴실 처리되었습니다.');
        }
    };





    // 대기 목록 필터링
    const filteredQueue = queue.filter(item => {
        // 1. 베드 종류(탭) 필터링
        if (item.therapyType !== selectedTab) return false;

        // 2. 대기중 상태만 좌측 테이블에 노출 (치료중, 보류, 완료 제외)
        if (item.status !== '대기중') return false;

        // 3. 검색어 필터링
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

    // 보류 환자 목록 데이터
    const deferredQueue = queue.filter(item => item.status === '보류중');

    // 시간 포맷 (MM:SS)
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };



    // 우측 보류 목록 컬럼
    const rightColumns = [
        {
            header: '이름(나이/성별)',
            key: 'name',
            width: '40%',
            render: (row: PatientQueueItem) => (
                <span className={styles.boldText}>
                    {row.name} <span className={styles.patientIdText}>({getAgeAndGender(row.birthDate, row.gender)})</span>
                </span>
            )
        },
        {
            header: '보류 사유',
            key: 'deferReason',
            width: '38%',
            render: (row: PatientQueueItem) => <span className={styles.normalText}>{row.deferReason || '보류중'}</span>
        },
        {
            header: '제어',
            key: 'action',
            width: '22%',
            render: (row: PatientQueueItem) => (
                <Button
                    size="xs"
                    color="teal"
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
            {/* 1. 상단 요약 카드 현황 */}
            <div className={styles.summaryRow}>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>대기 중</span>
                    <span className={`${styles.summaryValue} ${styles.colorTeal}`}>{totalWaitCount}</span>
                </div>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>치료 중</span>
                    <span className={`${styles.summaryValue} ${styles.colorGreen}`}>{activeCount}</span>
                </div>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryTitle}>치료 보류</span>
                    <span className={`${styles.summaryValue} ${styles.colorAmber}`}>{holdCount}</span>
                </div>
            </div>

            {/* 2. 하단 메인 2단 구성 */}
            <div className={styles.contentRow}>
                
                {/* 좌측 컬럼: 대기열 환자 테이블 */}
                <div className={styles.leftColumn}>
                    <div className={styles.filterRow}>
                        <Input
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="환자명 또는 생년월일 검색..."
                            size="sm"
                            color="teal"
                        />
                    </div>

                    <div className={styles.tabContainer}>
                        <Tabs activeTab={selectedTab} onChange={(val) => {
                            setSelectedTab(val as BedTabType);
                            setSelectedPatient(null);
                        }} color="teal">
                            <Tabs.List>
                                {BED_TABS.map(tab => (
                                    <Tabs.Tab key={tab.value} value={tab.value}>
                                        {tab.label}
                                    </Tabs.Tab>
                                ))}
                            </Tabs.List>
                        </Tabs>
                    </div>

                    <div className={styles.tableContainer}>
                        <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="teal">
                            <Tabs.Panel value="general">
                                <GeneralTractionQueueTable
                                    filteredQueue={filteredQueue}
                                    selectedPatient={selectedPatient}
                                    setSelectedPatient={setSelectedPatient}
                                />
                            </Tabs.Panel>
                            <Tabs.Panel value="traction">
                                <GeneralTractionQueueTable
                                    filteredQueue={filteredQueue}
                                    selectedPatient={selectedPatient}
                                    setSelectedPatient={setSelectedPatient}
                                />
                            </Tabs.Panel>
                        </Tabs>
                    </div>
                </div>

                {/* 우측 컬럼: 실시간 베드 카드 및 보류 목록 */}
                <div className={styles.rightColumn}>
                    
                    {/* 우측 상단: 실시간 베드 현황 카드 그리드 */}
                    <div className={`${styles.rightCard} ${styles.rightCardBed}`}>
                        <div className={styles.cardTitleRow}>
                            <h3 className={styles.cardTitle}>
                                실시간 베드 현황 ({BED_TABS.find(t=>t.value===selectedTab)?.label})
                            </h3>
                        </div>

                        <Tabs activeTab={selectedTab} onChange={setSelectedTab} color="teal" variant="modal">
                            <Tabs.Panel value="general">
                                <div className={styles.bedBoard}>
                                    <BedBoard
                                        currentTabBeds={beds.filter(b => b.type === 'general')}
                                        selectedPatient={selectedPatient}
                                        handleCompleteTherapy={handleCompleteTherapy}
                                        handleStartTherapy={handleStartTherapy}
                                        formatTime={formatTime}
                                    />
                                </div>
                            </Tabs.Panel>
                            <Tabs.Panel value="traction">
                                <div className={styles.bedBoard}>
                                    <BedBoard
                                        currentTabBeds={beds.filter(b => b.type === 'traction')}
                                        selectedPatient={selectedPatient}
                                        handleCompleteTherapy={handleCompleteTherapy}
                                        handleStartTherapy={handleStartTherapy}
                                        formatTime={formatTime}
                                    />
                                </div>
                            </Tabs.Panel>
                        </Tabs>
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
                                color="indigo"
                                emptyMessage="보류 중인 처치 건이 없습니다."
                            />
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};
