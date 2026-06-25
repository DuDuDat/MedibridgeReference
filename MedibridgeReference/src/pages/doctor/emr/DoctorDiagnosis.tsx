import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useOutletContext } from 'react-router-dom';
import styles from './DoctorDiagnosis.module.css';
import { Input } from '../../../components/Input';
import { FormControl } from '../../../components/FormControl';
import { Dropdown } from '../../../components/Dropdown';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { Textarea } from '../../../components/Textarea';
import { Tabs } from '../../../components/Tabs';
import type { WaitingPatient, ClinicalEpisode } from '../doctor.schema';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title as ChartTitle,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    ChartTitle,
    Tooltip,
    Legend,
    Filler
);

interface IssuedDocType {
    id: string;
    name: string;
    price: number;
}

const DOCUMENT_TYPES: IssuedDocType[] = [
    { id: 'doc_general', name: '일반진단서', price: 15000 },
    { id: 'doc_opinion', name: '소견서', price: 10000 }
];

const PAGE_THEME_COLOR = 'blue';

interface Disease {
    code: string;
    name: string;
}

const DISEASES: Disease[] = [
    { code: 'S52.50', name: '우측 요골 원위부 골절 (Rt. Wrist Distal Radius Fracture)' },
    { code: 'J00', name: '급성 코인두염 (감기)' },
    { code: 'J02.9', name: '급성 인두염 (목감기)' },
    { code: 'J20.9', name: '급성 기관지염' },
    { code: 'K21.9', name: '위식도역류병' },
    { code: 'K29.7', name: '상세불명의 위염' },
    { code: 'S93.4', name: '발목의 관절막 및 인대의 탈구, 염좌 및 긴장' },
    { code: 'J30.4', name: '상세불명의 알레르기성 비염' }
];

export interface SurgeryOrder {
    id: string;
    patientId: string;
    patientName: string;
    surgeryCode: string;
    surgeryName: string;
    anesthesiaType: string;
    hopeDate: string;
    isUrgent: boolean;
    memo: string;
    status: '대기' | '예약완료' | '취소됨';
    createdAt: string;
}

export interface SurgeryMasterItem {
    id: string;
    code: string;
    name: string;
    defaultAnesthesia: string;
}

export const MASTER_SURGERIES: SurgeryMasterItem[] = [
    { id: 'surg_wrist', code: 'SU-001', name: '우측 요골 원위부 관혈적 정복술 및 내고정술', defaultAnesthesia: '전신마취' },
    { id: 'surg_knee', code: 'SU-002', name: '슬관절 반월상 연골판 절제술', defaultAnesthesia: '척추마취' },
    { id: 'surg_spine', code: 'SU-003', name: '요추 미세현미경하 추간판 절제술', defaultAnesthesia: '전신마취' },
    { id: 'surg_tonsil', code: 'SU-004', name: '편도 절제술 (Tonsillectomy)', defaultAnesthesia: '전신마취' },
    { id: 'surg_cataract', code: 'SU-005', name: '백내장 초음파 유화술 및 인공수정체 삽입술', defaultAnesthesia: '국소마취' },
    { id: 'surg_appendix', code: 'SU-006', name: '복강경하 충수절제술 (Laparoscopic Appendectomy)', defaultAnesthesia: '전신마취' },
    { id: 'surg_gall', code: 'SU-007', name: '복강경하 담낭절제술 (Laparoscopic Cholecystectomy)', defaultAnesthesia: '전신마취' }
];

interface PrescribedMedication {
    name: string;
    dosage: number;
    frequency: number;
    days: number;
    addedAt?: number;
}


const MOCK_AI_SUMMARIES: Record<string, string> = {
    'PT001': 'Rt. 우측 요골 원위부 골절 에피소드가 2026.04.02부터 이어지고 있습니다. 최근 기록 기준으로 통증은 감소했고 기능 회복을 확인 중입니다.\n2026.05.14 골유합 진행. 석고 제거 고려.\n2026.06.14 골유합 완료 단계. 양호한 경과.',
    'PT002': '역류성 식도염 증상이 2026.05.02부터 장기 지속 중입니다. 식도 점막 손상 회복 추이를 관찰하고 있으며, 식습관 개선 병행이 적극 권장됩니다.',
    'PT003': '우측 슬관절(무릎) 부종 및 인대 염좌 소견이 관찰되었으며 보조기 착용 및 무리한 운동 제한이 지시되었습니다. 온열치료가 통증 경감에 유효한 상태입니다.',
    'PT004': '알레르기성 비염 증상이 계절 변화마다 재발하고 있습니다. 기침 및 코막힘 증상 경감을 위해 항히스타민제 장기 복용과 집안 먼지 제거 환경 소독이 필요합니다.'
};

export interface EpisodeHistoryItem {
    date: string;
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    prescribedMedications?: { name: string; dosage: number; frequency: number; days: number; status?: '완료' | '미완료' }[];
}

export const MOCK_EPISODE_HISTORY: Record<string, EpisodeHistoryItem[]> = {
    'EP_PT001_1': [
        {
            date: '2026.06.14',
            subjective: '일상 동작 가능. 무거운 물건 들 때 경미한 통증.',
            objective: '압통 음성. ROM 거의 정상 회복.',
            assessment: '골유합 완료 단계. 양호한 경과.',
            plan: '금일 추시 X-ray 및 혈액 검사. 재활 지속.',
            prescribedMedications: [
                { name: '타이레놀 ER서방정 650mg (Acetaminophen)', dosage: 1, frequency: 3, days: 3, status: '미완료' }
            ]
        },
        {
            date: '2026.05.14',
            subjective: '통증 거의 소실. 손목 강직감 호소.',
            objective: '가골 형성 양호. 정렬 상태 유지.',
            assessment: '골유합 진행. 석고 제거 고려.',
            plan: '석고 제거. 손목 ROM 재활 운동 교육. MRI로 연부조직 평가.',
            prescribedMedications: [
                { name: '낙센에프정 500mg (Naproxen)', dosage: 1, frequency: 2, days: 7, status: '완료' }
            ]
        },
        {
            date: '2026.04.30',
            subjective: '석고 깁스 고정 부위 내부의 심한 가려움증 호소 및 발한 증상.',
            objective: '깁스 틈새로 피부 발적 부재 확인. 석고 외부 오염이나 파손 흔적 없음.',
            assessment: '깁스 장기 착용으로 인한 일시적 피부 소양감.',
            plan: '석고 내 습기 차단 요령(냉풍건조) 교육. 경구용 소양감 완화제 처방.'
        },
        {
            date: '2026.04.15',
            subjective: '우측 손가락 끝 부위의 간헐적인 저림 현상 및 이물감 호소.',
            objective: '말초 순환 상태 정상(CRT 2초 미만). 신경학적 검사 상 심부 건반사 정상.',
            assessment: '석고 고정 압박에 의한 일시적인 표재 신경 자극.',
            plan: '부종 예방을 위한 손가락 거상 및 능동 운동 격려. 신경 보호제 단기 처방.'
        },
        {
            date: '2026.04.02',
            subjective: '자전거 주행 중 넘어져 발생한 우측 손목의 극심한 동통, 변형 및 종창 호소.',
            objective: '우측 손목의 뚜렷한 골변형 및 피하 출혈. 단순 방사선 상 요골 원위부 전위성 골절선 확인.',
            assessment: '우측 요골 원위부 골절 (Rt. Wrist Distal Radius Fracture)',
            plan: '도수정복술(Closed Reduction) 시행 후 단하지 석고 고정(Short Arm Cast). 붓기 완화 후 재평가.'
        },
        {
            date: '2026.03.15',
            subjective: '환절기 기온 변화 이후 기침과 재채기, 물처럼 흐르는 맑은 콧물 증세 호소.',
            objective: '비경 검사 상 하비갑개 점막의 경도 충혈 및 부종 관찰. 폐포음 청진 상 특이 소견 없음.',
            assessment: '알레르기성 비염의 급성 악화.',
            plan: '항히스타민제 및 국소 스테로이드 비강 분무제 처방. 외출 시 마스크 착용 교육.'
        },
        {
            date: '2026.02.20',
            subjective: '3일 전부터 시작된 젖은 기침 및 다량의 누런 가래 증세와 미열 소견.',
            objective: '체온 37.4도. 양측 폐하 구역에서 천명음 부재. 인후두 점막의 충혈 관찰.',
            assessment: '급성 기관지염 (Acute Bronchitis)',
            plan: '진해거담제 및 소염제 5일 처방. 증상 지속 시 단순 흉부 방사선 검사 고려.'
        },
        {
            date: '2026.01.10',
            subjective: '과도한 업무 누적으로 인한 만성적인 전신 피로 및 양측 어깨 근육의 심한 뭉침 호소.',
            objective: '양측 상부 승모근에 다발성 압통점 관찰. 경추 관절 가동 범위는 정상 범위 유지.',
            assessment: '근막통증증후군 (Myofascial Pain Syndrome)',
            plan: '근이완제 및 비스테로이드성 소염제 처방. 온열 물리치료 및 스트레칭 요령 지도.'
        },
        {
            date: '2025.12.15',
            subjective: '추운 날씨로 인해 아침 기상 시 손가락 마디의 일시적인 뻣뻣함 및 경미한 뻐근함 호소.',
            objective: '손가락 관절 부위의 발적, 열감, 부종 부재. 관절 기능 평가 상 정상 가동 확인.',
            assessment: '한랭 노출에 따른 근골격계 경도 관절통.',
            plan: '외출 시 방한 장갑 착용 지도. 파라핀 베스 치료법 안내 및 경과 관찰.'
        },
        {
            date: '2025.11.05',
            subjective: '식후 명치 부위의 타는 듯한 쓰림 증상 및 신물이 식도로 역류하는 느낌 호소.',
            objective: '검상돌기 하부 압통 경미함. 심와부 부위에 뚜렷한 복부 팽만 없음.',
            assessment: '위식도 역류병 의증 (GERD suspect)',
            plan: '위산분비억제제(PPI) 2주 투약 처방. 식후 즉시 눕지 않기 등 생활 습관 교정 교육.'
        },
        {
            date: '2025.10.12',
            subjective: '전신 피부의 심한 건조함 및 주로 야간에 악화되는 가려움증 호소.',
            objective: '양측 하지 및 전완부 피부 표면의 건조화 및 인설 관찰. 긁음으로 인한 2차 상처 없음.',
            assessment: '건성 피부염 (Asteatotic Eczema)',
            plan: '저자극 보습 크림 수시 도포 교육. 단기적인 약한 스테로이드 연고 및 항히스타민제 처방.'
        },
        {
            date: '2025.09.01',
            subjective: '조깅 중 왼쪽 발목을 가볍게 접지른 후 걷기가 약간 불편하고 뻐근함.',
            objective: '좌측 외측 복사뼈 전방 부위에 미세 압통. 뚜렷한 반출혈 및 종창 부재. 체중 부하 가능.',
            assessment: '좌측 발목 경도 외측 인대 염좌 (Grade I Sprain)',
            plan: '냉찜질(RICE 요령) 지도. 일주일간 무리한 달리기 중단 교육. 소염제 처방.'
        }
    ],
    'EP_PT001_2': [
        {
            date: '2026.04.12',
            subjective: '인후통 및 오한 증세 호소. 기침 동반.',
            objective: '체온 37.8도. 편도 비대 관찰됨.',
            assessment: '급성 코인두염 (감기)',
            plan: '항생제 및 진통소염제 처방. 안정 가료 지시.',
            prescribedMedications: [
                { name: '아목시실린 캅셀 500mg', dosage: 1, frequency: 3, days: 5, status: '완료' },
                { name: '타이레놀정 500mg', dosage: 1, frequency: 3, days: 5, status: '완료' }
            ]
        }
    ],
    'EP_PT002_1': [
        {
            date: '2026.05.02',
            subjective: '식후 속쓰림 및 신물 역류 증세 장기 지속.',
            objective: '검상돌기 하부 압통 경미함.',
            assessment: '위식도역류병',
            plan: '위산분비억제제(PPI) 2주 투약 처방. 식습관 조절 교육.',
            prescribedMedications: [
                { name: '넥시움정 20mg (Esomeprazole)', dosage: 1, frequency: 1, days: 14, status: '완료' }
            ]
        }
    ],
    'EP_PT003_1': [
        {
            date: '2026-05-10',
            subjective: '농구 중 발목을 접지른 후 보행 시 통증 호소.',
            objective: '외측 복사뼈 부위 부종 및 압통 확인.',
            assessment: '발목의 외측인대 염좌',
            plan: '반깁스 고정 및 냉찜질. 물리치료 및 진통소염제 처방.',
            prescribedMedications: [
                { name: '낙센정 250mg (Naproxen)', dosage: 1, frequency: 2, days: 7, status: '완료' }
            ]
        }
    ]
};

// Mock imaging files (xray, ct)
const MOCK_IMAGING_DATA: Record<string, Array<{ id: string; type: 'XRAY' | 'CT' | 'MRI' | 'US'; label: string; date: string; url: string; findings?: string }>> = {
    'PT001': [
        { id: 'img1', type: 'XRAY', label: 'Chest PA (흉부 엑스레이)', date: '2026.06.15', url: '/images/xray_chest.png', findings: '흉부 전후방 방사선 검사 결과, 양측 폐야에 특이 침윤이나 병변 없음. 심비대 소견 없으며 정상 범위의 흉부 소견.' },
        { id: 'img2', type: 'CT', label: 'Brain CT (두부 CT)', date: '2026.05.20', url: '/images/ct_brain.png', findings: '뇌 전산화단층촬영 결과, 실질 내 급성 출혈(ICH) 및 저음영의 허혈성 병변 관찰되지 않음. 중선 변위 없음.' },
        { id: 'img1_mri', type: 'MRI', label: 'Rt. Wrist MRI (우측 손목 MRI)', date: '2026.05.15', url: '/images/ct_brain.png', findings: '우측 요골 원위부 골절 부위 MRI 결과, 골절선 주변의 골유합 과정이 순조롭게 이행 중. 주변 연부조직 부종 호전됨.' },
        { id: 'img1_us', type: 'US', label: 'Rt. Wrist Ultrasound (우측 손목 초음파)', date: '2026.04.10', url: '/images/xray_chest.png', findings: '우측 손목 관절 초음파 결과, 신전건 및 굴곡건에 활액막염 소견 관찰되지 않으며 미세한 관절 내 삼출액 외 특이사항 없음.' },
        { id: 'img_xray_1', type: 'XRAY', label: 'Rt. Hand AP/Lat (우측 손 AP/측면 엑스레이)', date: '2026.06.12', url: '/images/xray_chest.png', findings: '우측 수근골 및 지골 방사선 검사 결과, 미세 골절선이나 탈구 소견 관찰되지 않음. 관절 간격은 정상 범위 내 보존됨.' },
        { id: 'img_xray_2', type: 'XRAY', label: 'Lt. Knee AP/Lat (좌측 무릎 AP/측면 엑스레이)', date: '2026.06.08', url: '/images/xray_chest.png', findings: '좌측 무릎 방사선 결과, 대퇴-경골 관절 간격의 비대칭적 협착 소견 없음. 관절면 주변 골극 형성이나 골경화 소견 안 됨.' },
        { id: 'img_xray_3', type: 'XRAY', label: 'L-Spine AP/Lat (요추 AP/측면 엑스레이)', date: '2026.05.28', url: '/images/xray_chest.png', findings: '요추 방사선 결과, 척추체 정렬 상태 양호함. 요추 4-5번 간격이 다소 좁아 보이나 유의미한 퇴행성 척추증 소견은 없음.' },
        { id: 'img_xray_4', type: 'XRAY', label: 'Rt. Shoulder AP (우측 어깨 엑스레이)', date: '2026.05.10', url: '/images/xray_chest.png', findings: '우측 견관절 방사선 검사 상 상완골두와 관절와 정렬 정상. 견봉 하 공간 간격 양호하며 석회화 소견 관찰되지 않음.' },
        { id: 'img_xray_5', type: 'XRAY', label: 'Paranasal Sinus Series (부비동 엑스레이)', date: '2026.04.25', url: '/images/xray_chest.png', findings: '부비동 방사선 검사 결과, 양측 상악동 내 공기 음영(pneumatization) 양호. 액체 고임이나 점막 비후 소견 관찰되지 않음.' },
        { id: 'img_ct_1', type: 'CT', label: 'Abdomen CT (복부 CT)', date: '2026.06.05', url: '/images/ct_brain.png', findings: '복부 3D CT 검사 상 간 실질 내 지방 침착(경도 지방간)이 관찰되나 담낭염, 췌장염, 급성 충수염 등 응급 병변 없음.' },
        { id: 'img_ct_2', type: 'CT', label: 'Chest CT (흉부 CT)', date: '2026.05.30', url: '/images/ct_brain.png', findings: '흉부 CT 결과, 양측 폐야에 활동성 결핵이나 종괴 등 악성 의심 병변 없음. 종격동 내 림프절 비대 소견 없음.' },
        { id: 'img_ct_3', type: 'CT', label: 'L-Spine CT (요추 CT)', date: '2026.05.18', url: '/images/ct_brain.png', findings: '요추 CT 결과, L4-5 및 L5-S1 디스크 중심성 팽윤 관찰되나 신경근을 직접 압박하는 심한 탈출 소견은 없음.' },
        { id: 'img_ct_4', type: 'CT', label: 'Neck CT (경부 CT)', date: '2026.04.30', url: '/images/ct_brain.png', findings: '경부 CT 결과, 침샘 및 갑상선 크기와 음영 정상 범위 내 존재. 경부 경정맥 주변 림프절염 의심 병변 관찰 안 됨.' },
        { id: 'img_ct_5', type: 'CT', label: 'HRCT Chest (고해상도 흉부 CT)', date: '2026.03.15', url: '/images/ct_brain.png', findings: '고해상도 흉부 CT 상 간질성 폐질환이나 기관지 확장증 소견 없음. 폐문부 대동맥 및 심장 크기 정상.' },
        { id: 'img_mri_1', type: 'MRI', label: 'L-Spine MRI (요추 MRI)', date: '2026.06.02', url: '/images/ct_brain.png', findings: '요추 MRI 판독 결과, L4-5 디스크 후방 탈출로 경도의 신경공 협착 동반. 척추관 협착증 소견 관찰되며 추적 관찰 요함.' },
        { id: 'img_mri_2', type: 'MRI', label: 'Brain MRI (뇌 MRI)', date: '2026.05.25', url: '/images/ct_brain.png', findings: '뇌 MRI 판독 결과, 뇌경색이나 미세 출혈 흔적 관찰되지 않음. 대뇌 위축 소견 연령 대비 정상 범위 내 존재.' },
        { id: 'img_mri_3', type: 'MRI', label: 'Lt. Knee MRI (좌측 무릎 MRI)', date: '2026.05.08', url: '/images/ct_brain.png', findings: '좌측 무릎 MRI 판독 결과, 내측 반월상 연골판 후각부의 미세 신호증가(1단계 퇴행성 변화) 관찰되나 완전 파열 소견 없음.' },
        { id: 'img_mri_4', type: 'MRI', label: 'C-Spine MRI (경추 MRI)', date: '2026.04.18', url: '/images/ct_brain.png', findings: '경추 MRI 결과, C5-6 및 C6-7 디스크 경도 팽윤으로 인한 경미한 신경근 자극 관찰됨. 척추관 압박 소견 없음.' },
        { id: 'img_mri_5', type: 'MRI', label: 'Rt. Shoulder MRI (우측 어깨 MRI)', date: '2026.03.20', url: '/images/ct_brain.png', findings: '우측 견관절 MRI 상 회전근개 건염(Tendinopathy) 및 극상근 건 부분 파열 가능성 존재. 견봉하 점액낭염 동반.' },
        { id: 'img_us_1', type: 'US', label: 'Abdomen Ultrasound (복부 초음파)', date: '2026.06.14', url: '/images/xray_chest.png', findings: '복부 초음파 상 신장 내 결석 없음. 담낭 내 0.3cm 크기의 소량의 담낭 용종 관찰되어 6개월 후 추적 초음파 권장.' },
        { id: 'img_us_2', type: 'US', label: 'Thyroid Ultrasound (갑상선 초음파)', date: '2026.06.01', url: '/images/xray_chest.png', findings: '갑상선 초음파 상 좌엽 하극에 0.4cm 크기의 단순 낭종(cyst) 관찰됨. 양성 범주 내 병변으로 추가 조치 불요.' },
        { id: 'img_us_3', type: 'US', label: 'Carotid Doppler (경동맥 초음파)', date: '2026.05.12', url: '/images/xray_chest.png', findings: '경동맥 도플러 초음파 결과, 내경동맥 분지부의 죽상경화반(plaque) 관찰 안 됨. 혈류 속도 정상 범위 내 존재.' },
        { id: 'img_us_4', type: 'US', label: 'Breast Ultrasound (유방 초음파)', date: '2026.04.20', url: '/images/xray_chest.png', findings: '양측 유방 초음파 검사 결과, BI-RADS Category 2 (양성 단순 낭종) 외 악성을 시사하는 국소 종괴 발견되지 않음.' },
        { id: 'img_us_5', type: 'US', label: 'Cardiac Echo (심장 초음파)', date: '2026.03.05', url: '/images/xray_chest.png', findings: '심장 초음파 결과, 좌심실 구출률(EF) 62%로 심수축력 정상 보존됨. 유의미한 승모판 또는 대동맥판 역류 없음.' },
        { id: 'img_xray_6', type: 'XRAY', label: 'Pelvis AP (골반 엑스레이)', date: '2026.03.10', url: '/images/xray_chest.png', findings: '골반 방사선 상 대퇴골두 괴사 소견 없음. 고관절 내 관절 간격 대칭적이며 골반골 골절이나 변형 없음.' },
        { id: 'img_xray_7', type: 'XRAY', label: 'Lt. Foot AP/Lat (좌측 발 엑스레이)', date: '2026.03.02', url: '/images/xray_chest.png', findings: '좌측 족부 방사선 상 중족골 및 족지골 정렬 양호. 미세 골절선 발견되지 않으며 종골 석회화 소견 없음.' },
        { id: 'img_xray_8', type: 'XRAY', label: 'Rt. Elbow AP/Lat (우측 팔꿈치 엑스레이)', date: '2026.02.25', url: '/images/xray_chest.png', findings: '우측 주관절 방사선 상 주두 및 요골두 정렬 정상. 관절강 내 삼출액으로 인한 후방 지방 패드 징후 없음.' },
        { id: 'img_xray_9', type: 'XRAY', label: 'C-Spine AP/Lat (경추 엑스레이)', date: '2026.02.18', url: '/images/xray_chest.png', findings: '경추 방사선 상 경추 C자형 만곡이 다소 감소하여 일자목 소견을 보임. 골극 형성이나 협착 소견 없음.' },
        { id: 'img_xray_10', type: 'XRAY', label: 'Rib Detail (갈비뼈 엑스레이)', date: '2026.02.10', url: '/images/xray_chest.png', findings: '갈비뼈 전후방 방사선 상 좌/우 늑골 내 뚜렷한 골절선이나 전위 소견 관찰되지 않음. 기흉 소견 없음.' },
        { id: 'img_xray_11', type: 'XRAY', label: 'Lt. Hand AP/Lat (좌측 손 엑스레이)', date: '2026.02.01', url: '/images/xray_chest.png', findings: '좌측 손 방사선 상 지골 골절이나 골 파괴 병변 없음. 류마티스 관절염 의심 소견인 관절주변 골감소 안 됨.' },
        { id: 'img_xray_12', type: 'XRAY', label: 'Rt. Femur AP/Lat (우측 대퇴골 엑스레이)', date: '2026.01.20', url: '/images/xray_chest.png', findings: '우측 대퇴골 방사선 결과, 골피질 연속성 정상 유지. 골수강 내 비정상적인 골침윤이나 골성 파괴 부재.' },
        { id: 'img_xray_13', type: 'XRAY', label: 'Skull AP/Lat (두개골 엑스레이)', date: '2026.01.10', url: '/images/xray_chest.png', findings: '두개골 방사선 상 선상 골절(linear fracture)이나 함몰 골절선 없음. 정상 범위의 두개골 피질 두께 유지.' },
        { id: 'img_ct_6', type: 'CT', label: 'Spine CT (척추 CT)', date: '2026.03.12', url: '/images/ct_brain.png', findings: '척추 CT 결과, 요추체 후방 골극 형성이 관찰되며 척추추간판 탈출에 의한 경도의 경막낭 압박 소견 동반됨.' },
        { id: 'img_ct_7', type: 'CT', label: 'Pelvis CT (골반 CT)', date: '2026.03.01', url: '/images/ct_brain.png', findings: '골반 CT 상 엉치엉덩관절(SI joint) 내 염증성 변화 관찰되지 않음. 골반강 내 림프절 비대 및 이상 액체 저류 없음.' },
        { id: 'img_ct_8', type: 'CT', label: 'Temporal CT (측두골 CT)', date: '2026.02.20', url: '/images/ct_brain.png', findings: '측두골 CT 결과, 중이강 및 유돌동 기실 내 공기 음영 양호. 이소골 연쇄의 단절이나 내이 구조 기형 소견 없음.' },
        { id: 'img_ct_9', type: 'CT', label: 'PNS CT (부비동 CT)', date: '2026.02.15', url: '/images/ct_brain.png', findings: '부비동 CT 상 좌측 상악동 내 경미한 점막 비후(mucosal thickening) 관찰되나 배설공 폐쇄 소견 없음.' },
        { id: 'img_ct_10', type: 'CT', label: 'Liver CT (간 CT)', date: '2026.02.05', url: '/images/ct_brain.png', findings: '간 Dynamic CT 상 S6 구역에 0.8cm 크기의 양성 낭종 관찰됨. 간경화 징후나 문맥 고혈압 소견은 없음.' },
        { id: 'img_ct_11', type: 'CT', label: 'Pancreas CT (췌장 CT)', date: '2026.01.28', url: '/images/ct_brain.png', findings: '췌장 CT 상 실질 내 위축이나 췌관 확장 소견 없음. 주변 지방 조직의 괴사나 침윤 소견 관찰되지 않음.' },
        { id: 'img_ct_12', type: 'CT', label: 'Renal CT (신장 CT)', date: '2026.01.15', url: '/images/ct_brain.png', findings: '신장 CT 상 양측 신실질 내 수신증(hydronephrosis) 소견 없으며 요관 내 결석이나 석회화 병변 없음.' },
        { id: 'img_ct_13', type: 'CT', label: 'Cardiac 3D CT (심장 3D CT)', date: '2026.01.05', url: '/images/ct_brain.png', findings: '심장 3D CT 결과, 좌전하행관상동맥(LAD) 내 경미한 칼슘 침착 관찰되나 협착률은 30% 미만으로 판단됨.' },
        { id: 'img_mri_6', type: 'MRI', label: 'Rt. Knee MRI (우측 무릎 MRI)', date: '2026.03.08', url: '/images/ct_brain.png', findings: '우측 무릎 MRI 상 전방십자인대 및 후방십자인대 연속성 양호. 외측 반월상 연골판 내 미세 신호증가 관찰.' },
        { id: 'img_mri_7', type: 'MRI', label: 'Rt. Ankle MRI (우측 발목 MRI)', date: '2026.02.28', url: '/images/ct_brain.png', findings: '우측 족관절 MRI 상 전거비인대(ATFL) 주변에 경도의 부종 관찰되나 인대의 유의미한 단열은 없음.' },
        { id: 'img_mri_8', type: 'MRI', label: 'Lt. Wrist MRI (좌측 손목 MRI)', date: '2026.02.14', url: '/images/ct_brain.png', findings: '좌측 손목 MRI 상 삼각섬유연골복합체(TFCC) 손상 의심 병변 관찰 안 됨. 수근관 내 정중신경 압박 소견 없음.' },
        { id: 'img_mri_9', type: 'MRI', label: 'Hip Joint MRI (고관절 MRI)', date: '2026.02.02', url: '/images/ct_brain.png', findings: '고관절 MRI 상 비구순 파열 소견 관찰되지 않으며 대통전자 점액낭염 등 주변 연부조직 염증 없음.' },
        { id: 'img_mri_10', type: 'MRI', label: 'Shoulder MRI (어깨 MRI)', date: '2026.01.22', url: '/images/ct_brain.png', findings: '견관절 MRI 상 회전근개 중 극하근 건염 소견 관찰됨. 관절와순(Labrum)의 전위 파열 병변은 없음.' },
        { id: 'img_mri_11', type: 'MRI', label: 'Cardiac MRI (심장 MRI)', date: '2026.01.12', url: '/images/ct_brain.png', findings: '심장 MRI 결과, 심근 벽 내 비정상적인 지연 조영 증강 관찰되지 않음. 심근병증이나 협심증 징후 부재.' },
        { id: 'img_mri_12', type: 'MRI', label: 'Pelvis MRI (골반 MRI)', date: '2026.01.02', url: '/images/ct_brain.png', findings: '골반 MRI 결과, 방광 및 전립선 주변 구조물 정상. 자궁 내막 두께 정상 범위 내 존재하며 난소 내 특이 소견 없음.' },
        { id: 'img_us_6', type: 'US', label: 'Gallbladder Ultrasound (담낭 초음파)', date: '2026.03.04', url: '/images/xray_chest.png', findings: '담낭 초음파 상 담낭벽 비후 없으며 급성 담낭염을 시사하는 초음파적 머피 징후(Murphy sign) 음성.' },
        { id: 'img_us_7', type: 'US', label: 'Renal Ultrasound (신장 초음파)', date: '2026.02.22', url: '/images/xray_chest.png', findings: '신장 초음파 상 좌/우 신장 크기 정상 유지. 신우 내 뚜렷한 수신증이나 요로 결석 징후 관찰 안 됨.' },
        { id: 'img_us_8', type: 'US', label: 'Pelvis Ultrasound (골반 초음파)', date: '2026.02.12', url: '/images/xray_chest.png', findings: '골반 초음파 검사 결과, 직장 주위 액체 고임 없으며 하복부 내 주요 혈관계 비정상적인 확장 소견 없음.' },
        { id: 'img_us_9', type: 'US', label: 'Soft Tissue US (연부조직 초음파)', date: '2026.01.30', url: '/images/xray_chest.png', findings: '연부조직 초음파 상 좌측 대퇴부 피하 지방층 내 1.5cm 크기의 양성 지방종(lipoma) 관찰. 경계 뚜렷함.' },
        { id: 'img_us_10', type: 'US', label: 'Scrotal Ultrasound (음낭 초음파)', date: '2026.01.18', url: '/images/xray_chest.png', findings: '음낭 초음파 결과, 부고환 내 미세 단순 낭종 외 특이 소견 없음. 고환 내 혈류 양호하며 음낭수종 없음.' },
        { id: 'img_us_11', type: 'US', label: 'Rt. Shoulder Ultrasound (우측 어깨 초음파)', date: '2026.01.08', url: '/images/xray_chest.png', findings: '우측 견관절 초음파 결과, 극상근 건 내 석회화 침착 의심 병변 없음. 견봉하 점액낭 두께 정상.' },
        { id: 'img_us_12', type: 'US', label: 'Lt. Knee Ultrasound (좌측 무릎 초음파)', date: '2026.01.01', url: '/images/xray_chest.png', findings: '좌측 무릎 초음파 결과, 슬와부 베이커 낭종 소견 없음. 내측 및 외측 측부인대의 두께와 연속성 정상.' }
    ],
    'PT002': [
        { id: 'img3', type: 'XRAY', label: 'Chest PA (흉부 엑스레이)', date: '2026.06.16', url: '/images/xray_chest.png', findings: '특이 소견 없음.' }
    ],
    'PT003': [
        { id: 'img4', type: 'XRAY', label: 'Rt. Ankle AP/Lat (우측 발목 엑스레이)', date: '2026.06.18', url: '/images/xray_chest.png', findings: '특이 소견 없음.' }
    ],
    'PT004': [
        { id: 'img5', type: 'XRAY', label: 'Chest PA (흉부 엑스레이)', date: '2026.06.10', url: '/images/xray_chest.png', findings: '특이 소견 없음.' }
    ]
};

// Mock lab trends
interface TrendValue {
    val: number;
    status: 'normal' | 'high' | 'low';
}
interface TrendItem {
    name: string;
    refRange: string;
    unit: string;
    values: TrendValue[];
}
interface PatientTrend {
    dates: string[];
    items: TrendItem[];
}
const MOCK_TEST_TRENDS: Record<string, PatientTrend> = {
    'PT001': {
        dates: ['2026.04.02', '2026.05.14', '2026.06.18'],
        items: [
            {
                name: 'WBC (백혈구 수)',
                refRange: '4.0 - 10.0',
                unit: '10^3/μL',
                values: [
                    { val: 6.2, status: 'normal' },
                    { val: 5.8, status: 'normal' },
                    { val: 11.2, status: 'high' }
                ]
            },
            {
                name: 'CRP (C-반응성 단백)',
                refRange: '0.0 - 0.5',
                unit: 'mg/dL',
                values: [
                    { val: 0.1, status: 'normal' },
                    { val: 0.2, status: 'normal' },
                    { val: 3.2, status: 'high' }
                ]
            },
            {
                name: 'AST (SGOT)',
                refRange: '0 - 40',
                unit: 'U/L',
                values: [
                    { val: 24, status: 'normal' },
                    { val: 22, status: 'normal' },
                    { val: 28, status: 'normal' }
                ]
            },
            {
                name: 'ALT (SGPT)',
                refRange: '0 - 41',
                unit: 'U/L',
                values: [
                    { val: 21, status: 'normal' },
                    { val: 19, status: 'normal' },
                    { val: 25, status: 'normal' }
                ]
            }
        ]
    },
    'PT002': {
        dates: ['2026.05.02', '2026.06.18'],
        items: [
            {
                name: 'Hb (헤모글로빈)',
                refRange: '12.0 - 16.0',
                unit: 'g/dL',
                values: [
                    { val: 13.5, status: 'normal' },
                    { val: 13.1, status: 'normal' }
                ]
            },
            {
                name: 'RBC (적혈구 수)',
                refRange: '4.0 - 5.4',
                unit: '10^6/μL',
                values: [
                    { val: 4.45, status: 'normal' },
                    { val: 4.31, status: 'normal' }
                ]
            }
        ]
    },
    'PT003': {
        dates: ['2026.05.10', '2026.06.18'],
        items: [
            {
                name: 'WBC (백혈구 수)',
                refRange: '4.0 - 10.0',
                unit: '10^3/μL',
                values: [
                    { val: 7.2, status: 'normal' },
                    { val: 6.8, status: 'normal' }
                ]
            },
            {
                name: 'CRP (C-반응성 단백)',
                refRange: '0.0 - 0.5',
                unit: 'mg/dL',
                values: [
                    { val: 0.15, status: 'normal' },
                    { val: 0.12, status: 'normal' }
                ]
            }
        ]
    },
    'PT004': {
        dates: ['2026.06.18'],
        items: [
            {
                name: 'WBC (백혈구 수)',
                refRange: '4.0 - 10.0',
                unit: '10^3/μL',
                values: [
                    { val: 8.4, status: 'normal' }
                ]
            }
        ]
    }
};

interface OcsItem {
    id: string;
    name: string;
    price: number;
    insuranceType: '급여' | '비급여';
    spec?: string;
    unit?: string;
    route?: string;
    equipment?: string;
    bodyPart?: string;
    type?: string;
    addedAt?: number;
}

const MASTER_MEDICINES: OcsItem[] = [
    { id: 'MED-0001', name: '타이레놀정 500mg', spec: '500mg', unit: '정', price: 50, insuranceType: '급여', route: '경구' },
    { id: 'MED-0002', name: '아모디핀정 5mg', spec: '5mg', unit: '정', price: 350, insuranceType: '급여', route: '경구' },
    { id: 'MED-0003', name: '트라마돌주사액 50mg', spec: '50mg', unit: '앰플', price: 1200, insuranceType: '급여', route: '주사' },
    { id: 'MED-0004', name: '클레빅스정 75mg', spec: '75mg', unit: '정', price: 920, insuranceType: '급여', route: '경구' },
    { id: 'MED-0005', name: '라니티딘정 150mg', spec: '150mg', unit: '정', price: 150, insuranceType: '급여', route: '경구' },
    { id: 'MED-0006', name: '아스피린프로텍트정 100mg', spec: '100mg', unit: '정', price: 85, insuranceType: '급여', route: '경구' },
    { id: 'MED-0007', name: '베타딘세정액 7.5%', spec: '7.5g', unit: '병', price: 4500, insuranceType: '비급여', route: '외용' }
];

const MASTER_IMAGING: OcsItem[] = [
    { id: 'R001', name: '흉부 단순 촬영 (Chest PA)', equipment: 'X-ray', bodyPart: '흉부', price: 22000, insuranceType: '급여' },
    { id: 'R002', name: '요추 단순 촬영 (L-Spine AP/Lat)', equipment: 'X-ray', bodyPart: '척추', price: 25000, insuranceType: '급여' },
    { id: 'R003', name: '뇌 컴퓨터단층촬영 (Brain CT)', equipment: 'CT', bodyPart: '머리', price: 80000, insuranceType: '급여' },
    { id: 'R004', name: '복부 컴퓨터단층촬영 (Abdomen CT)', equipment: 'CT', bodyPart: '복부', price: 95000, insuranceType: '급여' },
    { id: 'R005', name: '뇌 자기공명영상 (Brain MRI)', equipment: 'MRI', bodyPart: '머리', price: 280000, insuranceType: '비급여' },
    { id: 'R006', name: '요추 자기공명영상 (L-Spine MRI)', equipment: 'MRI', bodyPart: '척추', price: 300000, insuranceType: '비급여' },
    { id: 'R007', name: '상복부 초음파 (Upper Abdomen US)', equipment: '초음파', bodyPart: '복부', price: 55000, insuranceType: '급여' },
    { id: 'R008', name: '갑상선 초음파 (Thyroid US)', equipment: '초음파', bodyPart: '목', price: 45000, insuranceType: '급여' }
];

const MASTER_LAB: OcsItem[] = [
    { id: 'WBC', name: 'WBC (백혈구 수)', type: '혈액', unit: 'x10^3/μL', price: 12000, insuranceType: '급여' },
    { id: 'RBC', name: 'RBC (적혈구 수)', type: '혈액', unit: 'x10^6/μL', price: 11000, insuranceType: '급여' },
    { id: 'Hb', name: 'Hb (헤모글로빈)', type: '혈액', unit: 'g/dL', price: 8000, insuranceType: '급여' },
    { id: 'PLT', name: 'PLT (혈소판 수)', type: '혈액', unit: 'x10^3/μL', price: 10000, insuranceType: '급여' },
    { id: 'pH', name: 'pH (요산도)', type: '요', unit: '', price: 3000, insuranceType: '급여' },
    { id: 'SG', name: 'SG (요비중)', type: '요', unit: '', price: 3500, insuranceType: '급여' },
    { id: 'Protein', name: 'Protein (단백뇨)', type: '요', unit: 'g/L', price: 4000, insuranceType: '급여' },
    { id: 'CSF_Pres', name: 'CSF Pressure (뇌척수압)', type: '체액', unit: 'mmH2O', price: 45000, insuranceType: '비급여' },
    { id: 'CSF_WBC', name: 'CSF WBC Count', type: '체액', unit: '/μL', price: 20000, insuranceType: '비급여' },
    { id: 'CSF_Prot', name: 'CSF Protein', type: '체액', unit: 'mg/dL', price: 25000, insuranceType: '비급여' }
];

const MASTER_PT: OcsItem[] = [
    { id: 'P001', name: '핫팩 (Hot Pack)', type: '온열치료', price: 8000, insuranceType: '급여' },
    { id: 'P002', name: '적외선치료 (Infrared)', type: '광선치료', price: 10000, insuranceType: '급여' },
    { id: 'P003', name: '간섭파치료 (ICT)', type: '전기치료', price: 12000, insuranceType: '급여' },
    { id: 'P004', name: '경피신경자극치료 (TENS)', type: '전기치료', price: 11000, insuranceType: '급여' },
    { id: 'P005', name: '도수치료 (Manual Therapy) 30분', type: '도수치료', price: 80000, insuranceType: '비급여' },
    { id: 'P006', name: '도수치료 (Manual Therapy) 60분', type: '도수치료', price: 150000, insuranceType: '비급여' },
    { id: 'P007', name: '견인치료 (Traction)', type: '기계치료', price: 15000, insuranceType: '급여' },
    { id: 'P008', name: '충격파치료 (ESWT)', type: '기계치료', price: 50000, insuranceType: '비급여' }
];

export const DoctorDiagnosis = () => {
    const nowForToday = new Date();
    const todayStr = `${nowForToday.getFullYear()}.${String(nowForToday.getMonth() + 1).padStart(2, '0')}.${String(nowForToday.getDate()).padStart(2, '0')}`;

    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const patientId = searchParams.get('patientId');

    const [patient, setPatient] = useState<WaitingPatient | null>(null);
    const [isSummarizing, setIsSummarizing] = useState(false);

    // Left Tab Board states
    const [activeTab, setActiveTab] = useState<'record' | 'imaging' | 'trends' | 'orderHistory'>('record');
    const [activeOrderTab, setActiveOrderTab] = useState<'ocs' | 'documents' | 'surgery'>('ocs');
    const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
    const [docConfigs, setDocConfigs] = useState<Record<string, { copies: number; opinion: string }>>({
        doc_general: { copies: 1, opinion: '' },
        doc_opinion: { copies: 1, opinion: '' }
    });
    const [imgFilter, setImgFilter] = useState<'XRAY' | 'CT' | 'MRI' | 'US'>('XRAY');
    const [activeImagingForView, setActiveImagingForView] = useState<{ id: string; type: 'XRAY' | 'CT' | 'MRI' | 'US'; label: string; date: string; url: string; findings?: string } | null>(null);

    // OCS 인라인 추가용 상태
    const [addMode, setAddMode] = useState<'none' | 'select' | 'medicine' | 'imaging' | 'lab' | 'pt'>('none');
    const [inlineSearch, setInlineSearch] = useState('');
    const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

    const handleTriggerAiSummary = () => {
        if (isSummarizing) return;
        setIsSummarizing(true);
        setTimeout(() => {
            setIsSummarizing(false);
        }, 1500);
    };

    const { 
        onSaveDiagnosisRef,
        waitingPatients,
        setWaitingPatients,
        allEpisodes,
        setAllEpisodes,
        surgeryOrders,
        setSurgeryOrders,
        dispensingOrders,
        setDispensingOrders
    } = useOutletContext<{
        onSaveDiagnosisRef: React.MutableRefObject<(() => void) | null>;
        waitingPatients: WaitingPatient[];
        setWaitingPatients: React.Dispatch<React.SetStateAction<WaitingPatient[]>>;
        allEpisodes: ClinicalEpisode[];
        setAllEpisodes: React.Dispatch<React.SetStateAction<ClinicalEpisode[]>>;
        surgeryOrders: any[];
        setSurgeryOrders: React.Dispatch<React.SetStateAction<any[]>>;
        dispensingOrders: any[];
        setDispensingOrders: React.Dispatch<React.SetStateAction<any[]>>;
    }>();

    // 에피소드 리스트 및 선택 상태
    const [episodes, setEpisodes] = useState<ClinicalEpisode[]>([]);
    const [activeEpisodeId, setActiveEpisodeId] = useState<string | null>(null);
    const [referenceEpisodeId, setReferenceEpisodeId] = useState<string | null>(null);

    // 모달 제어 상태
    const [showNewEpisodeModal, setShowNewEpisodeModal] = useState(false);
    const [showCompleteConfirmModal, setShowCompleteConfirmModal] = useState(false);

    // 새 에피소드 생성 폼 상태
    const [newEpisodeDx, setNewEpisodeDx] = useState('');
    const [newEpisodeDxCode, setNewEpisodeDxCode] = useState('');
    const [showNewEpDxDropdown, setShowNewEpDxDropdown] = useState(false);

    // 탭 및 필터 상태 (기본 탭을 record로 설정하고 우측에 orders 탭 배치)
    const [isDrawerOpen, setIsDrawerOpen] = useState(true);

    // 상단 드롭다운 및 상태 연동
    const [primaryDisease, setPrimaryDisease] = useState<Disease | null>(null);

    // SOAP 상태
    const [subjective, setSubjective] = useState('');
    const [objective, setObjective] = useState('');
    const [assessment, setAssessment] = useState('');
    const [planText, setPlanText] = useState('');
    const [selectedDiseases, setSelectedDiseases] = useState<Disease[]>([]);
    const [prescribedMedications, setPrescribedMedications] = useState<PrescribedMedication[]>([]);

    // OCS 오더 상태
    const [prescribedImaging, setPrescribedImaging] = useState<OcsItem[]>([]);
    const [prescribedLab, setPrescribedLab] = useState<OcsItem[]>([]);
    const [prescribedPt, setPrescribedPt] = useState<OcsItem[]>([]);

    // 수술 오더 상태
    const [surgName, setSurgName] = useState<string>('');
    const [surgAnesthesia, setSurgAnesthesia] = useState<string>('전신마취');
    const [surgHopeDate, setSurgHopeDate] = useState<string>('');
    const [surgIsUrgent, setSurgIsUrgent] = useState<boolean>(false);
    const [surgMemo, setSurgMemo] = useState<string>('');

    const handleAddMedication = (med: OcsItem) => {
        if (prescribedMedications.some(m => m.name === med.name)) {
            setPrescribedMedications(prev => prev.filter(m => m.name !== med.name));
        } else {
            setPrescribedMedications(prev => [
                ...prev,
                { name: med.name, dosage: 1, frequency: 3, days: 3, addedAt: Date.now() }
            ]);
        }
    };

    const handleRemoveMedication = (name: string) => {
        setPrescribedMedications(prev => prev.filter(m => m.name !== name));
    };

    const handleUpdateMedDose = (name: string, key: 'dosage' | 'frequency' | 'days', val: number) => {
        setPrescribedMedications(prev => prev.map(m => {
            if (m.name === name) {
                return { ...m, [key]: val };
            }
            return m;
        }));
    };

    const handleAddImaging = (item: OcsItem) => {
        if (prescribedImaging.some(i => i.id === item.id)) {
            setPrescribedImaging(prev => prev.filter(i => i.id !== item.id));
        } else {
            setPrescribedImaging(prev => [...prev, { ...item, addedAt: Date.now() }]);
        }
    };

    const handleRemoveImaging = (id: string) => {
        setPrescribedImaging(prev => prev.filter(i => i.id !== id));
    };

    const handleAddLab = (item: OcsItem) => {
        if (prescribedLab.some(l => l.id === item.id)) {
            setPrescribedLab(prev => prev.filter(l => l.id !== item.id));
        } else {
            setPrescribedLab(prev => [...prev, { ...item, addedAt: Date.now() }]);
        }
    };

    const handleRemoveLab = (id: string) => {
        setPrescribedLab(prev => prev.filter(l => l.id !== id));
    };

    const handleAddPt = (item: OcsItem) => {
        if (prescribedPt.some(p => p.id === item.id)) {
            setPrescribedPt(prev => prev.filter(p => p.id !== item.id));
        } else {
            setPrescribedPt(prev => [...prev, { ...item, addedAt: Date.now() }]);
        }
    };

    const handleRemovePt = (id: string) => {
        setPrescribedPt(prev => prev.filter(p => p.id !== id));
    };

    const handleClearAllOrders = () => {
        setPrescribedMedications([]);
        setPrescribedImaging([]);
        setPrescribedLab([]);
        setPrescribedPt([]);
    };

    const totalOrdersCount = prescribedMedications.length + prescribedImaging.length + prescribedLab.length + prescribedPt.length;

    // 검사의뢰 상태
    const [needXray, setNeedXray] = useState(false);

    // 관절 선택 상태
    const [selectedJoints, setSelectedJoints] = useState<string[]>([]);

    const [selectModeType, setSelectModeType] = useState<'none' | 'compare' | 'timeline'>('none');
    const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);
    const [trendsViewMode, setTrendsViewMode] = useState<'table' | 'chart'>('table');

    const handleImageCardClick = (img: { id: string; type: 'XRAY' | 'CT' | 'MRI' | 'US'; label: string; date: string; url: string; findings?: string }) => {
        if (selectModeType !== 'none') {
            if (selectedImageIds.includes(img.id)) {
                setSelectedImageIds(selectedImageIds.filter(id => id !== img.id));
            } else {
                setSelectedImageIds([...selectedImageIds, img.id]);
            }
        } else {
            setActiveImagingForView(img);
        }
    };



    // 1회성 초기 로드 (patientId가 바뀔 때만 SOAP 폼 초기화)
    useEffect(() => {
        if (!patientId) return;
        setActiveImagingForView(null);

        let pList: WaitingPatient[] = waitingPatients;
        let found = pList.find(p => p.id === patientId);
        if (!found) {
            found = pList.find(p => p.state !== '완료');
        }
        if (!found && pList.length > 0) {
            const updated = pList.map((p, idx) => idx === 0 ? { ...p, state: '대기중' as const } : p);
            setWaitingPatients(updated);
            found = updated[0];
        }

        if (found) {
            setPatient(found);

            // 에피소드 데이터 조회
            const patientEps = allEpisodes.filter(e => e.patientId === patientId);
            setEpisodes(patientEps);

            // URL의 episodeId 확인
            const urlEpisodeId = searchParams.get('episodeId');
            const targetEpId = urlEpisodeId && patientEps.some(e => e.id === urlEpisodeId)
                ? urlEpisodeId
                : (patientEps[0]?.id || null);

            setActiveEpisodeId(targetEpId);
            setReferenceEpisodeId(targetEpId);

            // SOAP 텍스트/상병/약품 초기 바인딩
            const currentEp = patientEps.find(e => e.id === targetEpId);
            if (currentEp) {
                setSubjective(currentEp.subjective || currentEp.description || found.chiefComplaint);
                setObjective(currentEp.objective || '');
                setAssessment(currentEp.assessment || currentEp.diagnosis || '');
                setPlanText(currentEp.plan || '');
                
                let baseTime = Date.now() - 10000;
                const meds = (currentEp.prescribedMedications || []).map((m, idx) => ({
                    ...m,
                    addedAt: m.addedAt || (baseTime + idx)
                }));
                baseTime += meds.length;

                const imagings = ((currentEp as any).prescribedImaging || []).map((i: any, idx: number) => ({
                    ...i,
                    addedAt: i.addedAt || (baseTime + idx)
                }));
                baseTime += imagings.length;

                const labs = ((currentEp as any).prescribedLab || []).map((l: any, idx: number) => ({
                    ...l,
                    addedAt: l.addedAt || (baseTime + idx)
                }));
                baseTime += labs.length;

                const pts = ((currentEp as any).prescribedPt || []).map((p: any, idx: number) => ({
                    ...p,
                    addedAt: p.addedAt || (baseTime + idx)
                }));

                setPrescribedMedications(meds);
                setPrescribedImaging(imagings);
                setPrescribedLab(labs);
                setPrescribedPt(pts);
                setNeedXray(currentEp.needXray || false);

                const dx = { code: currentEp.diagnosisCode, name: currentEp.diagnosis };
                setPrimaryDisease(dx);
                setSelectedDiseases([dx]);

                if (currentEp.department === '정형외과') {
                    setSelectedJoints(currentEp.selectedJoints || ['wrist_r']);
                } else {
                    setSelectedJoints(currentEp.selectedJoints || []);
                }
            } else {
                setSubjective(found.subjective || found.chiefComplaint);
                setObjective(found.objective || '');
                setAssessment(found.assessment || '');
                setPlanText(found.plan || '');
                setPrescribedMedications([]);
                setPrescribedImaging([]);
                setPrescribedLab([]);
                setPrescribedPt([]);
                setNeedXray(false);
                setPrimaryDisease(null);
                setSelectedDiseases([]);
                setSelectedJoints([]);
            }

            // 수술 오더 폼 초기화
            setSurgName('');
            setSurgAnesthesia('전신마취');
            setSurgHopeDate('');
            setSurgIsUrgent(false);
            setSurgMemo('');
        }
    }, [patientId]);

    // 저장 대상 에피소드 드롭다운 변경 핸들러
    const handleActiveEpisodeChange = (newEpId: string) => {
        setActiveEpisodeId(newEpId);
        // 저장 타겟이 바뀌면, 참조 타겟도 기본적으로 함께 동기화해 줍니다.
        setReferenceEpisodeId(newEpId);

        // URL episodeId 파라미터 업데이트
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.set('episodeId', newEpId);
            return next;
        }, { replace: true });
    };

    // 수술 오더 전송 핸들러
    const handleSubmitSurgeryOrder = () => {
        if (!patient) {
            alert('환자가 선택되지 않았습니다.');
            return;
        }
        if (!surgName.trim()) {
            alert('수술명을 입력하세요.');
            return;
        }
        if (!surgHopeDate) {
            alert('희망 수술일자를 선택해 주세요.');
            return;
        }

        const now = new Date();
        const newOrder: SurgeryOrder = {
            id: `SO${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}${Math.floor(Math.random() * 1000)}`,
            patientId: patient.id,
            patientName: patient.name,
            surgeryCode: MASTER_SURGERIES.find(s => s.name === surgName)?.code || 'SU-999',
            surgeryName: surgName,
            anesthesiaType: surgAnesthesia,
            hopeDate: surgHopeDate,
            isUrgent: surgIsUrgent,
            memo: surgMemo,
            status: '대기',
            createdAt: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        };

        const updatedAllOrders = [newOrder, ...surgeryOrders];
        setSurgeryOrders(updatedAllOrders);

        // 폼 초기화
        setSurgName('');
        setSurgAnesthesia('전신마취');
        setSurgHopeDate('');
        setSurgIsUrgent(false);
        setSurgMemo('');

        alert('수술 오더가 전송되었습니다.');
    };

    const handleCreateNewEpisode = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEpisodeDx) {
            alert('상병명을 입력하거나 선택해 주십시오.');
            return;
        }

        const now = new Date();
        const newEpId = `EP_${patientId}_${now.getTime()}`;

        const newEpisode: ClinicalEpisode = {
            id: newEpId,
            patientId: patientId!,
            startDate: todayStr, // 오늘 날짜 자동 지정 (YYYY.MM.DD)
            department: patient?.department || '내과', // 환자의 기본 진료과 자동 매핑
            diagnosis: newEpisodeDx,
            diagnosisCode: newEpisodeDxCode || 'NOS',
            description: '', // 상세내용 (임상 소견) 제거
            status: '진행중'
        };

        const updated = [...allEpisodes, newEpisode];
        setAllEpisodes(updated);

        // UI 상태 동기화
        const patientEps = updated.filter((ep: any) => ep.patientId === patientId);
        setEpisodes(patientEps);

        // 새 에피소드로 타겟 자동 설정
        setActiveEpisodeId(newEpId);
        setReferenceEpisodeId(newEpId);
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.set('episodeId', newEpId);
            return next;
        }, { replace: true });

        // 팝업 닫기 및 폼 초기화
        setShowNewEpisodeModal(false);
        setNewEpisodeDx('');
        setNewEpisodeDxCode('');
    };





    // 관절 노드 토글
    const handleToggleJoint = (jointId: string) => {
        if (selectedJoints.includes(jointId)) {
            setSelectedJoints(selectedJoints.filter(j => j !== jointId));
        } else {
            setSelectedJoints([...selectedJoints, jointId]);
        }
    };

    // 진료 완료 모달 호출 가드
    const handleSaveDiagnosis = () => {
        if (selectedDiseases.length === 0) {
            alert('최소 하나 이상의 상병(진단명)을 입력하셔야 합니다.');
            return;
        }
        setShowCompleteConfirmModal(true);
    };

    // 최종 컨펌 모달에서의 진료 완료 처리
    const handleFinalSaveConfirm = () => {
        if (!activeEpisodeId) {
            alert('저장할 에피소드가 지정되지 않았습니다.');
            return;
        }

        // 1. 에피소드 데이터에 진료 기록 및 처방/오더 내용 업데이트
        const updatedEps = allEpisodes.map((e) => 
            e.id === activeEpisodeId 
                ? { 
                    ...e, 
                    subjective: subjective,
                    objective: objective,
                    assessment: assessment,
                    plan: planText,
                    prescribedMedications: prescribedMedications,
                    prescribedImaging: prescribedImaging,
                    prescribedLab: prescribedLab,
                    prescribedPt: prescribedPt,
                    needXray: prescribedImaging.length > 0 || needXray,
                    selectedJoints: selectedJoints,
                    // 주상병 정보도 에피소드에 최종 업데이트해 줍니다.
                    diagnosis: primaryDisease?.name || e.diagnosis,
                    diagnosisCode: primaryDisease?.code || e.diagnosisCode
                  } 
                : e
        );
        setAllEpisodes(updatedEps);

        // 2. 환자 상태를 완료 처리
        const updatedPatients = waitingPatients.map(p => 
            p.id === patient!.id 
                ? { 
                    ...p, 
                    state: '완료' as const,
                    subjective: subjective,
                    objective: objective,
                    assessment: assessment,
                    plan: planText
                  } 
                : p
        );
        setWaitingPatients(updatedPatients);

        // 3. 약국 전송 처방전 생성
        const now = new Date();
        const orderTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const orderDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
        
        const orderName = prescribedMedications.length > 0 
            ? `${prescribedMedications[0].name.split(' ')[0]} 외 ${prescribedMedications.length - 1}건`
            : '외래 진찰 오더';

        const newOrder = {
            id: `P${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`,
            patientName: patient!.name,
            birthDate: patient!.birthDate,
            department: patient!.department,
            orderName: orderName,
            orderDate: orderDate,
            orderTime: orderTime,
            medications: prescribedMedications.map(m => ({
                name: m.name,
                dosage: m.dosage,
                frequency: m.frequency,
                days: m.days
            }))
        };

        setDispensingOrders([newOrder, ...dispensingOrders]);

        setShowCompleteConfirmModal(false);
        alert('진료 처방이 성공적으로 전송되었습니다. (약국으로 처방전 전송 완료)');
        navigate('/doctor/history');
    };

    // 상단 헤더 버튼에서 호출할 수 있도록 Ref에 최신 함수 바인딩
    if (onSaveDiagnosisRef) {
        onSaveDiagnosisRef.current = handleSaveDiagnosis;
    }





    if (!patient) {
        return (
            <div className={styles.container} style={{ justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
                <span style={{ fontSize: '15px', color: '#64748b' }}>진료 환자 정보를 불러오는 중입니다...</span>
            </div>
        );
    }

    const aiSummary = MOCK_AI_SUMMARIES[patient.id] || `${patient.name} 환자는 최근 ${patient.department} 증상(${patient.chiefComplaint})으로 내원하였으며, 과거 관련 진료 기록 분석을 통해 최적 처방을 도출합니다.`;
    const refEp = episodes.find(e => e.id === referenceEpisodeId);

    // 에피소드 이력 목록 가져오기 (MOCK_EPISODE_HISTORY에 있는 경우 그것을 쓰고, 없으면 refEp 단일 데이터를 배열로 변환해서 사용)
    const historyList: EpisodeHistoryItem[] = refEp
        ? (MOCK_EPISODE_HISTORY[refEp.id] || [
              {
                  date: refEp.startDate.replace(/-/g, '.'),
                  subjective: refEp.subjective || refEp.description || '기록 없음',
                  objective: refEp.objective || '기록 없음',
                  assessment: refEp.assessment || refEp.diagnosis || '기록 없음',
                  plan: refEp.plan || '기록 없음',
                  prescribedMedications: refEp.prescribedMedications || []
              }
          ])
        : [];
    const patientImages = MOCK_IMAGING_DATA[patient.id] || [];
    const filteredImages = patientImages.filter(img => img.type === imgFilter);
    const trends = MOCK_TEST_TRENDS[patient.id];

    return (
        <div className={styles.container}>
            {/* 메인 패널 분할 레이아웃 */}
            <div className={styles.mainLayout}>
                {/* 좌측 패널: 멀티 탭 보드 */}
                <div className={styles.leftTabPanel}>
                    {/* 대조 조회용 과거 에피소드 셀렉터 및 경고 배너 */}
                    <div className={styles.refEpisodeSelectorBar}>
                        <FormControl label="조회할 에피소드">
                            <Dropdown
                                trigger={(isOpen) => (
                                    <button type="button" className={styles.episodeDropdownTrigger}>
                                        <span>
                                            {episodes.find(e => e.id === referenceEpisodeId)
                                                ? `[${episodes.find(e => e.id === referenceEpisodeId)?.startDate.replace(/-/g, '.')}] ${episodes.find(e => e.id === referenceEpisodeId)?.diagnosis}`
                                                : '에피소드 선택'}
                                        </span>
                                        <svg 
                                            width="10" 
                                            height="6" 
                                            viewBox="0 0 10 6" 
                                            fill="none" 
                                            stroke="currentColor" 
                                            strokeWidth="1.5" 
                                            strokeLinecap="round" 
                                            strokeLinejoin="round"
                                            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}
                                        >
                                            <polyline points="2 1.5 5 4.5 8 1.5" />
                                        </svg>
                                    </button>
                                )}
                                align="left"
                                color="slate"
                                fullWidth
                            >
                                {episodes.map((ep) => (
                                    <button
                                        key={ep.id}
                                        type="button"
                                        className={referenceEpisodeId === ep.id ? 'active' : ''}
                                        onClick={() => setReferenceEpisodeId(ep.id)}
                                    >
                                        [{ep.startDate.replace(/-/g, '.')}] {ep.diagnosis}
                                    </button>
                                ))}
                            </Dropdown>
                        </FormControl>
                    </div>

                    {referenceEpisodeId !== activeEpisodeId && (
                        <div className={styles.episodeMismatchBanner}>
                            <span>⚠️ 현재 과거 에피소드 대조 중 (작성한 차트는 <strong>{episodes.find(e => e.id === activeEpisodeId)?.diagnosis || '지정 에피소드'}</strong>에 저장됩니다)</span>
                        </div>
                    )}

                    {/* 공통 Tabs 컴포넌트 전환 */}
                    <Tabs activeTab={activeTab} onChange={setActiveTab} color="blue" className={styles.refTabsContainer} style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                        <div className={styles.refTabsHeaderWrapper}>
                            <Tabs.List>
                                <Tabs.Tab value="record">진료 기록</Tabs.Tab>
                                <Tabs.Tab value="imaging">영상/이미지</Tabs.Tab>
                                <Tabs.Tab value="trends">검사 결과</Tabs.Tab>
                                <Tabs.Tab value="orderHistory">OCS 처방 이력</Tabs.Tab>
                            </Tabs.List>
                        </div>

                        <div className={styles.tabViewport}>
                            <Tabs.Panel value="record">
                                {refEp ? (
                                    <div className={styles.refTimeline}>
                                        {historyList.map((hist, histIdx) => (
                                            <div key={histIdx} className={styles.refTimelineSection}>
                                                <h4 className={styles.refTimelineDate}>{hist.date}</h4>
                                                <div className={styles.refEpisodeDetailBody}>
                                                    <div className={styles.refSoapRow}>
                                                        <span className={`${styles.refSoapInitial} ${styles.refSoapInitialS}`}>S</span>
                                                        <span className={styles.refSoapText}>{hist.subjective}</span>
                                                    </div>
                                                    <div className={styles.refSoapRow}>
                                                        <span className={`${styles.refSoapInitial} ${styles.refSoapInitialO}`}>O</span>
                                                        <span className={styles.refSoapText}>{hist.objective}</span>
                                                    </div>
                                                    <div className={styles.refSoapRow}>
                                                        <span className={`${styles.refSoapInitial} ${styles.refSoapInitialA}`}>A</span>
                                                        <span className={styles.refSoapText}>{hist.assessment}</span>
                                                    </div>
                                                    <div className={styles.refSoapRow}>
                                                        <span className={`${styles.refSoapInitial} ${styles.refSoapInitialP}`}>P</span>
                                                        <span className={styles.refSoapText}>{hist.plan}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyView}>
                                        조회할 에피소드를 선택해 주십시오.
                                    </div>
                                )}
                            </Tabs.Panel>

                            <Tabs.Panel value="imaging">
                                <div className={styles.imagingView}>
                                    {activeImagingForView ? (
                                        <div className={styles.imagingViewerContainer}>
                                            <div className={styles.viewerHeader}>
                                                <h4 className={styles.viewerTitle}>
                                                    <span className={styles.viewerHeaderDate}>[{activeImagingForView.date}]</span>
                                                    <span className={styles.viewerHeaderLabel}>{activeImagingForView.label}</span>
                                                </h4>
                                                <button 
                                                    type="button" 
                                                    className={styles.closeViewerBtn}
                                                    onClick={() => setActiveImagingForView(null)}
                                                >
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                                                        <polyline points="15 18 9 12 15 6"></polyline>
                                                    </svg>
                                                    <span>목록으로</span>
                                                </button>
                                            </div>
                                            <div className={styles.viewerBodyVertical}>
                                                <div className={styles.viewerLargeImageBox}>
                                                    <div className={styles.viewerImageWrapper}>
                                                        <img src={activeImagingForView.url} alt={activeImagingForView.label} className={styles.viewerLargeImage} />
                                                    </div>
                                                </div>
                                                <div className={styles.viewerFindingsContainer}>
                                                    <h5 className={styles.findingsTitle}>상세 판독 소견</h5>
                                                    <div className={styles.findingsBox}>
                                                        {activeImagingForView.findings || '등록된 상세 판독 소견이 존재하지 않습니다.'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className={styles.imagingHeader}>
                                                <div className={styles.subFilterBar}>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.subFilterBtn} ${imgFilter === 'XRAY' ? styles.subFilterBtnActive : ''}`}
                                                        onClick={() => setImgFilter('XRAY')}
                                                    >
                                                        X-Ray
                                                    </button>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.subFilterBtn} ${imgFilter === 'CT' ? styles.subFilterBtnActive : ''}`}
                                                        onClick={() => setImgFilter('CT')}
                                                    >
                                                        CT
                                                    </button>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.subFilterBtn} ${imgFilter === 'MRI' ? styles.subFilterBtnActive : ''}`}
                                                        onClick={() => setImgFilter('MRI')}
                                                    >
                                                        MRI
                                                    </button>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.subFilterBtn} ${imgFilter === 'US' ? styles.subFilterBtnActive : ''}`}
                                                        onClick={() => setImgFilter('US')}
                                                    >
                                                        초음파
                                                    </button>
                                                </div>
                                                {selectModeType !== 'none' ? (
                                                    <div className={styles.selectionActionGroup}>
                                                        <span className={styles.imageCountText}>선택 <strong className={styles.imageCountHighlight}>{selectedImageIds.length}</strong>개</span>
                                                        <button 
                                                            type="button" 
                                                            className={styles.imageCancelBtn}
                                                            onClick={() => {
                                                                setSelectModeType('none');
                                                                setSelectedImageIds([]);
                                                            }}
                                                        >
                                                            <span>취소</span>
                                                        </button>
                                                        <button 
                                                            type="button" 
                                                            className={styles.imageConfirmBtn}
                                                            onClick={() => {
                                                                alert(`${selectModeType === 'compare' ? '비교' : '타임라인'} 모드로 ${selectedImageIds.length}장의 사진이 선택되었습니다.`);
                                                                setSelectModeType('none');
                                                                setSelectedImageIds([]);
                                                            }}
                                                        >
                                                            <span>확인</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <Dropdown
                                                        trigger={() => (
                                                            <button type="button" className={styles.imageWorkDropdownTrigger}>
                                                                <span>작업</span>
                                                            </button>
                                                        )}
                                                        align="right"
                                                        color="slate"
                                                    >
                                                        <button type="button" onClick={() => setSelectModeType('compare')}>비교</button>
                                                        <button type="button" onClick={() => setSelectModeType('timeline')}>타임라인</button>
                                                    </Dropdown>
                                                )}
                                            </div>
                                            
                                            {filteredImages.length > 0 ? (
                                                <div className={styles.imageGrid}>
                                                    {filteredImages.map((img) => {
                                                        const isSelected = selectedImageIds.includes(img.id);
                                                        return (
                                                            <div 
                                                                key={img.id} 
                                                                className={`${styles.imageCard} ${selectModeType !== 'none' ? styles.imageCardSelectable : ''} ${isSelected ? styles.imageCardSelected : ''}`}
                                                                onClick={() => handleImageCardClick(img)}
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                <div className={styles.imageContainer}>
                                                                    <img src={img.url} alt={img.label} className={styles.thumbnail} />
                                                                    {selectModeType !== 'none' && (
                                                                        <div className={`${styles.selectCheckbox} ${isSelected ? styles.selectCheckboxChecked : ''}`}>
                                                                            {isSelected && (
                                                                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                                                                    <polyline points="20 6 9 17 4 12"></polyline>
                                                                                </svg>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className={styles.imageMeta}>
                                                                    <span className={styles.imageDate}>{img.date}</span>
                                                                    <span className={styles.imageLabel} title={img.label}>{img.label}</span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div className={styles.emptyView}>
                                                    해당 카테고리의 영상 기록이 존재하지 않습니다.
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </Tabs.Panel>

                            <Tabs.Panel value="trends">
                                <div className={styles.trendsView}>
                                    {trends ? (
                                        <>
                                            <div className={styles.trendsHeader}>
                                                <div className={styles.viewModeToggle}>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.toggleBtn} ${trendsViewMode === 'table' ? styles.toggleBtnActive : ''}`}
                                                        onClick={() => setTrendsViewMode('table')}
                                                    >
                                                        테이블
                                                    </button>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles.toggleBtn} ${trendsViewMode === 'chart' ? styles.toggleBtnActive : ''}`}
                                                        onClick={() => setTrendsViewMode('chart')}
                                                    >
                                                        그래프
                                                    </button>
                                                </div>
                                                {trendsViewMode === 'table' && (
                                                    <span className={styles.trendsTitle}>
                                                        최근 <strong className={styles.trendsTitleHighlight}>{trends.dates.length}</strong>회 검사 결과
                                                        <span className={styles.trendsTitleHint}>(더 많은 검사 결과 변화를 확인하려면 '그래프' 탭을 클릭하세요)</span>
                                                    </span>
                                                )}
                                            </div>

                                            {trendsViewMode === 'table' ? (
                                                <table className={styles.trendsTable}>
                                                    <thead>
                                                        <tr>
                                                            <th style={{ textAlign: 'left' }}>검사 항목</th>
                                                            <th>기준치</th>
                                                            <th>단위</th>
                                                            {trends.dates.map((d, idx) => (
                                                                <th key={idx}>{d}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {trends.items.map((item, itemIdx) => (
                                                            <tr key={itemIdx}>
                                                                <td style={{ textAlign: 'left', fontWeight: 700 }}>{item.name}</td>
                                                                <td style={{ color: '#64748b' }}>{item.refRange}</td>
                                                                <td style={{ color: '#64748b' }}>{item.unit}</td>
                                                                {item.values.map((v, valIdx) => (
                                                                    <td key={valIdx}>
                                                                        <span style={{
                                                                            color: v.status === 'high' ? '#ef4444' : v.status === 'low' ? '#3b82f6' : '#1e293b',
                                                                            fontWeight: v.status !== 'normal' ? 'bold' : 'normal'
                                                                        }}>
                                                                            {v.val}
                                                                            {v.status === 'high' && ' ▲'}
                                                                            {v.status === 'low' && ' ▼'}
                                                                        </span>
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <div className={styles.trendsGrid}>
                                                    {trends.items.map((item, itemIdx) => {
                                                        const [refMin, refMax] = item.refRange.split(' - ').map(parseFloat);
                                                        const vals = item.values.map(v => v.val);

                                                        const data = {
                                                            labels: trends.dates.map(d => d.substring(5)),
                                                            datasets: [
                                                                {
                                                                    label: item.name,
                                                                    data: vals,
                                                                    borderColor: '#94a3b8',
                                                                    borderWidth: 2,
                                                                    tension: 0.35,
                                                                    fill: true,
                                                                    backgroundColor: 'rgba(148, 163, 184, 0.04)',
                                                                    pointBackgroundColor: (context: any) => {
                                                                        const index = context.dataIndex;
                                                                        const val = context.dataset.data[index];
                                                                        if (val === undefined) return '#64748b';
                                                                        if (!isNaN(refMax) && val > refMax) return '#ef4444';
                                                                        if (!isNaN(refMin) && val < refMin) return '#3b82f6';
                                                                        return '#64748b';
                                                                    },
                                                                    pointBorderColor: (context: any) => {
                                                                        const index = context.dataIndex;
                                                                        const val = context.dataset.data[index];
                                                                        if (val === undefined) return '#ffffff';
                                                                        if (!isNaN(refMax) && val > refMax) return '#ef4444';
                                                                        if (!isNaN(refMin) && val < refMin) return '#3b82f6';
                                                                        return '#ffffff';
                                                                    },
                                                                    pointBorderWidth: 2,
                                                                    pointRadius: 5,
                                                                    pointHoverRadius: 7,
                                                                },
                                                                !isNaN(refMax) ? {
                                                                    label: '상한 기준',
                                                                    data: Array(trends.dates.length).fill(refMax),
                                                                    borderColor: 'rgba(239, 68, 68, 0.25)',
                                                                    borderWidth: 1,
                                                                    borderDash: [5, 5],
                                                                    pointRadius: 0,
                                                                    fill: false,
                                                                } : null,
                                                                !isNaN(refMin) ? {
                                                                    label: '하한 기준',
                                                                    data: Array(trends.dates.length).fill(refMin),
                                                                    borderColor: 'rgba(59, 130, 246, 0.25)',
                                                                    borderWidth: 1,
                                                                    borderDash: [5, 5],
                                                                    pointRadius: 0,
                                                                    fill: false,
                                                                } : null
                                                            ].filter(Boolean) as any[]
                                                        };

                                                        const options = {
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            plugins: {
                                                                legend: { display: false },
                                                                tooltip: {
                                                                    backgroundColor: '#1e293b',
                                                                    titleFont: { size: 10, weight: 'bold' as const },
                                                                    bodyFont: { size: 11, weight: 'normal' as const },
                                                                    padding: 8,
                                                                    cornerRadius: 6,
                                                                    displayColors: false,
                                                                }
                                                            },
                                                            scales: {
                                                                x: {
                                                                    grid: { display: false },
                                                                    ticks: { font: { size: 9 }, color: '#94a3b8' }
                                                                },
                                                                y: {
                                                                    grid: { color: '#f1f5f9' },
                                                                    ticks: { font: { size: 9 }, color: '#94a3b8' }
                                                                }
                                                            }
                                                        };

                                                        return (
                                                            <div key={itemIdx} className={styles.trendChartCard}>
                                                                <div className={styles.trendChartMeta}>
                                                                    <span className={styles.trendChartName}>{item.name}</span>
                                                                    <span className={styles.trendChartRange}>기준치: {item.refRange} {item.unit}</span>
                                                                </div>
                                                                <div className={styles.trendChartWrapper} style={{ height: '110px' }}>
                                                                    <Line data={data} options={options} />
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className={styles.emptyView}>
                                            검사 결과 기록이 존재하지 않습니다.
                                        </div>
                                    )}
                                </div>
                            </Tabs.Panel>

                            <Tabs.Panel value="orderHistory">
                                <div className={styles.orderHistoryView}>
                                    {refEp ? (
                                        (() => {
                                            const itemsWithOrders = historyList.filter(hist => hist.prescribedMedications && hist.prescribedMedications.length > 0);
                                            
                                            if (itemsWithOrders.length === 0) {
                                                return (
                                                    <div className={styles.emptyView}>
                                                        과거 OCS 처방 이력이 존재하지 않습니다.
                                                    </div>
                                                );
                                            }

                                            return (
                                                <div className={styles.orderHistoryTimeline}>
                                                    {itemsWithOrders.map((hist, idx) => (
                                                        <div key={idx} className={styles.orderHistoryTimelineItem}>
                                                            <div className={styles.orderHistoryTimelineBadge} />
                                                            <div className={styles.orderHistoryTimelineContent}>
                                                                <div className={styles.orderHistoryItemHeader}>
                                                                    <span className={styles.orderHistoryDateLabel}>{hist.date}</span>
                                                                </div>
                                                                <div className={styles.orderHistoryItemBody}>
                                                                    {hist.prescribedMedications?.map((med, medIdx) => (
                                                                        <div key={medIdx} className={styles.orderHistoryMedRow}>
                                                                            <span className={styles.orderHistoryTypeBadge}>의약품</span>
                                                                            <span className={styles.orderHistoryMedName}>{med.name}</span>
                                                                            <span className={styles.orderHistoryMedUsage}>
                                                                                {med.dosage}정 × 일 {med.frequency}회 × {med.days}일
                                                                            </span>
                                                                            <span className={med.status === '미완료' ? styles.medStatusPending : styles.medStatusCompleted}>
                                                                                {med.status || '완료'}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            );
                                        })()
                                    ) : (
                                        <div className={styles.emptyView}>
                                            조회할 에피소드를 선택해 주십시오.
                                        </div>
                                    )}
                                </div>
                            </Tabs.Panel>
                        </div>
                    </Tabs>
                </div>

                {/* 우측 패널: 환자 차트 & 진료 부위 & SOAP 에디터 */}
                <div className={styles.rightChartPanel}>
                    {/* 저장 대상 에피소드 지정 드롭다운 바 */}
                    <div className={styles.saveEpisodeBar}>
                        <FormControl label="저장할 에피소드">
                            <div className={styles.saveEpisodeControls}>
                                <Dropdown
                                    trigger={(isOpen) => (
                                        <button type="button" className={styles.saveEpisodeDropdownTrigger}>
                                            <span>
                                                {episodes.find(e => e.id === activeEpisodeId)
                                                    ? `[${episodes.find(e => e.id === activeEpisodeId)?.startDate.replace(/-/g, '.')}] ${episodes.find(e => e.id === activeEpisodeId)?.diagnosis}`
                                                    : '에피소드 선택'}
                                            </span>
                                            <svg 
                                                width="10" 
                                                height="6" 
                                                viewBox="0 0 10 6" 
                                                fill="none" 
                                                stroke="currentColor" 
                                                strokeWidth="1.5" 
                                                strokeLinecap="round" 
                                                strokeLinejoin="round"
                                                style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}
                                            >
                                                <polyline points="2 1.5 5 4.5 8 1.5" />
                                            </svg>
                                        </button>
                                    )}
                                    align="left"
                                    color="slate"
                                    fullWidth
                                >
                                    {episodes.map((ep) => (
                                        <button
                                            key={ep.id}
                                            type="button"
                                            className={activeEpisodeId === ep.id ? 'active' : ''}
                                            onClick={() => handleActiveEpisodeChange(ep.id)}
                                        >
                                            [{ep.startDate.replace(/-/g, '.')}] {ep.diagnosis}
                                        </button>
                                    ))}
                                </Dropdown>
                                <button
                                    type="button"
                                    className={styles.openNewEpModalBtn}
                                    onClick={() => setShowNewEpisodeModal(true)}
                                >
                                    + 신규 에피소드
                                </button>
                            </div>
                        </FormControl>
                    </div>

                    {/* 상단 환자 정보 / 진료부위 & AI요약 가로 보드 */}
                    <div className={styles.patientSummaryBoard}>

                        <div className={styles.clinicalPanel}>
                            {/* 진료 부위 - 인체 스켈레톤 SVG */}
                            <div className={styles.jointSkeletonCard}>
                                <div className={styles.skeletonWrapper}>
                                    <svg className={styles.skeletonSvg} viewBox="-10 0 120 130">
                                        {/* Sci-Fi 인체 은은한 투명 실루엣 추가 */}
                                        <path 
                                            d="M50 2 C44 2 41 5 41 9 C41 14 43 17 48 18 L45 35 L30 35 C28 35 26 37 26 39 L21.5 60 L17.5 83 C16.5 86 20 88 23 86 L26 62 L32 68 L30 98 C29 104 33 124 33 125 C33 126 35 127 37 127 L39 127 C41 127 41 125 41 124 L42 98 L50 98 L58 98 L59 124 C59 125 59 127 61 127 L63 127 C65 127 67 126 67 125 C67 124 71 104 70 98 L68 68 L74 62 L77 86 C80 88 83.5 86 82.5 83 L78.5 60 L74 39 C74 37 72 35 70 35 L55 35 L52 18 C57 17 59 14 59 9 C59 5 56 2 50 2 Z" 
                                            fill="#e2e8f0" 
                                            opacity="0.35"
                                        />
                                        {/* 머리 */}
                                        <circle cx="50" cy="9" r="7" className={styles.skBoneHead} />
                                        {/* 척추 */}
                                        <line x1="50" y1="15" x2="50" y2="70" className={styles.skBoneLine} />
                                        {/* 어깨 라인 */}
                                        <line x1="32" y1="35" x2="68" y2="35" className={styles.skBoneLine} />
                                        {/* 골반 라인 */}
                                        <line x1="38" y1="70" x2="62" y2="70" className={styles.skBoneLine} />
                                        
                                        {/* 팔 (좌/우) */}
                                        <line x1="32" y1="35" x2="25" y2="60" className={styles.skBoneLineArm} />
                                        <line x1="25" y1="60" x2="20" y2="84" className={styles.skBoneLineArm} />
                                        
                                        <line x1="68" y1="35" x2="75" y2="60" className={styles.skBoneLineArm} />
                                        <line x1="75" y1="60" x2="80" y2="84" className={styles.skBoneLineArm} />
                                        
                                        {/* 다리 (좌/우) */}
                                        <line x1="38" y1="70" x2="35" y2="98" className={styles.skBoneLine} />
                                        <line x1="35" y1="98" x2="35" y2="122" className={styles.skBoneLine} />
                                        
                                        <line x1="62" y1="70" x2="65" y2="98" className={styles.skBoneLine} />
                                        <line x1="65" y1="98" x2="65" y2="122" className={styles.skBoneLine} />

                                        {/* 주요 인터랙티브 관절 노드 */}
                                        <circle cx="50" cy="9" r="4" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('head') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('head')} />
                                        <circle cx="50" cy="26" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('neck') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('neck')} />
                                        <circle cx="32" cy="35" r="3.5" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('shoulder_l') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('shoulder_l')} />
                                        <circle cx="68" cy="35" r="3.5" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('shoulder_r') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('shoulder_r')} />
                                        <circle cx="25" cy="60" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('elbow_l') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('elbow_l')} />
                                        <circle cx="75" cy="60" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('elbow_r') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('elbow_r')} />
                                        <circle cx="20" cy="84" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('wrist_l') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('wrist_l')} />
                                        <circle cx="80" cy="84" r="3.5" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('wrist_r') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('wrist_r')} />
                                        <circle cx="50" cy="70" r="4" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('hip') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('hip')} />
                                        <circle cx="35" cy="98" r="3.5" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('knee_l') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('knee_l')} />
                                        <circle cx="65" cy="98" r="3.5" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('knee_r') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('knee_r')} />
                                        <circle cx="35" cy="122" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('ankle_l') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('ankle_l')} />
                                        <circle cx="65" cy="122" r="3" 
                                            className={`${styles.jointNode} ${selectedJoints.includes('ankle_r') ? styles.jointNodeActive : ''}`} 
                                            onClick={() => handleToggleJoint('ankle_r')} />
                                    </svg>
                                </div>
                            </div>

                            {/* AI 요약 카드 (미니 탭 제거 및 관련 이력 단독 노출) */}
                            <div className={styles.aiSummaryCard}>
                                <div className={styles.aiSummaryHeader}>
                                    <span className={styles.aiSummaryTitle}>관련 이력 (AI 요약)</span>
                                    <button 
                                        type="button" 
                                        className={styles.aiSummaryBtn}
                                        onClick={handleTriggerAiSummary}
                                        disabled={isSummarizing}
                                    >
                                        <svg className={styles.aiIcon} viewBox="0 0 24 24" fill="currentColor">
                                            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
                                        </svg>
                                        {isSummarizing ? '요약 중...' : 'AI 요약'}
                                    </button>
                                </div>
                                <div className={styles.aiSummaryContentWrapper}>
                                    {isSummarizing ? (
                                        <div className={styles.aiSummaryLoader}>
                                            <div className={styles.spinner}></div>
                                            <span className={styles.loaderText}>환자의 임상 정보를 기반으로 AI가 요약을 생성하는 중입니다...</span>
                                        </div>
                                    ) : (
                                        <Textarea
                                            value={aiSummary}
                                            readOnly
                                            size="sm"
                                            color="blue"
                                            rows={5}
                                            style={{ resize: 'none' }}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 하단 SOAP 2x2 에디팅 그리드 */}
                    <div className={styles.soapEditingGrid}>
                        {/* Subjective */}
                        <div className={styles.soapBoxCard}>
                            <div className={styles.soapLabelHeader}>
                                <span className={styles.soapInitial}>S</span>
                                <span className={styles.soapLabelTitle}>주관적 증상</span>
                            </div>
                            <Textarea 
                                className={styles.soapTextArea}
                                value={subjective}
                                onChange={(e) => setSubjective(e.target.value)}
                                placeholder="환자가 호소하는 증상을 상세하게 입력하세요..."
                            />
                        </div>

                        {/* Objective */}
                        <div className={styles.soapBoxCard}>
                            <div className={styles.soapLabelHeader}>
                                <span className={styles.soapInitial}>O</span>
                                <span className={styles.soapLabelTitle}>객관적 진찰 소견</span>
                            </div>
                            <Textarea 
                                className={styles.soapTextArea}
                                value={objective}
                                onChange={(e) => setObjective(e.target.value)}
                                placeholder="진찰·검사상 객관적 소견을 꼼꼼히 차팅하세요..."
                            />
                        </div>

                        {/* Assessment */}
                        <div className={styles.soapBoxCard}>
                            <div className={styles.soapLabelHeader}>
                                <span className={styles.soapInitial}>A</span>
                                <span className={styles.soapLabelTitle}>평가 / 진단</span>
                            </div>
                            <Textarea 
                                className={styles.soapTextArea}
                                value={assessment}
                                onChange={(e) => setAssessment(e.target.value)}
                                placeholder="진단명 및 환자의 임상적 평가를 입력하세요..."
                            />
                        </div>

                        {/* Plan */}
                        <div className={styles.soapBoxCard}>
                            <div className={styles.soapLabelHeader}>
                                <span className={styles.soapInitial}>P</span>
                                <span className={styles.soapLabelTitle}>계획 / 처치</span>
                            </div>
                            <Textarea 
                                className={styles.soapTextArea}
                                value={planText}
                                onChange={(e) => setPlanText(e.target.value)}
                                placeholder="치료 계획을 입력하십시오"
                            />
                        </div>
                    </div>
                </div>

                {/* 오더 발행 드로워 컴포넌트 */}
                <div className={`${styles.drawerPanel} ${isDrawerOpen ? styles.drawerOpen : ''}`}>
                    {/* 우측 플로팅 드로워 트리거 버튼 (드로워 패널의 자식으로 밀어넣어 absolute 고정) */}
                    <button 
                        type="button"
                        className={`${styles.drawerTriggerBtn} ${isDrawerOpen ? styles.drawerTriggerBtnOpen : ''}`}
                        onClick={() => setIsDrawerOpen(!isDrawerOpen)}
                        title={isDrawerOpen ? "오더 발행 닫기" : "오더 발행 열기"}
                    >
                        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            {isDrawerOpen ? <polyline points="2 2 8 8 2 14" /> : <polyline points="8 2 2 8 8 14" />}
                        </svg>
                    </button>

                    <div className={styles.drawerContent}>
                        <Tabs 
                            activeTab={activeOrderTab} 
                            onChange={setActiveOrderTab} 
                            color="blue" 
                            style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}
                        >
                            <div style={{ padding: '18px 24px 0px 24px', flexShrink: 0, marginBottom: '-6px' }}>
                                <Tabs.List>
                                    <Tabs.Tab value="ocs">OCS 처방</Tabs.Tab>
                                    <Tabs.Tab value="documents">서류 발급</Tabs.Tab>
                                    <Tabs.Tab value="surgery">수술 오더</Tabs.Tab>
                                </Tabs.List>
                            </div>

                            <div className={styles.drawerBody} style={{ flex: 1, overflowY: 'auto', paddingTop: '12px' }}>
                                <Tabs.Panel value="ocs">
                                    <div className={styles.integratedOcsContainer}>
                                        <div className={styles.integratedBasketList}>
                                            <div className={styles.basketScrollArea}>
                                                    {/* 의약품 */}
                                                    {prescribedMedications.length > 0 && (
                                                        <div className={styles.basketGroupCard}>
                                                            <div className={styles.basketGroupHeader}>
                                                                <span className={`${styles.basketGroupBadge} ${styles.badgeMedicine}`}>의약품</span>
                                                            </div>
                                                            <div className={styles.basketGroupItems}>
                                                                {prescribedMedications.map(m => (
                                                                    <div key={m.name} className={styles.basketRow}>
                                                                        <div className={styles.basketItemInfo}>
                                                                            <span className={styles.basketItemName}>{m.name}</span>
                                                                            <div className={styles.medDoseWrapper}>
                                                                                <input 
                                                                                    type="number" 
                                                                                    className={styles.medDoseInput}
                                                                                    value={m.dosage} 
                                                                                    onChange={(e) => handleUpdateMedDose(m.name, 'dosage', Number(e.target.value))}
                                                                                    min={1} 
                                                                                />
                                                                                <span className={styles.medDoseUnit}>정 ×</span>
                                                                                <input 
                                                                                    type="number" 
                                                                                    className={styles.medDoseInput}
                                                                                    value={m.frequency} 
                                                                                    onChange={(e) => handleUpdateMedDose(m.name, 'frequency', Number(e.target.value))}
                                                                                    min={1} 
                                                                                />
                                                                                <span className={styles.medDoseUnit}>회 ×</span>
                                                                                <input 
                                                                                    type="number" 
                                                                                    className={styles.medDoseInput}
                                                                                    value={m.days} 
                                                                                    onChange={(e) => handleUpdateMedDose(m.name, 'days', Number(e.target.value))}
                                                                                    min={1} 
                                                                                />
                                                                                <span className={styles.medDoseUnit}>일</span>
                                                                            </div>
                                                                        </div>
                                                                        <button type="button" className={styles.deleteBasketItem} onClick={() => handleRemoveMedication(m.name)} title="삭제">
                                                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                <line x1="9" y1="3" x2="3" y2="9" />
                                                                                <line x1="3" y1="3" x2="9" y2="9" />
                                                                            </svg>
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* 영상검사 */}
                                                    {prescribedImaging.length > 0 && (
                                                        <div className={styles.basketGroupCard}>
                                                            <div className={styles.basketGroupHeader}>
                                                                <span className={`${styles.basketGroupBadge} ${styles.badgeImaging}`}>영상검사</span>
                                                            </div>
                                                            <div className={styles.basketGroupItems}>
                                                                {prescribedImaging.map(i => (
                                                                    <div key={i.id} className={styles.basketRow}>
                                                                        <span className={styles.basketItemName}>{i.name}</span>
                                                                        <button type="button" className={styles.deleteBasketItem} onClick={() => handleRemoveImaging(i.id)} title="삭제">
                                                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                <line x1="9" y1="3" x2="3" y2="9" />
                                                                                <line x1="3" y1="3" x2="9" y2="9" />
                                                                            </svg>
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* 검체검사 */}
                                                    {prescribedLab.length > 0 && (
                                                        <div className={styles.basketGroupCard}>
                                                            <div className={styles.basketGroupHeader}>
                                                                <span className={`${styles.basketGroupBadge} ${styles.badgeLab}`}>검체검사</span>
                                                            </div>
                                                            <div className={styles.basketGroupItems}>
                                                                {prescribedLab.map(l => (
                                                                    <div key={l.id} className={styles.basketRow}>
                                                                        <span className={styles.basketItemName}>{l.name}</span>
                                                                        <button type="button" className={styles.deleteBasketItem} onClick={() => handleRemoveLab(l.id)} title="삭제">
                                                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                <line x1="9" y1="3" x2="3" y2="9" />
                                                                                <line x1="3" y1="3" x2="9" y2="9" />
                                                                            </svg>
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* 물리치료 */}
                                                    {prescribedPt.length > 0 && (
                                                        <div className={styles.basketGroupCard}>
                                                            <div className={styles.basketGroupHeader}>
                                                                <span className={`${styles.basketGroupBadge} ${styles.badgePt}`}>물리치료</span>
                                                            </div>
                                                            <div className={styles.basketGroupItems}>
                                                                {prescribedPt.map(p => (
                                                                    <div key={p.id} className={styles.basketRow}>
                                                                        <span className={styles.basketItemName}>{p.name}</span>
                                                                        <button type="button" className={styles.deleteBasketItem} onClick={() => handleRemovePt(p.id)} title="삭제">
                                                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                <line x1="9" y1="3" x2="3" y2="9" />
                                                                                <line x1="3" y1="3" x2="9" y2="9" />
                                                                            </svg>
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* 항상 처방 목록 바로 아래에 노출되는 + 추가 버튼 */}
                                                    {addMode === 'none' && (
                                                        <div className={styles.addOrderBtnWrapper}>
                                                            <Dropdown
                                                                trigger={() => (
                                                                    <button type="button" className={styles.addOrderTriggerBtn}>
                                                                        <span style={{ fontSize: '16px', fontWeight: 'bold' }}>+</span>
                                                                        <span>처방/오더 추가</span>
                                                                    </button>
                                                                )}
                                                                align="left"
                                                                color="indigo"
                                                                fullWidth
                                                            >
                                                                <button type="button" onClick={() => { setAddMode('medicine'); setInlineSearch(''); }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', color: '#2563eb' }}>
                                                                        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                                                                        <path d="m8.5 8.5 7 7" />
                                                                    </svg>
                                                                    의약품
                                                                </button>
                                                                <button type="button" onClick={() => { setAddMode('imaging'); setInlineSearch(''); }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', color: '#7c3aed' }}>
                                                                        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                                                                        <circle cx="9" cy="9" r="2" />
                                                                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                                                                    </svg>
                                                                    영상검사
                                                                </button>
                                                                <button type="button" onClick={() => { setAddMode('lab'); setInlineSearch(''); }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', color: '#db2777' }}>
                                                                        <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-13-7-13S5 10.7 5 15a7 7 0 0 0 7 7Z" />
                                                                    </svg>
                                                                    검체검사
                                                                </button>
                                                                <button type="button" onClick={() => { setAddMode('pt'); setInlineSearch(''); }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', color: '#059669' }}>
                                                                        <path d="M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                                                                        <path d="M9 19c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3Z" />
                                                                        <path d="M12 8V6H7L4.5 9.5" />
                                                                        <path d="M13 13h4.5L20 10" />
                                                                    </svg>
                                                                    물리치료
                                                                </button>
                                                            </Dropdown>
                                                        </div>
                                                    )}



                                                    {/* 인라인 처방 추가 폼 (추가 버튼 바로 밑에 위치) */}
                                                    {addMode !== 'none' && addMode !== 'select' && (
                                                        <div className={styles.inlineAddForm}>
                                                            <div className={styles.inlineAddHeader}>
                                                                <span className={styles.inlineAddTitle}>
                                                                    {addMode === 'medicine' && '의약품 처방 추가'}
                                                                    {addMode === 'imaging' && '영상검사 의뢰 추가'}
                                                                    {addMode === 'lab' && '검체검사 의뢰 추가'}
                                                                    {addMode === 'pt' && '물리치료 처방 추가'}
                                                                </span>
                                                                <button 
                                                                    type="button" 
                                                                    className={styles.inlineCancelBtn} 
                                                                    onClick={() => { setAddMode('none'); setInlineSearch(''); }}
                                                                >
                                                                    닫기
                                                                </button>
                                                            </div>
                                                            <div style={{ padding: 0 }}>
                                                                <Input
                                                                    type="text"
                                                                    placeholder="검색어를 입력하세요..."
                                                                    value={inlineSearch}
                                                                    onChange={(e) => setInlineSearch(e.target.value)}
                                                                    size="sm"
                                                                    color="blue"
                                                                    autoFocus
                                                                />
                                                            </div>
                                                            <div className={styles.inlineSearchResultList}>
                                                                {addMode === 'medicine' && (
                                                                    MASTER_MEDICINES.filter(m => m.name.toLowerCase().includes(inlineSearch.toLowerCase())).map(m => {
                                                                        const isAdded = prescribedMedications.some(pm => pm.name === m.name);
                                                                        return (
                                                                            <div 
                                                                                key={m.id} 
                                                                                className={`${styles.inlineSearchResultItem} ${isAdded ? styles.inlineSearchResultItemActive : ''}`}
                                                                                onClick={() => {
                                                                                    handleAddMedication(m);
                                                                                    setAddMode('none');
                                                                                    setInlineSearch('');
                                                                                }}
                                                                            >
                                                                                <div className={styles.inlineItemInfo}>
                                                                                    <span className={styles.inlineItemName}>{m.name}</span>
                                                                                    <span className={styles.inlineItemMeta}>{m.spec} | {m.route} | {m.price.toLocaleString()}원 ({m.insuranceType})</span>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}

                                                                {addMode === 'imaging' && (
                                                                    MASTER_IMAGING.filter(i => i.name.toLowerCase().includes(inlineSearch.toLowerCase())).map(i => {
                                                                        const isAdded = prescribedImaging.some(pi => pi.id === i.id);
                                                                        return (
                                                                            <div 
                                                                                key={i.id} 
                                                                                className={`${styles.inlineSearchResultItem} ${isAdded ? styles.inlineSearchResultItemActive : ''}`}
                                                                                onClick={() => {
                                                                                    handleAddImaging(i);
                                                                                    setAddMode('none');
                                                                                    setInlineSearch('');
                                                                                }}
                                                                            >
                                                                                <div className={styles.inlineItemInfo}>
                                                                                    <span className={styles.inlineItemName}>{i.name}</span>
                                                                                    <span className={styles.inlineItemMeta}>{i.equipment} | {i.bodyPart} | {i.price.toLocaleString()}원 ({i.insuranceType})</span>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}

                                                                {addMode === 'lab' && (
                                                                    MASTER_LAB.filter(l => l.name.toLowerCase().includes(inlineSearch.toLowerCase())).map(l => {
                                                                        const isAdded = prescribedLab.some(pl => pl.id === l.id);
                                                                        return (
                                                                            <div 
                                                                                key={l.id} 
                                                                                className={`${styles.inlineSearchResultItem} ${isAdded ? styles.inlineSearchResultItemActive : ''}`}
                                                                                onClick={() => {
                                                                                    handleAddLab(l);
                                                                                    setAddMode('none');
                                                                                    setInlineSearch('');
                                                                                }}
                                                                            >
                                                                                <div className={styles.inlineItemInfo}>
                                                                                    <span className={styles.inlineItemName}>{l.name}</span>
                                                                                    <span className={styles.inlineItemMeta}>{l.type} | {l.unit} | {l.price.toLocaleString()}원 ({l.insuranceType})</span>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}

                                                                {addMode === 'pt' && (
                                                                    MASTER_PT.filter(p => p.name.toLowerCase().includes(inlineSearch.toLowerCase())).map(p => {
                                                                        const isAdded = prescribedPt.some(pt => pt.id === p.id);
                                                                        return (
                                                                            <div 
                                                                                key={p.id} 
                                                                                className={`${styles.inlineSearchResultItem} ${isAdded ? styles.inlineSearchResultItemActive : ''}`}
                                                                                onClick={() => {
                                                                                    handleAddPt(p);
                                                                                    setAddMode('none');
                                                                                    setInlineSearch('');
                                                                                }}
                                                                            >
                                                                                <div className={styles.inlineItemInfo}>
                                                                                    <span className={styles.inlineItemName}>{p.name}</span>
                                                                                    <span className={styles.inlineItemMeta}>{p.type} | {p.price.toLocaleString()}원 ({p.insuranceType})</span>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* 고급 옵션 토글 및 비우기 버튼 */}
                                                    {totalOrdersCount > 0 && (
                                                        <div className={styles.advancedOptionsWrapper}>
                                                            <button 
                                                                type="button" 
                                                                className={styles.advancedOptionsToggleBtn}
                                                                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                                                            >
                                                                고급 옵션 {showAdvancedOptions ? '▲' : '▼'}
                                                            </button>
                                                            {showAdvancedOptions && (
                                                                <div className={styles.advancedOptionsContent}>
                                                                    <button 
                                                                        type="button" 
                                                                        className={styles.clearAllBtnInline}
                                                                        onClick={() => {
                                                                            handleClearAllOrders();
                                                                            setShowAdvancedOptions(false);
                                                                        }}
                                                                    >
                                                                        비우기
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Tabs.Panel>
                                <Tabs.Panel value="documents">
                                    <div className={styles.documentsPanel}>
                                        

                                        <div className={styles.docFormLayout}>
                                            {/* 좌측: 서류 종류 선택 */}
                                            <div className={styles.docFormLeft}>
                                                <div className={styles.docCheckList}>
                                                    {DOCUMENT_TYPES.map((doc) => {
                                                        const isChecked = selectedDocs.includes(doc.id);
                                                        return (
                                                            <label key={doc.id} className={`${styles.docCheckLabel} ${isChecked ? styles.docCheckLabelActive : ''}`}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={() => {
                                                                        if (isChecked) {
                                                                            setSelectedDocs(prev => prev.filter(id => id !== doc.id));
                                                                        } else {
                                                                            setSelectedDocs(prev => [...prev, doc.id]);
                                                                        }
                                                                    }}
                                                                    className={styles.docCheckbox}
                                                                />
                                                                <div className={styles.docCheckMeta}>
                                                                    <span className={styles.docCheckName}>{doc.name}</span>
                                                                    <span className={styles.docCheckPrice}>{doc.price > 0 ? `${doc.price.toLocaleString()}원` : '무료'}</span>
                                                                </div>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* 우측: 선택된 서류별 개별 상세 정보 입력 */}
                                            <div className={styles.docFormRight}>
                                                {selectedDocs.length === 0 ? (
                                                    <div className={styles.docEmptySelection}>
                                                        좌측에서 발급할 서류를 선택해 주십시오.
                                                    </div>
                                                ) : (
                                                    <div className={styles.docCardContainer}>
                                                        {selectedDocs.map((docId) => {
                                                            const doc = DOCUMENT_TYPES.find(d => d.id === docId);
                                                            if (!doc) return null;
                                                            const config = docConfigs[docId] || { copies: 1, opinion: '' };
                                                            const isOpinionRequired = docId === 'doc_general' || docId === 'doc_opinion';

                                                            return (
                                                                <div key={docId} className={styles.docItemCard}>
                                                                    <div className={styles.docItemHeader}>
                                                                        <span className={styles.docItemTitle}>{doc.name}</span>
                                                                        
                                                                        {/* 부수 조절 컨트롤 (헤더에 배치) */}
                                                                        <div className={styles.qtyControl}>
                                                                            <button 
                                                                                type="button" 
                                                                                onClick={() => {
                                                                                    setDocConfigs(prev => ({
                                                                                        ...prev,
                                                                                        [docId]: { ...config, copies: Math.max(1, config.copies - 1) }
                                                                                    }));
                                                                                }}
                                                                                className={styles.qtyBtn}
                                                                            >
                                                                                -
                                                                            </button>
                                                                            <span className={styles.qtyValue}>{config.copies}</span>
                                                                            <button 
                                                                                type="button" 
                                                                                onClick={() => {
                                                                                    setDocConfigs(prev => ({
                                                                                        ...prev,
                                                                                        [docId]: { ...config, copies: config.copies + 1 }
                                                                                    }));
                                                                                }}
                                                                                className={styles.qtyBtn}
                                                                            >
                                                                                +
                                                                            </button>
                                                                        </div>

                                                                        <button
                                                                            type="button"
                                                                            className={styles.docItemRemoveBtn}
                                                                            onClick={() => setSelectedDocs(prev => prev.filter(id => id !== docId))}
                                                                        >
                                                                            제거
                                                                        </button>
                                                                    </div>

                                                                    {/* 소견 입력창을 카드 바디에 항상 렌더링 */}
                                                                    {isOpinionRequired && (
                                                                        <div className={styles.docItemBody}>
                                                                            <div className={styles.docItemOpinionRow}>
                                                                                <textarea
                                                                                    value={config.opinion}
                                                                                    onChange={(e) => {
                                                                                        setDocConfigs(prev => ({
                                                                                            ...prev,
                                                                                            [docId]: { ...config, opinion: e.target.value }
                                                                                        }));
                                                                                    }}
                                                                                    placeholder={`${doc.name}에 기재될 임상 소견을 입력하십시오...`}
                                                                                    className={styles.docItemTextArea}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {/* 하단 요약 및 발급 실행 */}
                                                <div className={styles.docSummaryBox}>
                                                    <div className={styles.docSummaryRow}>
                                                        <span>선택된 서류</span>
                                                        <span>{selectedDocs.length}건</span>
                                                    </div>
                                                    <div className={`${styles.docSummaryRow} ${styles.docSummaryTotal}`}>
                                                        <span>예상 총 비용</span>
                                                        <span>
                                                            {selectedDocs.reduce((sum, docId) => {
                                                                const doc = DOCUMENT_TYPES.find(d => d.id === docId);
                                                                const config = docConfigs[docId] || { copies: 1, opinion: '' };
                                                                return sum + (doc?.price || 0) * config.copies;
                                                            }, 0).toLocaleString()}원
                                                        </span>
                                                    </div>
                                                </div>

                                                <Button
                                                    color={PAGE_THEME_COLOR}
                                                    fullWidth
                                                    disabled={selectedDocs.length === 0}
                                                    onClick={() => {
                                                        const details = selectedDocs.map(docId => {
                                                            const doc = DOCUMENT_TYPES.find(d => d.id === docId);
                                                            const config = docConfigs[docId] || { copies: 1, opinion: '' };
                                                            const opinionSummary = config.opinion ? ` (소견: ${config.opinion.substring(0, 15)}...)` : '';
                                                            return `- ${doc?.name}: ${config.copies}부${opinionSummary}`;
                                                        }).join('\n');
                                                        
                                                        alert(`[서류 발급 신청 완료]\n\n대상자: ${patient ? patient.name : '선택 환자 없음'}\n\n신청 내용:\n${details}\n\n서류 발급 신청이 원격 전송되었습니다. 접수 수납 처에서 확인 및 출력이 가능합니다.`);
                                                        setSelectedDocs([]);
                                                        setDocConfigs({
                                                            doc_general: { copies: 1, opinion: '' },
                                                            doc_opinion: { copies: 1, opinion: '' }
                                                        });
                                                        setActiveOrderTab('documents');
                                                    }}
                                                >
                                                    서류 발급 신청 전송
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Tabs.Panel>
                                <Tabs.Panel value="surgery">
                                    <div className={styles.surgeryPanel}>
                                        <div style={{ marginBottom: '8px' }}>
                                            <label className={styles.surgInputLabel}>수술명</label>
                                            <Input 
                                                type="text" 
                                                size="sm" 
                                                placeholder="수술명 입력"
                                                color="blue"
                                                value={surgName}
                                                onChange={(e) => setSurgName(e.target.value)}
                                            />
                                        </div>

                                        <div className={styles.surgFormRow} style={{ marginBottom: '8px' }}>
                                            <div>
                                                <label className={styles.surgInputLabel}>희망일</label>
                                                <Input 
                                                    type="date"
                                                    size="sm"
                                                    color="blue"
                                                    value={surgHopeDate}
                                                    onChange={(e) => setSurgHopeDate(e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className={styles.surgInputLabel}>마취 구분</label>
                                                <select 
                                                    className={styles.surgSelect}
                                                    value={surgAnesthesia}
                                                    onChange={(e) => setSurgAnesthesia(e.target.value)}
                                                >
                                                    <option value="전신마취">전신마취</option>
                                                    <option value="척추마취">척추마취</option>
                                                    <option value="국소마취">국소마취</option>
                                                    <option value="수면마취">수면마취</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: '8px' }}>
                                            <label className={styles.surgCheckboxLabel}>
                                                <input 
                                                    type="checkbox" 
                                                    className={styles.surgCheckbox}
                                                    checked={surgIsUrgent}
                                                    onChange={(e) => setSurgIsUrgent(e.target.checked)}
                                                />
                                                긴급 수술
                                            </label>
                                        </div>

                                        <div style={{ marginBottom: '12px' }}>
                                            <label className={styles.surgInputLabel}>수술 소견</label>
                                            <textarea 
                                                className={styles.surgTextArea}
                                                placeholder="수술 소견 및 필요 사유"
                                                value={surgMemo}
                                                onChange={(e) => setSurgMemo(e.target.value)}
                                            />
                                        </div>

                                        <Button 
                                            color="blue" 
                                            fullWidth
                                            onClick={handleSubmitSurgeryOrder}
                                        >
                                            수술 오더 전송
                                        </Button>
                                    </div>
                                </Tabs.Panel>
                            </div>
                        </Tabs>
                    </div>
                </div>
            </div>

            {/* 3. 즉석 신규 에피소드 개설 모달 */}
            {showNewEpisodeModal && (
                <Modal width="400px" height="auto" onClick={() => setShowNewEpisodeModal(false)}>
                    <Modal.Header>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>신규 에피소드</span>
                        <Modal.CloseBtn onClick={() => setShowNewEpisodeModal(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <form onSubmit={handleCreateNewEpisode} style={{ marginTop: '4px' }} className={styles.modalForm}>
                            <FormGroup size="md">
                                <FormRow columns={1}>
                                    <FormControl label="시작일">
                                        <Input
                                            type="text"
                                            size="sm"
                                            value={todayStr}
                                            readOnly
                                            color={PAGE_THEME_COLOR}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="상병명 (진단명)" required>
                                        <div style={{ position: 'relative' }}>
                                            <Input
                                                type="text"
                                                size="sm"
                                                placeholder="상병명 또는 코드를 검색하세요..."
                                                required
                                                value={newEpisodeDx}
                                                onChange={(e) => {
                                                    setNewEpisodeDx(e.target.value);
                                                    setShowNewEpDxDropdown(true);
                                                }}
                                                onFocus={() => setShowNewEpDxDropdown(true)}
                                                color={PAGE_THEME_COLOR}
                                            />
                                            {showNewEpDxDropdown && newEpisodeDx && (
                                                <div className={styles.modalDxDropdown}>
                                                    {DISEASES.filter(d => 
                                                        d.name.toLowerCase().includes(newEpisodeDx.toLowerCase()) || 
                                                        d.code.toLowerCase().includes(newEpisodeDx.toLowerCase())
                                                    ).map((d) => (
                                                        <div 
                                                            key={d.code} 
                                                            className={styles.modalDxDropdownItem}
                                                            onClick={() => {
                                                                setNewEpisodeDx(d.name);
                                                                setNewEpisodeDxCode(d.code);
                                                                setShowNewEpDxDropdown(false);
                                                            }}
                                                        >
                                                            <span>{d.name.split(' (')[0]}</span>
                                                            <span className={styles.modalDxCodeBadge}>{d.code}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="상병 코드">
                                        <Input
                                            type="text"
                                            size="sm"
                                            placeholder="상병을 검색하면 자동으로 입력됩니다."
                                            value={newEpisodeDxCode}
                                            readOnly
                                            color={PAGE_THEME_COLOR}
                                        />
                                    </FormControl>
                                </FormRow>

                                <div style={{ marginTop: '24px' }}>
                                    <Button variant="solid" color="blue" size="md" fullWidth type="submit">
                                        에피소드 개설
                                    </Button>
                                </div>
                            </FormGroup>
                        </form>
                    </Modal.Content>
                </Modal>
            )}

            {/* 4. 최종 진료 완료 컨펌 모달 */}
            {showCompleteConfirmModal && (
                <Modal width="460px" onClick={() => setShowCompleteConfirmModal(false)}>
                    <Modal.Header>
                        <Modal.Title>진료 완료 및 저장 확인</Modal.Title>
                        <Modal.CloseBtn onClick={() => setShowCompleteConfirmModal(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <div className={styles.confirmModalBody}>
                            <div className={styles.confirmAlertIcon}>⚠️</div>
                            <p className={styles.confirmMainText}>
                                <strong>{patient?.name}</strong> 환자의 오늘 진료 기록을 최종 저장하고 진료를 완료하시겠습니까?
                            </p>
                            <p className={styles.confirmSubText}>
                                이 진료 기록은 아래 선택된 에피소드 폴더에 귀속되어 영구 보존됩니다.
                            </p>
                            <div className={styles.confirmSelectorWrapper}>
                                <label className={styles.confirmSelectLabel}>저장할 에피소드 폴더 지정:</label>
                                <select
                                    className={styles.confirmEpisodeSelect}
                                    value={activeEpisodeId || ''}
                                    onChange={(e) => setActiveEpisodeId(e.target.value)}
                                >
                                    {episodes.map(ep => (
                                        <option key={ep.id} value={ep.id}>
                                            {ep.startDate.replace(/-/g, '.')} {ep.diagnosis}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.confirmSOAPPreview}>
                                <div className={styles.previewRow}>
                                    <strong>주관적 증상 (S):</strong>
                                    <span className={styles.previewText}>{subjective || '(비어있음)'}</span>
                                </div>
                                <div className={styles.previewRow}>
                                    <strong>객관적 소견 (O):</strong>
                                    <span className={styles.previewText}>{objective || '(비어있음)'}</span>
                                </div>
                                <div className={styles.previewRow}>
                                    <strong>주진단 상병 (A):</strong>
                                    <span className={styles.previewText}>
                                        {primaryDisease ? `${primaryDisease.name} [${primaryDisease.code}]` : '(상병 지정 없음)'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <Button variant="outline" color="slate" size="sm" onClick={() => setShowCompleteConfirmModal(false)}>
                                취소
                            </Button>
                            <Button variant="solid" color="blue" size="sm" onClick={handleFinalSaveConfirm}>
                                최종 완료 및 저장
                            </Button>
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
