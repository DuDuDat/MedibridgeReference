import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import styles from './DoctorEMR.module.css';
import { Input } from '../../../components/Input';
import { Tabs } from '../../../components/Tabs';
import { Modal } from '../../../components/Modal';
import { FormControl } from '../../../components/FormControl';
import { Dropdown } from '../../../components/Dropdown';
import { Table } from '../../../components/Table';
import type { WaitingPatient, ClinicalEpisode } from '../doctor.schema';
import {
    MOCK_EPISODE_HISTORY
} from './DoctorDiagnosis';
import type { EpisodeHistoryItem } from './DoctorDiagnosis';

// Local Mock Imaging Data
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

// Local Mock Lab Trends
export interface TrendValue {
    val: number;
    status: 'normal' | 'high' | 'low';
}
export interface TrendItem {
    name: string;
    refRange: string;
    unit: string;
    values: TrendValue[];
}
export interface PatientTrend {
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

export const DoctorEMR = () => {
    const { 
        selectedPatientId, 
        setSelectedPatientId,
        waitingPatients,
        allEpisodes: globalEpisodes
    } = useOutletContext<{
        selectedPatientId: string | null;
        setSelectedPatientId: (id: string | null) => void;
        waitingPatients: WaitingPatient[];
        allEpisodes: ClinicalEpisode[];
    }>();

    // 환자 목록 상태
    const patients = waitingPatients;
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<WaitingPatient | null>(() => {
        const list: WaitingPatient[] = waitingPatients;
        if (list.length > 0) {
            const initialId = selectedPatientId || list[0].id;
            return list.find((p) => p.id === initialId) || list[0];
        }
        return null;
    });

    // 테이블 컬럼 선언
    const patientColumns = useMemo(() => [
        {
            header: '이름',
            key: 'name',
            width: '30%',
            align: 'left' as const,
            render: (row: WaitingPatient) => (
                <span className={styles.patientNameCell}>{row.name}</span>
            )
        },
        {
            header: '생년월일',
            key: 'birthDate',
            width: '35%',
            align: 'left' as const
        },
        {
            header: '나이/성별',
            key: 'ageGender',
            width: '35%',
            align: 'left' as const,
            render: (row: WaitingPatient) => `${row.age}세/${row.gender}`
        }
    ], []);

    // 선택된 환자가 바뀔 때 상위 레이아웃 컨텍스트와 동기화
    useEffect(() => {
        if (selectedPatient && selectedPatient.id !== selectedPatientId) {
            setSelectedPatientId(selectedPatient.id);
        }
    }, [selectedPatient, selectedPatientId, setSelectedPatientId]);

    // 에피소드 목록 조회
    const allEpisodes = globalEpisodes;
    const patientEpisodes = selectedPatient
        ? allEpisodes.filter((ep) => ep.patientId === selectedPatient.id)
        : [];

    // 선택된 에피소드 상태
    const [selectedEpisode, setSelectedEpisode] = useState<ClinicalEpisode | null>(null);

    // 환자가 바뀔 때 에피소드 초기값 설정
    useEffect(() => {
        if (selectedPatient) {
            const patientEps = allEpisodes.filter((ep) => ep.patientId === selectedPatient.id);
            if (patientEps.length > 0) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setSelectedEpisode(patientEps[0]);
            } else {
                setSelectedEpisode(null);
            }
        } else {
            setSelectedEpisode(null);
        }
    }, [selectedPatient, allEpisodes]);

    // EMR 탭 상태
    const [activeTab, setActiveTab] = useState<'record' | 'imaging' | 'trends' | 'orderHistory'>('record');

    // 이미지 필터 및 모달 상태
    const [imgFilter, setImgFilter] = useState<'XRAY' | 'CT' | 'MRI' | 'US'>('XRAY');
    const [activeImagingForView, setActiveImagingForView] = useState<{
        id: string;
        type: 'XRAY' | 'CT' | 'MRI' | 'US';
        label: string;
        date: string;
        url: string;
        findings?: string;
    } | null>(null);

    // 검사 트렌드 뷰 모드
    const [trendsViewMode, setTrendsViewMode] = useState<'table' | 'chart'>('table');

    // 검색어 필터링
    const filteredPatients = patients.filter(
        (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.birthDate.includes(searchQuery)
    );

    // 선택된 환자의 EMR 데이터 해석
    const getEMRData = () => {
        if (!selectedPatient) return { historyList: [], patientImages: [], trends: undefined };

        // 1. 에피소드 이력 매핑
        let historyList: EpisodeHistoryItem[] = [];
        if (selectedEpisode) {
            const mockHistory = MOCK_EPISODE_HISTORY[selectedEpisode.id];
            if (mockHistory && mockHistory.length > 0) {
                // Mock 이력이 있으면 복사하고 에피소드 처방 정보 등 최신 업데이트 반영
                const copiedHistory = mockHistory.map((h, index) => {
                    if (index === 0 && selectedEpisode.prescribedMedications) {
                        return {
                            ...h,
                            prescribedMedications: selectedEpisode.prescribedMedications.map(m => ({
                                name: m.name,
                                dosage: m.dosage,
                                frequency: m.frequency,
                                days: m.days,
                                status: m.status || '완료'
                            }))
                        };
                    }
                    return h;
                });
                historyList = [...copiedHistory];
            } else if (selectedEpisode.subjective) {
                // Mock 이력은 없으나 에피소드 자체에 기록이 있는 경우 (방금 완료한 에피소드 등)
                historyList.push({
                    date: selectedEpisode.startDate.replace(/-/g, '.'),
                    subjective: selectedEpisode.subjective,
                    objective: selectedEpisode.objective || '',
                    assessment: selectedEpisode.assessment || '',
                    plan: selectedEpisode.plan || '',
                    prescribedMedications: selectedEpisode.prescribedMedications?.map(m => ({
                        name: m.name,
                        dosage: m.dosage,
                        frequency: m.frequency,
                        days: m.days,
                        status: m.status || '완료'
                    }))
                });
            }
        }

        // 날짜 내림차순 정렬
        historyList.sort((a, b) => new Date(b.date.replace(/\./g, '-')).getTime() - new Date(a.date.replace(/\./g, '-')).getTime());

        // 2. 영상 이미지
        const patientImages = MOCK_IMAGING_DATA[selectedPatient.id] || [];

        // 3. 검사 결과 트렌드
        const trends = MOCK_TEST_TRENDS[selectedPatient.id];

        return { historyList, patientImages, trends };
    };

    const { historyList, patientImages, trends } = getEMRData();
    const filteredImages = patientImages.filter((img) => img.type === imgFilter);

    // 검사 결과 트렌드 테이블 동적 컬럼 구성
    const trendColumns = useMemo(() => {
        if (!trends) return [];
        const baseCols = [
            {
                header: '검사 항목',
                key: 'name',
                width: '25%',
                align: 'left' as const,
                render: (row: TrendItem) => <span style={{ fontWeight: 700 }}>{row.name}</span>
            },
            {
                header: '기준치',
                key: 'refRange',
                width: '15%',
                align: 'center' as const,
                render: (row: TrendItem) => <span style={{ color: '#64748b' }}>{row.refRange}</span>
            },
            {
                header: '단위',
                key: 'unit',
                width: '15%',
                align: 'center' as const,
                render: (row: TrendItem) => <span style={{ color: '#64748b' }}>{row.unit}</span>
            }
        ];

        const dateCols = trends.dates.map((d, dateIdx) => ({
            header: d,
            key: `val_${dateIdx}`,
            width: `${45 / trends.dates.length}%`,
            align: 'center' as const,
            render: (row: TrendItem) => {
                const v = row.values[dateIdx];
                if (!v) return '-';
                return (
                    <span
                        style={{
                            color: v.status === 'high' ? '#ef4444' : v.status === 'low' ? '#3b82f6' : '#1e293b',
                            fontWeight: v.status !== 'normal' ? 'bold' : 'normal',
                        }}
                    >
                        {v.val}
                        {v.status === 'high' && ' ▲'}
                        {v.status === 'low' && ' ▼'}
                    </span>
                );
            }
        }));

        return [...baseCols, ...dateCols];
    }, [trends]);

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 환자 목록 패널 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 검색 필터 */}
                        <div className={styles.searchSection}>
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="환자명 또는 생년월일 검색..."
                                size="sm"
                                color="indigo"
                            />
                        </div>

                        {/* 환자 목록 테이블 */}
                        <div className={styles.patientListSection}>
                            <Table<WaitingPatient>
                                columns={patientColumns}
                                data={filteredPatients}
                                size="sm"
                                color="blue"
                                onRowClick={(p) => {
                                    setSelectedPatient(p);
                                    setSelectedPatientId(p.id);
                                    setActiveTab('record');
                                }}
                                rowClassName={(p) => (selectedPatient?.id === p.id ? styles.patientRowActive : '')}
                                emptyMessage="검색 조건에 맞는 환자가 없습니다."
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 EMR 상세 패널 */}
                <div className={styles.rightPanel}>
                    {selectedPatient ? (
                        <div className={styles.detailCard}>
                            {/* 조회할 에피소드 셀렉터 바 */}
                            <div className={styles.refEpisodeSelectorBar}>
                                <FormControl label="진료 에피소드">
                                    <Dropdown
                                        trigger={(isOpen) => (
                                            <button 
                                                type="button" 
                                                className={styles.episodeDropdownTrigger}
                                                disabled={patientEpisodes.length === 0}
                                            >
                                                <span>
                                                    {patientEpisodes.length === 0
                                                        ? '등록된 에피소드 없음'
                                                        : selectedEpisode
                                                            ? `[${selectedEpisode.startDate.replace(/-/g, '.')}] ${selectedEpisode.diagnosis}`
                                                            : '에피소드 선택'}
                                                </span>
                                                {patientEpisodes.length > 0 && (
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
                                                )}
                                            </button>
                                        )}
                                        align="left"
                                        color="slate"
                                        fullWidth
                                    >
                                        {patientEpisodes.map((ep) => (
                                            <button
                                                key={ep.id}
                                                type="button"
                                                className={selectedEpisode?.id === ep.id ? 'active' : ''}
                                                onClick={() => setSelectedEpisode(ep)}
                                            >
                                                [{ep.startDate.replace(/-/g, '.')}] {ep.diagnosis}
                                            </button>
                                        ))}
                                    </Dropdown>
                                </FormControl>
                            </div>

                            {/* EMR 탭 컨테이너 */}
                            <Tabs
                                activeTab={activeTab}
                                onChange={(val) => setActiveTab(val as 'record' | 'imaging' | 'trends' | 'orderHistory')}
                                color="blue"
                                className={styles.refTabsContainer}
                                style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}
                            >
                                <div className={styles.refTabsHeaderWrapper}>
                                    <Tabs.List>
                                        <Tabs.Tab value="record">진료 기록</Tabs.Tab>
                                        <Tabs.Tab value="imaging">영상/이미지</Tabs.Tab>
                                        <Tabs.Tab value="trends">검사 결과</Tabs.Tab>
                                        <Tabs.Tab value="orderHistory">OCS 처방 이력</Tabs.Tab>
                                    </Tabs.List>
                                </div>

                                <div className={styles.tabViewport}>
                                    {/* 1. 진료 기록 (SOAP) */}
                                    <Tabs.Panel value="record">
                                        {!selectedEpisode ? (
                                            <div className={styles.emptyView}>진료 에피소드를 선택해 주십시오.</div>
                                        ) : historyList.length > 0 ? (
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
                                            <div className={styles.emptyView}>진료 기록이 없습니다.</div>
                                        )}
                                    </Tabs.Panel>

                                    {/* 2. 영상/이미지 */}
                                    <Tabs.Panel value="imaging">
                                        <div className={styles.imagingView}>
                                            <div className={styles.imagingHeader}>
                                                <div className={styles.subFilterBar}>
                                                    {(['XRAY', 'CT', 'MRI', 'US'] as const).map((type) => (
                                                        <button
                                                            key={type}
                                                            type="button"
                                                            className={`${styles.subFilterBtn} ${imgFilter === type ? styles.subFilterBtnActive : ''}`}
                                                            onClick={() => setImgFilter(type)}
                                                        >
                                                            {type === 'XRAY' ? 'X-Ray' : type === 'US' ? '초음파' : type}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {filteredImages.length > 0 ? (
                                                <div className={styles.imageGrid}>
                                                    {filteredImages.map((img) => (
                                                        <div
                                                            key={img.id}
                                                            className={styles.imageCard}
                                                            onClick={() => setActiveImagingForView(img)}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            <div className={styles.imageContainer}>
                                                                <img src={img.url} alt={img.label} className={styles.thumbnail} />
                                                            </div>
                                                            <div className={styles.imageMeta}>
                                                                <span className={styles.imageDate}>{img.date}</span>
                                                                <span className={styles.imageLabel} title={img.label}>
                                                                    {img.label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className={styles.emptyView}>해당 카테고리의 영상 기록이 존재하지 않습니다.</div>
                                            )}
                                        </div>
                                    </Tabs.Panel>

                                    {/* 3. 검사 결과 */}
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
                                                        <Table<TrendItem>
                                                            columns={trendColumns}
                                                            data={trends.items}
                                                            size="sm"
                                                            color="blue"
                                                        />
                                                    ) : (
                                                        <div className={styles.trendsGrid}>
                                                            {trends.items.map((item, itemIdx) => {
                                                                const [refMin, refMax] = item.refRange.split(' - ').map(parseFloat);
                                                                const vals = item.values.map((v) => v.val);

                                                                const data = {
                                                                    labels: trends.dates.map((d) => d.substring(5)),
                                                                    datasets: [
                                                                        {
                                                                            label: item.name,
                                                                            data: vals,
                                                                            borderColor: '#3b82f6',
                                                                            borderWidth: 2,
                                                                            tension: 0.35,
                                                                            fill: true,
                                                                            backgroundColor: 'rgba(59, 130, 246, 0.04)',
                                                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                            pointBackgroundColor: (context: any) => {
                                                                                const index = context.dataIndex;
                                                                                const val = context.dataset.data[index];
                                                                                if (val === undefined || val === null) return '#3b82f6';
                                                                                if (!isNaN(refMax) && val > refMax) return '#ef4444';
                                                                                if (!isNaN(refMin) && val < refMin) return '#3b82f6';
                                                                                return '#64748b';
                                                                            },
                                                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                            pointBorderColor: (context: any) => {
                                                                                const index = context.dataIndex;
                                                                                const val = context.dataset.data[index];
                                                                                if (val === undefined || val === null) return '#ffffff';
                                                                                if (!isNaN(refMax) && val > refMax) return '#ef4444';
                                                                                if (!isNaN(refMin) && val < refMin) return '#3b82f6';
                                                                                return '#ffffff';
                                                                            },
                                                                            pointBorderWidth: 2,
                                                                            pointRadius: 4,
                                                                            pointHoverRadius: 6,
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
                                                                        } : null,
                                                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                    ].filter(Boolean) as any[],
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
                                                                        },
                                                                    },
                                                                    scales: {
                                                                        x: {
                                                                            grid: { display: false },
                                                                            ticks: { font: { size: 9 }, color: '#94a3b8' },
                                                                        },
                                                                        y: {
                                                                            grid: { color: '#f1f5f9' },
                                                                            ticks: { font: { size: 9 }, color: '#94a3b8' },
                                                                        },
                                                                    },
                                                                };

                                                                return (
                                                                    <div key={itemIdx} className={styles.trendChartCard}>
                                                                        <div className={styles.trendChartMeta}>
                                                                            <span className={styles.trendChartName}>{item.name}</span>
                                                                            <span className={styles.trendChartRange}>
                                                                                기준치: {item.refRange} {item.unit}
                                                                            </span>
                                                                        </div>
                                                                        <div className={styles.trendChartWrapper} style={{ height: '100px' }}>
                                                                            <Line data={data} options={options} />
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <div className={styles.emptyView}>검사 결과 기록이 존재하지 않습니다.</div>
                                            )}
                                        </div>
                                    </Tabs.Panel>

                                    {/* 4. OCS 처방 이력 */}
                                    <Tabs.Panel value="orderHistory">
                                        <div className={styles.orderHistoryView}>
                                            {!selectedEpisode ? (
                                                <div className={styles.emptyView}>진료 에피소드를 선택해 주십시오.</div>
                                            ) : (() => {
                                                const itemsWithOrders = historyList.filter(
                                                    (hist) => hist.prescribedMedications && hist.prescribedMedications.length > 0
                                                );

                                                if (itemsWithOrders.length === 0) {
                                                    return <div className={styles.emptyView}>과거 OCS 처방 이력이 존재하지 않습니다.</div>;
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
                                            })()}
                                        </div>
                                    </Tabs.Panel>
                                </div>
                            </Tabs>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.emptyIconDetail}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <polyline points="10 9 9 9 8 9" />
                            </svg>
                            <p className={styles.emptyDetailText}>좌측 목록에서 환자를 선택하면 상세 EMR 기록을 확인할 수 있습니다.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 촬영 이미지 뷰어 모달 */}
            {activeImagingForView && (
                <Modal onClick={() => setActiveImagingForView(null)} width="720px">
                    <Modal.Header>
                        <Modal.Title>{activeImagingForView.label}</Modal.Title>
                        <Modal.CloseBtn onClick={() => setActiveImagingForView(null)} />
                    </Modal.Header>
                    <Modal.Content>
                        <div className={styles.modalBody}>
                            <div className={styles.modalImageWrapper}>
                                <img src={activeImagingForView.url} alt={activeImagingForView.label} className={styles.modalImage} />
                            </div>
                            <div className={styles.modalRightSection}>
                                <div className={styles.modalInfoGrid2Col}>
                                    <div className={styles.modalInfoItem}>
                                        <span className={styles.modalInfoLabel}>검사구분</span>
                                        <span className={styles.modalInfoValue}>{activeImagingForView.type}</span>
                                    </div>
                                    <div className={styles.modalInfoItem}>
                                        <span className={styles.modalInfoLabel}>검사일자</span>
                                        <span className={styles.modalInfoValue}>{activeImagingForView.date}</span>
                                    </div>
                                </div>
                                <div className={styles.modalFindingContainer}>
                                    <h4 className={styles.modalFindingTitle}>판독 소견 (Findings)</h4>
                                    <div className={styles.modalFindingBox}>
                                        <p className={styles.modalFindingContent}>
                                            {activeImagingForView.findings || '등록된 판독 소견이 없습니다.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
