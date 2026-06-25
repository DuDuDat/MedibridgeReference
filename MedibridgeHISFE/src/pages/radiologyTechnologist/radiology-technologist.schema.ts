// 아이콘 타입 설정
export type RadiologyMenuIconType = 'chart' | 'clock' | 'photo' | 'item'

// 메뉴 인터페이스 생성
export interface RadiologyMenuItem {
    id : string;
    label : string;
    icon : RadiologyMenuIconType;
    path : string;
}

// 메뉴들 미리 정하기
export const RADIOLOGY_MENU_ITEMS : RadiologyMenuItem[] = [
    {id : 'scan-order', label : '촬영 오더', icon: 'chart', path : '/radiology-technologist/scan-order'},
    {id : 'scan-queue', label : '촬영 대기열', icon: 'clock', path : '/radiology-technologist/scan-queue'},
    {id : 'scan-history', label : '촬영 이력', icon: 'photo', path : '/radiology-technologist/scan-history'},
    {id : 'test-item', label : '검사 목록', icon: 'item', path : '/radiology-technologist/test-item'},
]