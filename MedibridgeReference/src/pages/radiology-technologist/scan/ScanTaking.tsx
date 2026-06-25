import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import styles from './ScanTaking.module.css';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { InfoField } from '../../../components/InfoField';
import { Dropdown } from '../../../components/Dropdown';
import { Textarea } from '../../../components/Textarea';
import { Button } from '../../../components/Button';

interface PatientData {
    patientId: string;
    name: string;
    age: number;
    gender: '남' | '여';
    type: 'X-ray' | 'CT' | 'MRI' | 'US';
    orderName: string;
    birthDate: string;
}

const DEFAULT_PATIENTS: Record<string, PatientData> = {
    'x-ray': { patientId: 'P2001', name: '김일반', age: 45, gender: '남', type: 'X-ray', orderName: 'Chest PA (흉부 X-ray)', birthDate: '811015' },
    'ct': { patientId: 'P2002', name: '이단층', age: 32, gender: '여', type: 'CT', orderName: 'Brain CT (뇌 CT)', birthDate: '940312' },
    'mri': { patientId: 'P2003', name: '박공명', age: 60, gender: '남', type: 'MRI', orderName: 'Spine MRI (척추 MRI)', birthDate: '660520' },
    'us': { patientId: 'P2004', name: '최초음', age: 28, gender: '남', type: 'US', orderName: 'Abdomen US (복부 초음파)', birthDate: '980724' }
};

interface OrderItem {
    name: string;
    status: 'READY' | 'SCANNING' | 'COMPLETED' | 'SENT';
}

type ScanStep = 'READY' | 'SCANNING' | 'COMPLETED' | 'SENT';

export const ScanTaking = () => {
    const location = useLocation();
    const { modality } = useParams<{ modality: string }>();

    // Retrieve patient data from routing state or use default fallback matching the modality URL parameter
    const patientKey = modality?.toLowerCase() || 'x-ray';
    const patient: PatientData = location.state?.patient || DEFAULT_PATIENTS[patientKey] || DEFAULT_PATIENTS['x-ray'];

    const initialOrders = patient.orderName
        ? patient.orderName.split(/[,+\n]/).map(o => o.trim()).filter(Boolean)
        : [];

    const [orders, setOrders] = useState<OrderItem[]>(
        initialOrders.map(name => ({ name, status: 'READY' }))
    );
    const [activeOrderIndex, setActiveOrderIndex] = useState<number>(0);

    const [step, setStep] = useState<ScanStep>('READY');
    const [scanProgress, setScanProgress] = useState(0);
    const [finding, setFinding] = useState<string>('');
    const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);

    // AI 분석 시뮬레이션
    const handleAiAnalyze = () => {
        if (isAiAnalyzing) return;
        setIsAiAnalyzing(true);
        
        setTimeout(() => {
            const currentOrder = orders[activeOrderIndex]?.name || '';
            let mockFinding = '';
            
            if (currentOrder.toLowerCase().includes('chest') || currentOrder.toLowerCase().includes('흉부')) {
                mockFinding = "[AI 분석 결과: Chest PA]\n- 양측 폐야에 특이적인 활동성 병변이나 병적 침윤 소견 관찰되지 않음.\n- 심장의 크기와 윤곽은 정상 범위 내에 있음.\n- 양측 늑막횡격막각(CPA)은 보존되어 있어 흉막 삼출 없음.";
            } else if (currentOrder.toLowerCase().includes('brain') || currentOrder.toLowerCase().includes('뇌')) {
                mockFinding = "[AI 분석 결과: Brain CT]\n- 뇌실질 내 고밀도의 급성 출혈 또는 저밀도의 허혈성 병변 관찰되지 않음.\n- midline 구조가 정중선에 잘 위치하고 있음.\n- 정상 범위 내의 뇌실 및 뇌구 크기 관찰됨.";
            } else if (currentOrder.toLowerCase().includes('spine') || currentOrder.toLowerCase().includes('척추')) {
                mockFinding = "[AI 분석 결과: Spine MRI]\n- L4-5 및 L5-S1 요추 추간판의 경도 후방 팽윤(bulging) 소견 관찰됨.\n- 뚜렷한 신경근 압박이나 척추관 협착 소견은 관찰되지 않음.\n- 척추 뼈의 정렬 상태 양호함.";
            } else if (currentOrder.toLowerCase().includes('abdomen') || currentOrder.toLowerCase().includes('복부')) {
                mockFinding = "[AI 분석 결과: Abdomen US]\n- 간실질의 에코(echo)가 다소 증가해 있어 경도 지방간(mild fatty liver) 의심.\n- 담낭, 담도, 췌장 및 비장에서 국소성 종괴나 결석 등의 특이 병변 없음.";
            } else {
                mockFinding = `[AI 분석 결과: 영상의학 촬영]\n- 촬영 영역 내 뚜렷한 기질적 병변이나 비정상 소견 관찰되지 않음.\n- 임상적 소견과 연계하여 추적 관찰을 권장함.`;
            }
            
            setFinding(mockFinding);
            setIsAiAnalyzing(false);
        }, 1000);
    };

    // 각 촬영 오더 진행상태 라벨 반환
    const getStatusLabel = (status: string) => {
        if (status === 'SENT') return '전송 완료';
        if (status === 'COMPLETED') return '촬영 완료';
        if (status === 'SCANNING') return '촬영 중';
        return '대기 중';
    };



    // 촬영 오더명 기반 촬영부위 반환 헬퍼
    const getBodyPart = (orderName: string) => {
        if (!orderName) return '-';
        const name = orderName.toLowerCase();
        if (name.includes('chest') || name.includes('흉부')) return '흉부';
        if (name.includes('brain') || name.includes('뇌') || name.includes('머리')) return '머리';
        if (name.includes('spine') || name.includes('척추') || name.includes('요추')) return '척추';
        if (name.includes('abdomen') || name.includes('복부') || name.includes('상복부')) return '복부';
        if (name.includes('knee') || name.includes('무릎')) return '무릎';
        if (name.includes('hand') || name.includes('손목') || name.includes('손')) return '손목';
        if (name.includes('thyroid') || name.includes('목') || name.includes('갑상선')) return '목';
        return '기타';
    };

    // 오더를 직접 선택하여 강제로 전환
    const handleSelectOrder = (index: number) => {
        setActiveOrderIndex(index);
        setStep(orders[index].status);
        setScanProgress(0);
    };

    // Simulate scanning progress
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (step === 'SCANNING') {
            interval = setInterval(() => {
                setScanProgress((prev) => {
                    if (prev >= 100) {
                        clearInterval(interval);
                        setStep('COMPLETED');
                        
                        // 현재 오더의 상태를 촬영 완료로 업데이트
                        setOrders(prevOrders => prevOrders.map((ord, idx) => 
                            idx === activeOrderIndex ? { ...ord, status: 'COMPLETED' } : ord
                        ));
                        return 100;
                    }
                    return prev + 5;
                });
            }, 100);
        }
        return () => clearInterval(interval);
    }, [step, activeOrderIndex]);

    const handleStartScan = () => {
        setStep('SCANNING');
        setScanProgress(0);
        setOrders(prevOrders => prevOrders.map((ord, idx) => 
            idx === activeOrderIndex ? { ...ord, status: 'SCANNING' } : ord
        ));
    };



    // Match image based on order modality type
    const getResultImage = () => {
        if (patient.type === 'CT') {
            return '/images/ct_brain.png';
        }
        // Fallback or default to X-ray image
        return '/images/xray_chest.png';
    };

    return (
        <div className={styles.container}>
            {/* Left: Viewfinder Screen Card */}
            <section className={styles.leftCard}>
                <div className={styles.screenViewport}>
                    {step === 'READY' && (
                        <div className={styles.viewportPlaceholder}>
                            <svg className={styles.cameraIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                            <p className={styles.placeholderText}>장비가 준비되었습니다. 아래 [촬영 시작] 버튼을 눌러주세요.</p>
                        </div>
                    )}

                    {step === 'SCANNING' && (
                        <div className={styles.scanningViewport}>
                            <p className={styles.scanningLabel}>촬영을 진행 중입니다... ({scanProgress}%)</p>
                            <div className={styles.progressContainer}>
                                <div className={styles.progressBar} style={{ width: `${scanProgress}%` }}></div>
                            </div>
                        </div>
                    )}

                    {(step === 'COMPLETED' || step === 'SENT') && (
                        <div className={styles.resultViewport}>
                            <img 
                                src={getResultImage()} 
                                alt="Scan Result" 
                                className={`${styles.resultImage} ${step === 'SENT' ? styles.resultImageSent : ''}`} 
                            />
                            {step === 'SENT' && (
                                <div className={styles.sentOverlay}>
                                    <div className={styles.successToast}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        PACS 전송 완료
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className={styles.screenControls}>
                    {step === 'READY' && (
                        <button className={styles.exposeBtn} onClick={handleStartScan}>
                            촬영 시작
                        </button>
                    )}

                    {step === 'SCANNING' && (
                        <button className={`${styles.exposeBtn} ${styles.scanningBtn}`} disabled>
                            <span className={styles.spinner}></span>
                            촬영 중...
                        </button>
                    )}

                    {step === 'COMPLETED' && (
                        <button className={styles.retryBtn} onClick={handleStartScan}>
                            재촬영
                        </button>
                    )}

                    {step === 'SENT' && (
                        <button className={`${styles.exposeBtn} ${styles.sentBtnActive}`} disabled>
                            전송 완료 (대기열 이동 중...)
                        </button>
                    )}
                </div>
            </section>

            {/* Right: Patient Info Card */}
            <section className={styles.rightCard}>
                <FormGroup size="md">
                    <FormRow columns={1}>
                        <div className={styles.dropdownField}>
                            <Dropdown
                                color="indigo"
                                align="left"
                                fullWidth
                                trigger={(isOpen) => (
                                    <div className={`${styles.dropdownTrigger} ${step === 'SCANNING' ? styles.disabled : ''}`}>
                                        <div className={styles.triggerValue}>
                                            <span className={styles.orderText}>{orders[activeOrderIndex]?.name}</span>
                                            <span className={`${styles.badge} ${styles[orders[activeOrderIndex]?.status.toLowerCase()]}`}>
                                                {getStatusLabel(orders[activeOrderIndex]?.status)}
                                            </span>
                                        </div>
                                        <svg className={`${styles.arrowIcon} ${isOpen ? styles.open : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                )}
                            >
                                {orders.map((ord, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        className={`${styles.dropdownOption} ${idx === activeOrderIndex ? 'active' : ''}`}
                                        onClick={() => step !== 'SCANNING' && handleSelectOrder(idx)}
                                        disabled={step === 'SCANNING'}
                                    >
                                        <span className={styles.optionText}>{ord.name}</span>
                                        <span className={`${styles.badge} ${styles[ord.status.toLowerCase()]}`}>
                                            {getStatusLabel(ord.status)}
                                        </span>
                                    </button>
                                ))}
                            </Dropdown>
                        </div>
                    </FormRow>
                    <div className={styles.infoAndFindingSection}>
                        <FormRow columns={1}>
                            <InfoField 
                                label="촬영부위" 
                                value={getBodyPart(orders[activeOrderIndex]?.name)} 
                            />
                        </FormRow>
                        <FormRow columns={2}>
                            <InfoField 
                                label="환자명" 
                                value={patient.name} 
                                style={{ fontWeight: 600, color: '#1e293b' }} 
                            />
                            <InfoField 
                                label="나이/성별" 
                                value={`${patient.age}세/${patient.gender}`} 
                            />
                        </FormRow>
                        <FormRow columns={1}>
                            <div className={styles.findingField}>
                                <div className={styles.findingHeader}>
                                    <span className={styles.findingTitle}>판독 소견 작성</span>
                                    <Button 
                                        size="xs"
                                        color="indigo"
                                        variant="solid"
                                        leftIcon={
                                            <svg className={styles.sparkleIcon} viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M9 21.5L6.6 14.9L0 12.5L6.6 10.1L9 3.5L11.4 10.1L18 12.5L11.4 14.9L9 21.5ZM19 10.5L17.8 7.2L14.5 6L17.8 4.8L19 1.5L20.2 4.8L23.5 6L20.2 7.2L19 10.5Z" />
                                            </svg>
                                        }
                                        className={isAiAnalyzing ? styles.aiBtnAnalyzing : ''}
                                        onClick={handleAiAnalyze}
                                        disabled={isAiAnalyzing || step !== 'COMPLETED'}
                                    >
                                        {isAiAnalyzing ? 'AI 분석 중...' : 'AI 분석'}
                                    </Button>
                                </div>
                                <Textarea 
                                    color="indigo"
                                    value={finding} 
                                    onChange={(e) => setFinding(e.target.value)}
                                    placeholder="여기에 판독 소견을 입력하거나, AI 분석 버튼을 클릭하여 모의 분석 소견 초안을 생성하세요."
                                    disabled={isAiAnalyzing}
                                    style={{ height: '200px' }}
                                />
                            </div>
                        </FormRow>

                    </div>
                </FormGroup>
            </section>
        </div>
    );
};
