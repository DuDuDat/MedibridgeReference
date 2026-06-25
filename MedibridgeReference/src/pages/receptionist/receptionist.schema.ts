export type MenuIconType = 
    | 'counter'
    | 'reservation-add-change'
    | 'reservation-search'
    | 'hospitalization-procedure'
    | 'leave-procedure'
    | 'inpatient-status'
    | 'patient-document';

export interface MenuItem {
    id: string;
    label: string;
    iconType: MenuIconType;
}

export const MENU_ITEMS: MenuItem[] = [
    { id: 'counter', label: '접수/수납', iconType: 'counter' },
    { id: 'reservation-add-change', label: '예약 추가/변경', iconType: 'reservation-add-change' },
    { id: 'reservation-search', label: '예약 조회', iconType: 'reservation-search' },
    { id: 'hospitalization-procedure', label: '입원 수속', iconType: 'hospitalization-procedure' },
    { id: 'leave-procedure', label: '퇴원 수속', iconType: 'leave-procedure' },
    { id: 'inpatient-status', label: '입/퇴원 현황', iconType: 'inpatient-status' },
    { id: 'patient-document', label: '서류 발급', iconType: 'patient-document' }
];
