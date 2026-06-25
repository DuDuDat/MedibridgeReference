//아이콘 식별자 타입 
//사이드바에서 아이콘 그릴떄 switch문 조건으로 사용... 
//여기 없는 문자열 쓰면 에러남=>오타방지 굿 
export type ClinicalMenuIconType =
 | 'specimen-order'
 | 'result-list'
 | 'test-item-management';

 //메뉴 아이템 하나하나의 구조를 정의 
 //=> 인터페이스화로 필드구체화 
 export interface ClinicalMenuItem {
    id:string; //URL 마지막 세그먼트 비교 활성메뉴 감지 
    label: string;// 사이드바에 표시할 한글 이름 
    icon: ClinicalMenuIconType; //TYPE에서 정의한 타입만 사용하도록 허용
    path:string;  //lINK 컴포넌트 TO에 들어갈 경로이름'
 }

    //실제 메뉴목록 
    //ClinicalMenuItem[] = ClinicalMenuItem 타입 객체 배열 
    //사이드바에서 이 배열을 MAP()돌려서 메뉴렌더링해야함
    export const CLINICAL_MENU_ITEMS: ClinicalMenuItem[]= [

        {
            id: 'specimen-order',
            label :'검체 오더',
            icon : 'specimen-order',
            path :'/clinical-pathologist/specimen-order',
        },
        {
            id: 'result-list',
            label :'결과 목록',
            icon : 'result-list',
            path :'/clinical-pathologist/result-list',
        },
        {
             id: 'test-item-management',
            label :'검사 항목 관리',
            icon : 'test-item-management',
            path :'/clinical-pathologist/test-item-management',

        },
    ];
 