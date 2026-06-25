import type { Patient } from '../receptionist.schema';
import styles from '../Counter.module.css';
import { Button } from '../../../../components/Button';
import { InfoField } from '../../../../components/InfoField';
import { FormGroup } from '../../../../components/FormGroup';
import { FormRow } from '../../../../components/FormRow';


interface PatientDetailCardProps {
    selectedPatient: Patient;
    onClose: () => void;
    onPayment: (id: string) => void;
    onDocumentIssue: (name: string) => void;
    onCancelReception: (id: string) => void;
    onStartTreatment?: (id: string) => void;
    onCompleteTreatment?: (id: string) => void;
}

export const PatientDetailCard = ({
    selectedPatient,
    onClose,
    onPayment,
    onDocumentIssue,
    onCancelReception,
    onStartTreatment,
    onCompleteTreatment
}: PatientDetailCardProps) => {
    const totalFee = 
        selectedPatient.billingDetails.treatmentFee +
        selectedPatient.billingDetails.radiologyFee +
        selectedPatient.billingDetails.labFee +
        selectedPatient.billingDetails.prescriptionFee +
        selectedPatient.billingDetails.therapyFee;

    return (
        <div className={styles.detailCard}>
            <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>환자 상세 정보</h3>
                <Button color="gray" size="sm" onClick={onClose}>
                    닫기
                </Button>
            </div>

            <FormGroup size="md">
                <FormRow columns={2}>
                    <InfoField 
                        label="환자명" 
                        value={selectedPatient.name} 
                        style={{ fontWeight: 600, color: '#1e293b' }} 
                    />
                    <InfoField 
                        label="접수 상태" 
                        value={
                            selectedPatient.status === '진료대기' ? '접수 완료' : 
                            selectedPatient.status === '진료중' ? '진료중' : 
                            selectedPatient.status
                        } 
                        style={{ 
                            fontWeight: 600,
                            color: selectedPatient.status === '수납완료' 
                                ? '#059669' 
                                : selectedPatient.status === '수납대기'
                                    ? '#d97706'
                                    : selectedPatient.status === '진료중'
                                        ? '#0891b2'
                                        : '#2563eb'
                        }} 
                    />
                </FormRow>
                <FormRow columns={2}>
                    <InfoField label="주민등록번호" value={selectedPatient.personalNumber} />
                    <InfoField label="연락처" value={selectedPatient.phone} />
                </FormRow>
                <FormRow columns={2}>
                    <InfoField label="접수과" value={selectedPatient.department} />
                    <InfoField label="담당의" value={selectedPatient.doctor} />
                </FormRow>

                {selectedPatient.address && (
                    <FormRow columns={1}>
                        <InfoField 
                            label="주소" 
                            value={`[${selectedPatient.postcode}] ${selectedPatient.address}`} 
                            style={{ fontWeight: 500, fontSize: '13.5px' }} 
                        />
                    </FormRow>
                )}

                {(selectedPatient.guardianName || selectedPatient.emergencyPhone) && (
                    <FormRow columns={2}>
                        {selectedPatient.guardianName ? (
                            <InfoField label="보호자명" value={selectedPatient.guardianName} />
                        ) : <div />}
                        {selectedPatient.emergencyPhone ? (
                            <InfoField label="비상연락처" value={selectedPatient.emergencyPhone} />
                        ) : <div />}
                    </FormRow>
                )}
            </FormGroup>


            {selectedPatient.status !== '진료대기' && selectedPatient.status !== '진료중' && (
                <>
                    <hr className={styles.divider} />
                    <div className={styles.billingBlock}>
                        <h4 className={styles.billingTitle}>진료비 청구 정보</h4>
                        <div className={styles.billRow}>
                            <span>기본 진료비</span>
                            <span>{selectedPatient.billingDetails.treatmentFee.toLocaleString()} 원</span>
                        </div>
                        <div className={styles.billRow}>
                            <span>영상 검사비</span>
                            <span>{selectedPatient.billingDetails.radiologyFee.toLocaleString()} 원</span>
                        </div>
                        <div className={styles.billRow}>
                            <span>검체 검사비</span>
                            <span>{selectedPatient.billingDetails.labFee.toLocaleString()} 원</span>
                        </div>
                        <div className={styles.billRow}>
                            <span>물리치료비</span>
                            <span>{selectedPatient.billingDetails.therapyFee.toLocaleString()} 원</span>
                        </div>
                        <div className={styles.billRow}>
                            <span>원내 처방비</span>
                            <span>{selectedPatient.billingDetails.prescriptionFee.toLocaleString()} 원</span>
                        </div>
                        <hr className={styles.billDivider} />
                        <div className={styles.billTotalRow}>
                            <span>총 청구 금액</span>
                            <span className={styles.totalAmount}>
                                {totalFee.toLocaleString()} 원
                            </span>
                        </div>
                    </div>
                </>
            )}

            <div className={styles.actionBlock}>
                {selectedPatient.status === '수납대기' ? (
                    <Button
                        onClick={() => onPayment(selectedPatient.id)}
                        color="green"
                        size="lg"
                        fullWidth
                    >
                        수납하기
                    </Button>
                ) : selectedPatient.status === '진료대기' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                        {onStartTreatment && (
                            <Button
                                onClick={() => onStartTreatment(selectedPatient.id)}
                                color="teal"
                                size="lg"
                                fullWidth
                            >
                                진료 시작
                            </Button>
                        )}
                        <Button 
                            onClick={() => onCancelReception(selectedPatient.id)}
                            color="slate"
                            size="lg"
                            fullWidth
                        >
                            접수 취소
                        </Button>
                    </div>
                ) : selectedPatient.status === '진료중' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                        {onCompleteTreatment && (
                            <Button
                                onClick={() => onCompleteTreatment(selectedPatient.id)}
                                color="green"
                                size="lg"
                                fullWidth
                            >
                                진료 완료
                            </Button>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                        <Button
                            onClick={() => onDocumentIssue(selectedPatient.name)}
                            color="gray"
                            size="lg"
                            fullWidth
                        >
                            서류 발급
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};
