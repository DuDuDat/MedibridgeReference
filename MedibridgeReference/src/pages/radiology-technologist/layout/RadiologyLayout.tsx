import { useState } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import styles from './RadiologyLayout.module.css';
import { RadiologySidebar } from './RadiologySidebar';
import { RADIOLOGY_MENU_ITEMS } from '../radiology-technologist.schema';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';

interface ModalPatient {
    patientId: string;
    name: string;
    age: number;
    gender: '남' | '여';
    type: 'X-ray' | 'CT' | 'MRI' | 'US';
    orderName: string;
    birthDate: string;
}

const MODALITY_PRESETS: Record<string, ModalPatient> = {
    'X-ray': { patientId: 'P2001', name: '김일반', age: 45, gender: '남', type: 'X-ray', orderName: 'Chest PA (흉부 X-ray)', birthDate: '811015' },
    'CT': { patientId: 'P2002', name: '이단층', age: 32, gender: '여', type: 'CT', orderName: 'Brain CT (뇌 CT)', birthDate: '940312' },
    'MRI': { patientId: 'P2003', name: '박공명', age: 60, gender: '남', type: 'MRI', orderName: 'Spine MRI (척추 MRI)', birthDate: '660520' },
    'US': { patientId: 'P2004', name: '최초음', age: 28, gender: '남', type: 'US', orderName: 'Abdomen US (복부 초음파)', birthDate: '980724' }
};

export const RadiologyLayout = () => {
    const location = useLocation();
    const { pathname } = location;
    const navigate = useNavigate();

    const [isScanModalOpen, setIsScanModalOpen] = useState(false);

    // 호출 모달 상태
    const [showCallModal, setShowCallModal] = useState(false);
    const [callingPatient, setCallingPatient] = useState<ModalPatient | null>(null);
    const [targetModalityPath, setTargetModalityPath] = useState<string>('');

    // Active menu detection
    const isScanPage = pathname.includes('/scan/');
    const lastPath = pathname.split('/').pop();
    const activeMenu = (lastPath && RADIOLOGY_MENU_ITEMS.some((item) => item.id === lastPath))
        ? lastPath
        : (isScanPage ? '' : 'scan-order');

    const currentMenu = RADIOLOGY_MENU_ITEMS.find((item) => item.id === activeMenu) || RADIOLOGY_MENU_ITEMS[0];

    // Determine dynamic title for /scan/:modality path
    let headerTitle = currentMenu.label;
    if (isScanPage && location.state?.patient) {
        const type = location.state.patient.type;
        const displayType = type === 'US' ? '초음파' : type;
        headerTitle = `${displayType} 촬영`;
    } else if (isScanPage) {
        // fallback in case of direct URL access
        const modalityParam = pathname.split('/').pop()?.toUpperCase();
        const displayType = modalityParam === 'US' ? '초음파' : (modalityParam === 'X-RAY' ? 'X-ray' : modalityParam);
        headerTitle = displayType ? `${displayType} 촬영` : '촬영';
    }

    const handleScanClick = () => {
        setIsScanModalOpen(true);
    };

    const handleSelectModality = (key: string) => {
        const patient = MODALITY_PRESETS[key];
        setIsScanModalOpen(false);
        const modalityPath = key.toLowerCase();
        
        setCallingPatient(patient);
        setTargetModalityPath(`/radiology-technologist/scan/${modalityPath}`);
        setShowCallModal(true);
    };

    const confirmScan = () => {
        if (callingPatient && targetModalityPath) {
            setShowCallModal(false);
            navigate(targetModalityPath, { state: { patient: callingPatient } });
        }
    };

    return (
        <div className={styles.dashboardContainer}>
            {/* Radiology Sidebar */}
            <RadiologySidebar activeMenu={activeMenu} />

            {/* Main Content Area */}
            <div className={styles.mainWrapper}>
                <header className={styles.mainHeader}>
                    <div className={styles.headerLeft}>
                        <h1 className={styles.mainTitle}>
                            {headerTitle}
                        </h1>
                    </div>

                    <div className={styles.headerRight}>
                        {isScanPage ? (
                            <button className={styles.scanBtn} onClick={() => navigate('/radiology-technologist/scan-history')}>
                                촬영완료
                            </button>
                        ) : (
                            <button className={styles.scanBtn} onClick={handleScanClick}>
                                촬영하기
                            </button>
                        )}
                    </div>
                </header>

                <div className={styles.contentViewport}>
                    <Outlet key={location.key} />
                </div>
            </div>

            {/* Modality Selection Modal */}
            {isScanModalOpen && (
                <Modal width="430px" height="auto" onClick={() => setIsScanModalOpen(false)}>
                    <Modal.Header>
                        <h3 className={styles.modalTitle}>촬영 장비 선택</h3>
                        <Modal.CloseBtn onClick={() => setIsScanModalOpen(false)} />
                    </Modal.Header>
                    <Modal.Content>
                        <div className={styles.modalityGrid}>
                            <div 
                                className={styles.modalityCard} 
                                onClick={() => handleSelectModality('X-ray')}
                            >
                                <svg className={styles.modalityIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <path d="M12 8v8M8 12h8" />
                                </svg>
                                <div className={styles.modalityName}>X-ray</div>
                            </div>

                            <div 
                                className={styles.modalityCard} 
                                onClick={() => handleSelectModality('CT')}
                            >
                                <svg className={styles.modalityIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <circle cx="12" cy="12" r="4" />
                                </svg>
                                <div className={styles.modalityName}>CT</div>
                            </div>

                            <div 
                                className={styles.modalityCard} 
                                onClick={() => handleSelectModality('MRI')}
                            >
                                <svg className={styles.modalityIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                </svg>
                                <div className={styles.modalityName}>MRI</div>
                            </div>

                            <div 
                                className={styles.modalityCard} 
                                onClick={() => handleSelectModality('US')}
                            >
                                <svg className={styles.modalityIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z" />
                                    <path d="M12 6a6 6 0 0 1 6 6M12 10a2 2 0 0 1 2 2" />
                                </svg>
                                <div className={styles.modalityName}>초음파</div>
                            </div>
                        </div>
                    </Modal.Content>
                </Modal>
            )}

            {showCallModal && callingPatient && (
                <Modal width="400px">
                    <Modal.Header>
                        <Modal.Title>촬영 호출</Modal.Title>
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
                                    color="indigo" 
                                    size="md" 
                                    onClick={confirmScan}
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
