export type ClinicalMenuIconType = 'specimen-order' | 'test-history' | 'test-item-management';

export interface ClinicalMenuItem {
    id: string;
    label: string;
    icon: ClinicalMenuIconType;
    path: string;
}

export const CLINICAL_MENU_ITEMS: ClinicalMenuItem[] = [
    { id: 'specimen-order', label: '검체 오더', icon: 'specimen-order', path: '/clinical-pathologist/specimen-order' },
    { id: 'test-history', label: '검사 이력', icon: 'test-history', path: '/clinical-pathologist/test-history' },
    { id: 'test-item-management', label: '검사 항목', icon: 'test-item-management', path: '/clinical-pathologist/test-item-management' }
];
