import { useState, useEffect } from 'react';
import type { ActiveReceptionPatient } from '../receptionist.schema';
import { DEPARTMENTS, DOCTORS_BY_DEPT } from '../receptionist.schema';
import styles from '../Counter.module.css';
import { Select } from '../../../../components/Select';
import { Button } from '../../../../components/Button';
import { InfoField } from '../../../../components/InfoField';
import { FormGroup } from '../../../../components/FormGroup';
import { FormRow } from '../../../../components/FormRow';


interface PatientReceptionCardProps {
    activeReceptionPatient: ActiveReceptionPatient;
    onCancel: () => void;
    onRegister: (dept: '정형외과' | '재활의학과', doctor: string) => void;
    getWaitingTimeData: (key: string) => { minutes: number; timeStr: string };
    waitingData: Record<string, { count: number; minutes: number }>;
}

export const PatientReceptionCard = ({
    activeReceptionPatient,
    onCancel,
    onRegister,
    getWaitingTimeData,
    waitingData
}: PatientReceptionCardProps) => {
    const isAppointment = !!activeReceptionPatient.symptom?.includes('(예약)'); // 혹은 activeReceptionPatient에 특정 예약 식별값이 있는지 확인

    const [receptionDept, setReceptionDept] = useState<'정형외과' | '재활의학과'>('정형외과');
    const [receptionDoctor, setReceptionDoctor] = useState('김철수');

    useEffect(() => {
        // 예약 환자일 경우 예약된 진료과/의사로 세팅되게 할 수 있음
        if (activeReceptionPatient.department) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setReceptionDept(activeReceptionPatient.department);
        }
        if (activeReceptionPatient.doctor) {
            setReceptionDoctor(activeReceptionPatient.doctor);
        }
    }, [activeReceptionPatient]);

    const handleRegisterClick = () => {
        onRegister(receptionDept, receptionDoctor);
    };

    return (
        <div className={styles.detailCard}>
            <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>접수 정보 입력</h3>
                <Button color="gray" size="sm" onClick={onCancel}>
                    취소
                </Button>
            </div>

            <div className={styles.patientInfoBlock}>
                <FormGroup size="md">
                    <FormRow columns={2}>
                        <InfoField 
                            label="환자명" 
                            value={activeReceptionPatient.name} 
                            style={{ fontWeight: 600, color: '#1e293b' }} 
                        />
                        <InfoField 
                            label="접수 상태" 
                            value="접수중" 
                            style={{ color: '#059669', fontWeight: 600 }} 
                        />
                    </FormRow>
                    
                    <FormRow columns={2}>
                        <InfoField label="주민등록번호" value={activeReceptionPatient.personalNumber} />
                        <InfoField label="연락처" value={activeReceptionPatient.phone} />
                    </FormRow>

                    {(activeReceptionPatient.guardianName || activeReceptionPatient.emergencyPhone) && (
                        <FormRow columns={2}>
                            {activeReceptionPatient.guardianName ? (
                                <InfoField label="보호자명" value={activeReceptionPatient.guardianName} />
                            ) : <div />}
                            {activeReceptionPatient.emergencyPhone ? (
                                <InfoField label="비상연락처" value={activeReceptionPatient.emergencyPhone} />
                            ) : <div />}
                        </FormRow>
                    )}

                    <FormRow columns={2}>
                        <Select
                            value={receptionDept}
                            onChange={(e) => {
                                const dept = e.target.value as '정형외과' | '재활의학과';
                                setReceptionDept(dept);
                                setReceptionDoctor(DOCTORS_BY_DEPT[dept][0].name);
                            }}
                            label="접수과"
                            required
                            size="md"
                            disabled={isAppointment}
                        >
                            {DEPARTMENTS.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </Select>
                        <Select
                            value={receptionDoctor}
                            onChange={(e) => setReceptionDoctor(e.target.value)}
                            label="담당의"
                            required
                            size="md"
                            disabled={isAppointment}
                        >
                            {DOCTORS_BY_DEPT[receptionDept].map(doc => (
                                <option key={doc.name} value={doc.name}>{doc.name}</option>
                            ))}
                        </Select>
                    </FormRow>

                    <FormRow columns={2}>
                        <InfoField 
                            label="대기인원" 
                            value={
                                <div className={styles.waitingCard}>
                                    {waitingData[receptionDept]?.count || 0}명
                                </div>
                            } 
                        />
                        <InfoField 
                            label="예상시간" 
                            value={
                                <div className={styles.waitingCard}>
                                    {(() => {
                                        const { minutes, timeStr } = getWaitingTimeData(receptionDoctor);
                                        return (
                                            <>
                                                <span className={styles.timeHighlight}>{minutes}분</span>
                                                <span className={styles.timeSub}>{timeStr}</span>
                                            </>
                                        );
                                    })()}
                                </div>
                            } 
                        />
                    </FormRow>
                </FormGroup>
            </div>


            <div className={styles.actionBlock}>
                <Button
                    onClick={handleRegisterClick}
                    color="green"
                    size="lg"
                    fullWidth
                >
                    접수하기
                </Button>
            </div>
        </div>
    );
};
