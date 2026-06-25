export type DoctorMenuIconType = 'history' | 'emr';

export interface DoctorMenuItem {
    id: string;
    label: string;
    icon: DoctorMenuIconType;
    path: string;
}

export const DOCTOR_MENU_ITEMS: DoctorMenuItem[] = [
    { id: 'history', label: '진료 이력', icon: 'history', path: '/doctor/history' },
    { id: 'emr', label: '전자의무기록', icon: 'emr', path: '/doctor/emr' }
];

export interface WaitingPatient {
    id: string;
    name: string;
    birthDate: string;
    age: number;
    gender: '남' | '여';
    department: string;
    state: '대기중' | '진료중' | '완료';
    receptionTime: string;
    chiefComplaint: string;
    phone: string;
    address: string;
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
}

export interface ClinicalEpisode {
    id: string;
    patientId: string;
    startDate: string;
    department: string;
    diagnosis: string;
    diagnosisCode: string;
    description: string;
    status: '진행중' | '종료';
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    prescribedMedications?: any[];
    needXray?: boolean;
    selectedJoints?: string[];
}

export const INITIAL_EPISODES: ClinicalEpisode[] = [
    {
        id: 'EP_PT001_1',
        patientId: 'PT001',
        startDate: '2026-04-02',
        department: '정형외과',
        diagnosis: '우측 요골 원위부 골절 (Rt. Wrist Distal Radius Fracture)',
        diagnosisCode: 'S52.50',
        description: '자전거 사고로 넘어진 후 발생한 우측 손목의 극심한 통증 및 종창. 골절선 확인되어 깁스 고정 치료 중.',
        status: '진행중'
    },
    {
        id: 'EP_PT001_2',
        patientId: 'PT001',
        startDate: '2026-04-12',
        department: '내과',
        diagnosis: '급성 코인두염 (감기)',
        diagnosisCode: 'J00',
        description: '인후통 및 오한 증세로 내원. 콧물과 미열 동반.',
        status: '진행중'
    },
    {
        id: 'EP_PT002_1',
        patientId: 'PT002',
        startDate: '2026-05-02',
        department: '내과',
        diagnosis: '위식도역류병',
        diagnosisCode: 'K21.9',
        description: '식후 속쓰림 및 신물 역류 증세 장기 지속. 위산분비억제제 처방 및 추적 관찰.',
        status: '진행중'
    },
    {
        id: 'EP_PT003_1',
        patientId: 'PT003',
        startDate: '2026-05-10',
        department: '정형외과',
        diagnosis: '발목의 관절막 및 인대의 탈구, 염좌 및 긴장',
        diagnosisCode: 'S93.4',
        description: '농구 경기 중 발목을 접지름. 인대 손상 의증 및 통증 경감을 위한 물리치료 중.',
        status: '진행중'
    }
];

export const INITIAL_WAITING_PATIENTS: WaitingPatient[] = [
    { id: 'PT001', name: '강태형', birthDate: '920311', age: 34, gender: '남', department: '내과', state: '대기중', receptionTime: '09:15', chiefComplaint: '3일 전부터 시작된 인후통 및 기침, 발열. 시판 종합감기약 먹었으나 호전 없음.', phone: '010-1234-5678', address: '대전광역시 서구 둔산동 123-45' },
    { id: 'PT002', name: '이유리', birthDate: '870924', age: 38, gender: '여', department: '내과', state: '대기중', receptionTime: '09:30', chiefComplaint: '식후 명치 부근의 타는 듯한 쓰림 및 신물 역류 증상, 마른 기침.', phone: '010-9876-5432', address: '대전광역시 유성구 궁동 78-9' },
    { id: 'PT003', name: '최민준', birthDate: '951102', age: 30, gender: '남', department: '정형외과', state: '진료중', receptionTime: '09:45', chiefComplaint: '어제 저녁 운동 중 우측 발목을 안쪽으로 접지름. 부종 및 디딜 때 극심한 통증.', phone: '010-5555-4444', address: '대전광역시 중구 은행동 12' },
    { id: 'PT004', name: '한지혜', birthDate: '910515', age: 35, gender: '여', department: '소아청소년과', state: '완료', receptionTime: '10:00', chiefComplaint: '환절기 비염 증상 재발로 인한 코막힘, 재채기, 맑은 콧물 호소.', phone: '010-8888-9999', address: '대전광역시 동구 용전동 56-7' }
];
