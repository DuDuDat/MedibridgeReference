export type RadiologyMenuIconType = 'scan-history' | 'scan-order' | 'scan-queue' | 'test-item-management';

export interface RadiologyMenuItem {
    id: string;
    label: string;
    icon: RadiologyMenuIconType;
    path: string;
}

export const RADIOLOGY_MENU_ITEMS: RadiologyMenuItem[] = [
    { id: 'scan-order', label: '촬영 오더', icon: 'scan-order', path: '/radiology-technologist/scan-order' },
    { id: 'scan-queue', label: '촬영 대기열', icon: 'scan-queue', path: '/radiology-technologist/scan-queue' },
    { id: 'scan-history', label: '촬영 이력', icon: 'scan-history', path: '/radiology-technologist/scan-history' },
    { id: 'test-item-management', label: '검사 항목', icon: 'test-item-management', path: '/radiology-technologist/test-item-management' }
];
