import { useState, useRef, useEffect } from 'react';
import { useLocation, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import styles from './DoctorLayout.module.css';
import { DoctorSidebar } from './DoctorSidebar';
import { DOCTOR_MENU_ITEMS, INITIAL_WAITING_PATIENTS, INITIAL_EPISODES } from '../doctor.schema';
import type { WaitingPatient, ClinicalEpisode } from '../doctor.schema';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';

export const DoctorLayout = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // 환자 선택 상태
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

    // 호출 모달 상태
    const [showCallModal, setShowCallModal] = useState(false);
    const [callingPatient, setCallingPatient] = useState<WaitingPatient | null>(null);

    // 전역 상태 (localStorage 대체)
    const [waitingPatients, setWaitingPatients] = useState<WaitingPatient[]>(INITIAL_WAITING_PATIENTS);
    const [allEpisodes, setAllEpisodes] = useState<ClinicalEpisode[]>(INITIAL_EPISODES);
    const [surgeryOrders, setSurgeryOrders] = useState<any[]>([]);
    const [dispensingOrders, setDispensingOrders] = useState<any[]>([]);

    // 진료완료 함수 바인딩용 Ref
    const onSaveDiagnosisRef = useRef<(() => void) | null>(null);

    const patientId = searchParams.get('patientId') || selectedPatientId;

    // 현재 진료 환자 정보 조회
    const [patientInfo, setPatientInfo] = useState<{ id: string; name: string; age: number; gender: string; state: string } | null>(null);

    useEffect(() => {
        if (patientId) {
            const found = waitingPatients.find((p) => p.id === patientId);
            if (found) {
                setPatientInfo({
                    id: found.id,
                    name: found.name,
                    age: found.age,
                    gender: found.gender,
                    state: found.state,
                });
            } else {
                setPatientInfo(null);
            }
        } else {
            setPatientInfo(null);
        }
    }, [patientId, pathname, searchParams, waitingPatients]);

    // Active menu detection
    const lastPath = pathname.split('/').pop();
    const isDiagnose = lastPath === 'diagnose';
    const activeMenu = lastPath === 'diagnose'
        ? 'diagnose'
        : (lastPath && DOCTOR_MENU_ITEMS.some((item) => item.id === lastPath))
            ? lastPath
            : 'history';

    const currentMenu = DOCTOR_MENU_ITEMS.find((item) => item.id === activeMenu) || DOCTOR_MENU_ITEMS[0];

    // 에피소드가 없으면 첫 번째 에피소드로 리다이렉트
    useEffect(() => {
        if (isDiagnose && patientId) {
            const patientEps = allEpisodes.filter((e: any) => e.patientId === patientId);
            
            const activeEpisodeId = searchParams.get('episodeId');
            if (!activeEpisodeId && patientEps.length > 0) {
                navigate(`/doctor/diagnose?patientId=${patientId}&episodeId=${patientEps[0].id}`, { replace: true });
            }
        }
    }, [isDiagnose, patientId, searchParams, navigate, allEpisodes]);

    // 진료실 진입 시 환자 파라미터가 없으면 대기/진료중 환자 중 첫 번째 환자로 자동 리다이렉트
    useEffect(() => {
        if (isDiagnose && !patientId) {
            let list: WaitingPatient[] = waitingPatients;
            let activePatient = list.find((p: any) => p.state !== '완료');
            if (!activePatient && list.length > 0) {
                const updated = list.map((p, idx) => idx === 0 ? { ...p, state: '대기중' as const } : p);
                setWaitingPatients(updated);
                activePatient = updated[0];
            }
            if (activePatient) {
                setSelectedPatientId(activePatient.id);
                navigate(`/doctor/diagnose?patientId=${activePatient.id}`, { replace: true });
            }
        }
    }, [isDiagnose, patientId, navigate, waitingPatients]);

    const handleDiagnose = () => {
        let list = waitingPatients;
        let activePatient: WaitingPatient | null = null;

        // 1. 선택된 환자가 있고 대기/진료중이면 최우선 사용
        if (selectedPatientId) {
            const found = list.find((p: any) => p.id === selectedPatientId);
            if (found && found.state !== '완료') {
                activePatient = found;
            }
        }

        // 2. 선택된 환자가 없거나 이미 완료 상태라면 대기중/진료중인 환자를 탐색
        if (!activePatient) {
            activePatient = list.find((p: any) => p.state !== '완료') || null;
        }

        // 3. 만약 대기중인 환자가 전혀 없다면(모두 완료), 첫 번째 환자를 대기중으로 리셋하여 강제 입장
        if (!activePatient && list.length > 0) {
            const updated = list.map((p, idx) => idx === 0 ? { ...p, state: '대기중' as const } : p);
            setWaitingPatients(updated);
            activePatient = updated[0];
        }

        if (activePatient) {
            setCallingPatient(activePatient);
            setShowCallModal(true);
        }
    };

    const confirmDiagnose = () => {
        if (callingPatient) {
            setSelectedPatientId(callingPatient.id);
            setShowCallModal(false);
            navigate(`/doctor/diagnose?patientId=${callingPatient.id}`);
        }
    };

    return (
        <div className={styles.dashboardContainer}>
            {/* Doctor Sidebar */}
            <DoctorSidebar activeMenu={activeMenu} />

            {/* Main Content Area */}
            <div className={styles.mainWrapper}>
                <header className={styles.mainHeader}>
                    <div className={styles.headerLeft}>
                        {isDiagnose ? (
                            patientInfo ? (
                                <h1 className={styles.mainTitle}>
                                    <strong style={{ fontWeight: 700 }}>{patientInfo.name}</strong>
                                    <span className={styles.patientSubDetail}>
                                        (만 {patientInfo.age}세/{patientInfo.gender})
                                    </span>
                                </h1>
                            ) : (
                                <h1 className={styles.mainTitle}>진료실</h1>
                            )
                        ) : (
                            <h1 className={styles.mainTitle}>{currentMenu.label}</h1>
                        )}
                    </div>

                    <div className={styles.headerRight}>
                        {isDiagnose ? (
                            <button
                                className={styles.completeBtn}
                                onClick={() => onSaveDiagnosisRef.current?.()}
                            >
                                진료완료
                            </button>
                        ) : (activeMenu === 'history' || activeMenu === 'emr') ? (
                            <button
                                className={styles.diagnoseBtn}
                                onClick={handleDiagnose}
                            >
                                진료하기
                            </button>
                        ) : null}
                    </div>
                </header>

                <div className={`${styles.contentViewport} ${isDiagnose ? styles.emrViewport : ''}`}>
                    <Outlet context={{ 
                        selectedPatientId, 
                        setSelectedPatientId, 
                        onSaveDiagnosisRef,
                        waitingPatients,
                        setWaitingPatients,
                        allEpisodes,
                        setAllEpisodes,
                        surgeryOrders,
                        setSurgeryOrders,
                        dispensingOrders,
                        setDispensingOrders
                    }} />
                </div>
            </div>

            {showCallModal && callingPatient && (
                <Modal width="400px">
                    <Modal.Header>
                        <Modal.Title>진료 호출</Modal.Title>
                    </Modal.Header>
                    <Modal.Content>
                        <div className={styles.callModalBody}>
                            <div className={styles.spinnerContainer} style={{ marginBottom: '20px' }}>
                                <div className={styles.spinner}></div>
                            </div>
                            <div className={styles.callingMessage} style={{ marginBottom: '24px' }}>
                                <strong>{callingPatient.name}</strong> 환자 호출 중...
                            </div>
                            <div className={styles.callModalFooter}>
                                <Button 
                                    color="teal" 
                                    size="md" 
                                    onClick={confirmDiagnose}
                                    fullWidth
                                >
                                    호출 완료
                                </Button>
                            </div>
                        </div>
                    </Modal.Content>
                </Modal>
            )}
        </div>
    );
};
