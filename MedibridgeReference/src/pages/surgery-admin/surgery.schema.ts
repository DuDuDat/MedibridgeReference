export type SurgeryMenuIconType = 'surgery-order' | 'surgery-list' | 'surgery-history' | 'surgery-queue';

export interface SurgeryMenuItem {
    id: string;
    label: string;
    icon: SurgeryMenuIconType;
    path: string;
}

export const SURGERY_MENU_ITEMS: SurgeryMenuItem[] = [
    { id: 'surgery-order', label: '수술 오더', icon: 'surgery-order', path: '/surgery/surgery-order' },
    { id: 'surgery-queue', label: '수술 대기열', icon: 'surgery-queue', path: '/surgery/surgery-queue' },
    { id: 'surgery-list', label: '수술 목록', icon: 'surgery-list', path: '/surgery/surgery-list' },
    { id: 'surgery-history', label: '수술 이력', icon: 'surgery-history', path: '/surgery/surgery-history' }
];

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

export interface SurgeryReservation {
    id: string;
    orderId: string;
    patientId: string;
    patientName: string;
    surgeryName: string;
    anesthesiaType: string;
    scheduledDate: string;
    scheduledTime: string;
    surgeryRoom: string;
    wardRoom: string;
    doctorName: string;
    adminMemo: string;
    status: '예약완료' | '수술중' | '완료';
    createdAt: string;
}

export const INITIAL_SURGERY_ORDERS: SurgeryOrderData[] = [
    {
        id: 'SO20260619001',
        patientId: 'PT001',
        patientName: '강태형',
        surgeryCode: 'SU-001',
        surgeryName: '우측 요골 원위부 관혈적 정복술 및 내고정술',
        anesthesiaType: '전신마취',
        hopeDate: '2026-06-21',
        isUrgent: true,
        memo: '낙상으로 인한 우측 요골 분쇄 골절로 조기 수술 필요함. 빠른 수술 및 입원 조치 요망.',
        status: '대기',
        createdAt: '2026.06.19 09:15',
        clinic: '정형외과 1',
        doctorName: '조의사'
    },
    {
        id: 'SO20260619002',
        patientId: 'PT003',
        patientName: '최민준',
        surgeryCode: 'SU-002',
        surgeryName: '슬관절 반월상 연골판 절제술',
        anesthesiaType: '척추마취',
        hopeDate: '2026-06-23',
        isUrgent: false,
        memo: '슬관절 내측 반월상 연골판 파열 소견. 환자 통증 호소 심해 익주 중반 수술 스케줄 배정 바람.',
        status: '대기',
        createdAt: '2026.06.19 10:20',
        clinic: '정형외과 2',
        doctorName: '최의사'
    }
];

export const INITIAL_SURGERY_RESERVATIONS: SurgeryReservation[] = [];
