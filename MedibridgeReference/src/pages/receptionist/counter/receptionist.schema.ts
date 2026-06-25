export interface Patient {
    id: string; // 접수번호 (예: R260615001)
    name: string;
    birthDate: string; // 생년월일 (예: 1988-04-12)
    personalNumber: string; // 주민번호 앞자리-뒷자리첫글자 (예: 880412-1******)
    phone: string;
    department: '정형외과' | '재활의학과';
    doctor: string;
    room: string;
    receptionTime: string;
    status: '진료대기' | '진료중' | '수납대기' | '수납완료';
    billingDetails: {
        treatmentFee: number;
        radiologyFee: number;
        labFee: number;
        prescriptionFee: number;
        therapyFee: number;
    };
    symptom?: string;
    postcode?: string;
    address?: string;
    guardianName?: string;
    emergencyPhone?: string;
}

export interface ActiveReceptionPatient {
    name: string;
    birthDate: string;
    personalNumber: string;
    phone: string;
    isNew: boolean;
    appointmentTime?: string;
    postcode?: string;
    address?: string;
    department?: '정형외과' | '재활의학과';
    doctor?: string;
    symptom?: string;
    guardianName?: string;
    emergencyPhone?: string;
}

export const DEPARTMENTS = ['정형외과', '재활의학과'] as const;

export interface DoctorInfo {
    name: string;
    room: string;
}

export const DOCTORS_BY_DEPT: Record<typeof DEPARTMENTS[number], DoctorInfo[]> = {
    '정형외과': [
        { name: '김철수', room: '1진료실' },
        { name: '박재범', room: '2진료실' }
    ],
    '재활의학과': [
        { name: '이영희', room: '3진료실' },
        { name: '최성우', room: '5진료실' }
    ]
};
