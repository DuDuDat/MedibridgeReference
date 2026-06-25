export type OutpatientNurseMenuIconType = 'queue' | 'injection-order' | 'injection-history';

export interface OutpatientNurseMenuItem {
    id: string;
    label: string;
    icon: OutpatientNurseMenuIconType;
    path: string;
}

export const OUTPATIENT_NURSE_MENU_ITEMS: OutpatientNurseMenuItem[] = [
    { id: 'queue', label: '진료 대기열', icon: 'queue', path: '/outpatient-nurse/queue' },
    { id: 'injection-order', label: '주사 오더', icon: 'injection-order', path: '/outpatient-nurse/injection-order' },
    { id: 'injection-history', label: '주사 이력', icon: 'injection-history', path: '/outpatient-nurse/injection-history' }
];
