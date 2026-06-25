import axios from "axios";


//BASE URL - API 요청용 URL
const BASE = '/api/clinical-pathologist/test-items';

/* 공통코드 매핑  */
// db는 코드값으로 저장 프론트는 한글로 표시 
export const SPECIMEN_TYPE_TO_LABEL: Record<string, string> ={
    X01: '혈액',
    X02: '요',
    X03: '체액',
};

export const LABEL_TO_SPECIMEN_TYPE: Record<string, string> ={
    혈액: 'X01',
    요 : 'X02',
    체액: 'X03',
};

//백엔드 응답 타입 
export interface TestItemVO{
    itemCode: string;
    itemName: string;
    specimentType : string;
    minNormal : number;
    maxNormal : number;
    unit : string;
}

//API 함수들 

// 1.목록조회 

export const getTestItems =async (specimentType?: string) => {
    const params : Record<string,string> = {};
    if (specimentType) params.specimentType=specimentType;

    const res = await axios.get<TestItemVO[]>(BASE, { params });
    
    return res.data;
};

// 2. 등록
export const createTestItem = async (body: TestItemVO) =>{
    const res =await axios.post<TestItemVO>(BASE,body);
    return res.data;
};

// 수정 
export const updateTestItem = async (itemCode: string, body: Omit<TestItemVO, 'itemCode'>) => {
        const res = await axios.put<TestItemVO>(`${BASE}/${itemCode}`, body);
        return res.data;
}

// 삭제 
export const deleteTestItem = async (itemCode: string) => {
    await axios.delete(`${BASE}/${itemCode}`);
};