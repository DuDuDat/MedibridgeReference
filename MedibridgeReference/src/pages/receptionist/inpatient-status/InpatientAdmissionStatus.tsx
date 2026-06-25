import { useState } from 'react';
import styles from './InpatientAdmissionStatus.module.css';
import { Table } from '../../../components/Table';
import type { Column } from '../../../components/Table';
import { Input } from '../../../components/Input';
import { Tabs } from '../../../components/Tabs';

interface InpatientDetail {
    id: string;
    name: string;
    personalNumber: string;
    phone: string;
    department: string;
    doctor: string;
    room: string;
    admissionDate: string;
    expectedDischargeDate: string;
    status: '입원중' | '퇴원예정';
}

const INITIAL_INPATIENTS: InpatientDetail[] = [
    { id: 'I001', name: '윤하늘', personalNumber: '870515-2******', phone: '010-3333-9999', department: '재활의학과', doctor: '최성우', room: '302호 (1인실)', admissionDate: '2026.06.17', expectedDischargeDate: '2026.06.30', status: '입원중' },
    { id: 'I002', name: '김도형', personalNumber: '851123-1******', phone: '010-3492-9182', department: '정형외과', doctor: '박재범', room: '502호 (4인실)', admissionDate: '2026.06.15', expectedDischargeDate: '2026.06.22', status: '입원중' },
    { id: 'I003', name: '최예린', personalNumber: '151009-4******', phone: '010-9092-1244', department: '재활의학과', doctor: '최성우', room: '306호 (4인실)', admissionDate: '2026.06.12', expectedDischargeDate: '2026.06.19', status: '퇴원예정' },
    { id: 'I004', name: '강태형', personalNumber: '920311-1******', phone: '010-1234-5678', department: '내과', doctor: '김철수', room: '501호 (4인실)', admissionDate: '2026.06.19', expectedDischargeDate: '2026.06.26', status: '입원중' },
    { id: 'I005', name: '박지선', personalNumber: '850711-2******', phone: '010-3333-4444', department: '외과', doctor: '강동원', room: '301호 (1인실)', admissionDate: '2026.06.05', expectedDischargeDate: '2026.06.15', status: '퇴원예정' }
];

interface WardRoomStatus {
    id: string;
    name: string;
    type: '1인실' | '2인실' | '4인실';
    capacity: number;
    currentOccupancy: number;
    patients: string[];
}

const INITIAL_ROOMS_STATUS: WardRoomStatus[] = [
    { id: '301', name: '301호', type: '1인실', capacity: 1, currentOccupancy: 1, patients: ['박지선'] },
    { id: '302', name: '302호', type: '1인실', capacity: 1, currentOccupancy: 1, patients: ['윤하늘'] },
    { id: '303', name: '303호', type: '2인실', capacity: 2, currentOccupancy: 0, patients: [] },
    { id: '305', name: '305호', type: '2인실', capacity: 2, currentOccupancy: 1, patients: ['박서아'] },
    { id: '306', name: '306호', type: '4인실', capacity: 4, currentOccupancy: 1, patients: ['최예린'] },
    { id: '501', name: '501호', type: '4인실', capacity: 4, currentOccupancy: 2, patients: ['강태형', '이민우'] },
    { id: '502', name: '502호', type: '4인실', capacity: 4, currentOccupancy: 1, patients: ['김도형'] },
    { id: '503', name: '503호', type: '2인실', capacity: 2, currentOccupancy: 1, patients: ['임바다'] }
];

export const InpatientAdmissionStatus = () => {
    const [inpatients] = useState<InpatientDetail[]>(INITIAL_INPATIENTS);
    const [rooms] = useState<WardRoomStatus[]>(INITIAL_ROOMS_STATUS);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'grid' | 'list'>('grid');

    // 통계 계산
    const totalCapacity = rooms.reduce((acc, curr) => acc + curr.capacity, 0);
    const totalOccupancy = rooms.reduce((acc, curr) => acc + curr.currentOccupancy, 0);
    const availableBeds = totalCapacity - totalOccupancy;
    const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;

    // 필터링 및 검색된 환자 목록
    const filteredInpatients = inpatients.filter(p => {
        const matchesQuery =
            p.name.includes(searchQuery) ||
            p.personalNumber.replace(/-/g, '').includes(searchQuery.replace(/-/g, '')) ||
            p.room.includes(searchQuery);
        return matchesQuery;
    });

    const columns: Column<InpatientDetail>[] = [
        {
            header: '환자명',
            key: 'name',
            render: (row) => <span className={styles.patientName}>{row.name}</span>
        },
        { header: '주민등록번호', key: 'personalNumber' },
        { header: '배정병실', key: 'room' },
        { header: '담당과', key: 'department' },
        { header: '담당의', key: 'doctor' },
        { header: '입원일자', key: 'admissionDate' },
        { header: '퇴원예정일자', key: 'expectedDischargeDate' },
        {
            header: '상태',
            key: 'status',
            render: (row) => (
                <span className={`${styles.statusBadge} ${row.status === '퇴원예정' ? styles.badgeDischarge : styles.badgeIn}`}>
                    {row.status}
                </span>
            )
        }
    ];

    return (
        <div className={styles.container}>
            {/* 상단 통계 카드 보드 */}
            <section className={styles.statsSection}>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>총 병상 수</span>
                    <span className={styles.statValue}>{totalCapacity} Bed</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>사용 중 병상</span>
                    <span className={styles.statValue} style={{ color: '#059669' }}>{totalOccupancy} Bed</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>잔여 병상</span>
                    <span className={styles.statValue} style={{ color: '#2563eb' }}>{availableBeds} Bed</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statLabel}>병상 가동률</span>
                    <div className={styles.occupancyWrapper}>
                        <span className={styles.statValue} style={{ color: '#4f46e5' }}>{occupancyRate}%</span>
                        <div className={styles.progressBarBg}>
                            <div className={styles.progressBar} style={{ width: `${occupancyRate}%` }} />
                        </div>
                    </div>
                </div>
            </section>

            {/* 필터 및 검색 바 */}
            <section className={styles.filterSection}>
                <div className={styles.searchBox}>
                    <Input
                        type="text"
                        size="sm"
                        placeholder="환자명, 병실 또는 생년월일 검색..."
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
                        <Tabs.Tab value="grid">병상 배치도</Tabs.Tab>
                        <Tabs.Tab value="list">입원 환자 명부</Tabs.Tab>
                    </Tabs.List>
                </Tabs>
            </section>

            {/* 메인 뷰포트 영역 */}
            <section className={styles.mainContent}>
                <Tabs activeTab={activeTab} onChange={setActiveTab}>
                    {/* 1. 병상 배치도 뷰 */}
                    <Tabs.Panel value="grid">
                        <div className={styles.roomGrid}>
                            {rooms.map(room => {
                                return (
                                    <div key={room.id} className={styles.roomCard}>
                                        <div className={styles.roomHeader}>
                                            <span className={styles.roomName}>{room.name}</span>
                                            <span className={styles.roomType}>{room.type}</span>
                                        </div>
                                        
                                        {/* 병실 실시간 탑승 현황 */}
                                        <div className={styles.occupancyLabel}>
                                            가동현황: <strong>{room.currentOccupancy}</strong> / {room.capacity} 명
                                        </div>

                                        {/* 베드 시각화 */}
                                        <div className={styles.bedContainer}>
                                            {Array.from({ length: room.capacity }).map((_, idx) => {
                                                const patientName = room.patients[idx];
                                                const isOccupied = !!patientName;
                                                return (
                                                    <div 
                                                        key={idx} 
                                                        className={`${styles.bedNode} ${isOccupied ? styles.bedOccupied : styles.bedEmpty}`}
                                                    >
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.bedIcon}>
                                                            <path d="M2 4v16" />
                                                            <path d="M2 11h18" />
                                                            <path d="M6 11V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                            <path d="M22 9v11" />
                                                        </svg>
                                                        <span className={styles.bedPatientName}>
                                                            {isOccupied ? patientName : '공석'}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Tabs.Panel>

                    {/* 2. 입원 환자 명부 테이블 뷰 */}
                    <Tabs.Panel value="list">
                        <div className={styles.tableCard}>
                            <Table
                                columns={columns}
                                data={filteredInpatients}
                                size="md"
                                emptyMessage="입원 중인 환자가 없습니다."
                            />
                        </div>
                    </Tabs.Panel>
                </Tabs>
            </section>
        </div>
    );
};
