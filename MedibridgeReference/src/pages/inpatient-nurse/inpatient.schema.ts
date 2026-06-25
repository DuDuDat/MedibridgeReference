export type InpatientMenuIconType = 'ward' | 'medication' | 'shift-handover' | 'patient-assignment';

export interface InpatientMenuItem {
    id: string;
    label: string;
    icon: InpatientMenuIconType;
    path: string;
}

export const INPATIENT_MENU_ITEMS: InpatientMenuItem[] = [
    { id: 'status', label: '병실 현황', icon: 'ward', path: '/inpatient/status' },
    { id: 'medication', label: '투약 관리', icon: 'medication', path: '/inpatient/medication' },
    { id: 'shift-handover', label: '교대 인계', icon: 'shift-handover', path: '/inpatient/shift-handover' },
    { id: 'patient-assignment', label: '환자 배정', icon: 'patient-assignment', path: '/inpatient/patient-assignment' }
];
