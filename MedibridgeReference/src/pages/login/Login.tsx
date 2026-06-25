import { Link } from 'react-router-dom';
import styles from './Login.module.css';
import type { StaffRole, DemoStaff } from './login.schema';
import { Button } from '../../components/Button';



// 3. Icon component strictly typed with StaffRole
const ActorIcon = ({ type }: { type: StaffRole }) => {
    switch (type) {
        case 'receptionist': // 원무 행정
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 18a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2H2v-2Z" />
                    <path d="M20 16a8 8 0 1 0-16 0" />
                    <path d="M12 4v4" />
                    <path d="M10 4h4" />
                </svg>
            );
        case 'outpatient-nurse': // 외래 간호사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
            );
        case 'doctor': // 의사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
                    <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
                    <circle cx="20" cy="10" r="2" />
                </svg>
            );
        case 'radiology-technologist': // 방사선사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
                    <circle cx="12" cy="13" r="3" />
                </svg>
            );
        case 'clinical-pathologist': // 임상병리사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 3h6M10 3v6l-5.6 11.2C3.8 21.4 4.8 22 6 22h12c1.2 0 2.2-.6 1.6-1.8L14 9V3" />
                </svg>
            );
        case 'surgery-admin': // 수술 행정
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
            );
        case 'inpatient-nurse': // 병동 간호사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 4v16M2 11h20M22 8v12M2 8h20M7 11v9M17 11v9" />
                </svg>
            );
        case 'physical-therapist': // 물리치료사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="5" r="1" />
                    <path d="m9 20 3-6 3 6M6 8h12M12 8v6" />
                </svg>
            );
        case 'pharmacist': // 약사
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                    <path d="m8.5 8.5 7 7" />
                </svg>
            );
        case 'admin': // 관리자
            return (
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
            );
        default:
            return null;
    }
};

// 4. Constants data mapping for demo staff list, strictly typed with DemoStaff[]
const DEMO_ACTORS: DemoStaff[] = [
    { role: '원무 행정', type: 'receptionist', chipStyle: styles.chipReceptionist, targetUrl: '/receptionist/counter' },
    { role: '외래 간호사', type: 'outpatient-nurse', chipStyle: styles.chipOutpatientNurse, targetUrl: '/outpatient-nurse/queue' },
    { role: '의사', type: 'doctor', chipStyle: styles.chipDoctor, targetUrl: '/doctor/history' },
    { role: '방사선사', type: 'radiology-technologist', chipStyle: styles.chipRadiologyTechnologist, targetUrl: '/radiology-technologist/scan-order' },
    { role: '임상병리사', type: 'clinical-pathologist', chipStyle: styles.chipClinicalPathologist, targetUrl: '/clinical-pathologist/specimen-order' },
    { role: '수술 행정', type: 'surgery-admin', chipStyle: styles.chipSurgeryAdmin, targetUrl: '/surgery/surgery-order' },
    { role: '병동 간호사', type: 'inpatient-nurse', chipStyle: styles.chipInpatientNurse, targetUrl: '/inpatient/dashboard' },
    { role: '물리치료사', type: 'physical-therapist', chipStyle: styles.chipPhysicalTherapist, targetUrl: '/physical-therapist/therapy-queue' },
    { role: '약사', type: 'pharmacist', chipStyle: styles.chipPharmacist, targetUrl: '/pharmacist/dispensing-order' },
    { role: '관리자', type: 'admin', chipStyle: styles.chipAdmin, targetUrl: '/admin/patients' }
];

export const Login = () => {
    return (
        <div className={styles.loginContainer}>
            <div className={styles.loginCard}>
                {/* Left Column: Login Form */}
                <div className={styles.loginFormColumn}>
                    <div className={styles.logoSection}>
                        <div className={styles.logoHeader}>
                            <h1 className={styles.logoTitle}>Medi<span>Bridge</span> HIS</h1>
                        </div>
                    </div>
                    
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>사번 (Staff ID)</label>
                            <div className={styles.inputWrapper}>
                                <input 
                                    type="text" 
                                    className={styles.formInput} 
                                    placeholder="사번 입력" 
                                />
                            </div>
                        </div>
                        
                        <div className={`${styles.formGroup} ${styles.lastFormGroup}`}>
                            <label className={styles.formLabel}>비밀번호 (Password)</label>
                            <div className={styles.inputWrapper}>
                                <input 
                                    type="password" 
                                    className={styles.formInput} 
                                    placeholder="비밀번호 입력"
                                />
                            </div>
                        </div>
                        
                        <Button type="submit" color="teal" size="lg" fullWidth>
                            로그인
                        </Button>
                    </form>



                    <div className={styles.footerText}>
                        © 2026 MediBridge Inc. All rights reserved.
                    </div>
                </div>
                
                {/* Right Column: Demo Staff Link Anchors */}
                <div className={styles.loginDemoColumn}>
                    <div className={styles.demoGrid}>
                        {DEMO_ACTORS.map((actor) => (
                            <Link 
                                key={actor.type} 
                                to={actor.targetUrl} 
                                className={styles.demoBtn}
                                style={{ textDecoration: 'none' }}
                            >
                                <div className={`${styles.demoIconChip} ${actor.chipStyle}`}>
                                    <ActorIcon type={actor.type} />
                                </div>
                                {actor.role}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};