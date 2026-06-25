import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent, KeyboardEvent, RefObject } from 'react';
import styles from './PatientList.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { FormControl } from '../../../components/FormControl';
import { SegmentedInputGroup } from '../../../components/SegmentedInputGroup';
import { MOCK_EXISTING_PATIENTS } from '../../receptionist/counter/receptionist.mock';

interface PatientData {
    name: string;
    phone: string;
    personalNumber: string;
    postcode: string;
    address: string;
    guardianName: string;
    emergencyPhone: string;
}

const loadDaumPostcodeScript = (): Promise<void> => {
    return new Promise((resolve) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((window as any).daum && (window as any).daum.Postcode) {
            resolve();
            return;
        }

        const scriptId = 'daum-postcode-script';
        const existingScript = document.getElementById(scriptId);
        if (existingScript) {
            existingScript.addEventListener('load', () => resolve(), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
        script.onload = () => resolve();
        document.body.appendChild(script);
    });
};

export const PatientList = () => {
    const [patients, setPatients] = useState<PatientData[]>(
        MOCK_EXISTING_PATIENTS.map(p => ({
            name: p.name,
            phone: p.phone,
            personalNumber: p.personalNumber,
            postcode: '35232',
            address: '대전광역시 서구 둔산로 100',
            guardianName: '',
            emergencyPhone: ''
        }))
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);

    // 상세 정보 수정용 폼 필드 상태
    const [editName, setEditName] = useState('');
    
    // 주민등록번호 (앞 6, 뒤 7)
    const [editPersonalNumFront, setEditPersonalNumFront] = useState('');
    const [editPersonalNumBack, setEditPersonalNumBack] = useState('');

    // 연락처 (3부분)
    const [editPhone1, setEditPhone1] = useState('010');
    const [editPhone2, setEditPhone2] = useState('');
    const [editPhone3, setEditPhone3] = useState('');

    // 보호자명
    const [editGuardianName, setEditGuardianName] = useState('');

    // 비상연락처 (3부분)
    const [editEmergencyPhone1, setEditEmergencyPhone1] = useState('010');
    const [editEmergencyPhone2, setEditEmergencyPhone2] = useState('');
    const [editEmergencyPhone3, setEditEmergencyPhone3] = useState('');

    const [editPostcode, setEditPostcode] = useState('');
    const [editAddress, setEditAddress] = useState('');
    const [showAdvanced, setShowAdvanced] = useState(false);

    // 포커스 제어를 위한 Refs
    const personalNumFrontRef = useRef<HTMLInputElement>(null);
    const personalNumBackRef = useRef<HTMLInputElement>(null);
    const phone1Ref = useRef<HTMLInputElement>(null);
    const phone2Ref = useRef<HTMLInputElement>(null);
    const phone3Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone1Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone2Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone3Ref = useRef<HTMLInputElement>(null);

    // 세그먼트 입력 제어 헬퍼
    const handleSegmentChange = (
        event: ChangeEvent<HTMLInputElement>,
        setter: (value: string) => void,
        nextRef?: RefObject<HTMLInputElement | null>,
        nextAtLength?: number,
    ) => {
        const value = event.target.value.replace(/[^0-9]/g, '');
        setter(value);
        if (nextRef && nextAtLength && value.length === nextAtLength) {
            nextRef.current?.focus();
        }
    };

    const handleBackspaceToPrevious = (
        event: KeyboardEvent<HTMLInputElement>,
        currentValue: string,
        previousRef: RefObject<HTMLInputElement | null>,
    ) => {
        if (event.key === 'Backspace' && currentValue === '') {
            previousRef.current?.focus();
        }
    };

    // 환자가 선택되었을 때 상세 필드 동기화 및 파싱
    useEffect(() => {
        if (selectedPatient) {
            setEditName(selectedPatient.name);
            
            // 주민등록번호 분할
            const [pFront, pBack] = selectedPatient.personalNumber.split('-');
            setEditPersonalNumFront(pFront || '');
            setEditPersonalNumBack(pBack || '');

            // 연락처 분할
            const phoneParts = selectedPatient.phone.split('-');
            setEditPhone1(phoneParts[0] || '010');
            setEditPhone2(phoneParts[1] || '');
            setEditPhone3(phoneParts[2] || '');

            // 보호자명
            setEditGuardianName(selectedPatient.guardianName || '');

            // 비상연락처 분할
            const emergencyParts = (selectedPatient.emergencyPhone || '').split('-');
            setEditEmergencyPhone1(emergencyParts[0] || '010');
            setEditEmergencyPhone2(emergencyParts[1] || '');
            setEditEmergencyPhone3(emergencyParts[2] || '');

            setEditPostcode(selectedPatient.postcode);
            setEditAddress(selectedPatient.address);
            setShowAdvanced(false); // 다른 환자 선택 시 고급 설정 상태 초기화
        }
    }, [selectedPatient]);

    // 수정 처리
    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        
        const cleanName = editName.trim();
        const cleanPFront = editPersonalNumFront.trim();
        const cleanPBack = editPersonalNumBack.trim();
        const cleanPhone1 = editPhone1.trim();
        const cleanPhone2 = editPhone2.trim();
        const cleanPhone3 = editPhone3.trim();
        const cleanPostcode = editPostcode.trim();
        const cleanAddress = editAddress.trim();

        if (!cleanName || !cleanPFront || !cleanPBack || !cleanPhone1 || !cleanPhone2 || !cleanPhone3 || !cleanPostcode || !cleanAddress) {
            alert('필수 입력 정보를 모두 입력해 주십시오.');
            return;
        }
        if (cleanPFront.length !== 6 || cleanPBack.length !== 7) {
            alert('올바른 주민등록번호를 입력해 주세요. (앞 6자리, 뒤 7자리)');
            return;
        }

        if (!selectedPatient) return;

        const fullPersonalNumber = `${cleanPFront}-${cleanPBack}`;
        const fullPhone = `${cleanPhone1}-${cleanPhone2}-${cleanPhone3}`;
        const fullEmergencyPhone = editEmergencyPhone2.trim() && editEmergencyPhone3.trim()
            ? `${editEmergencyPhone1.trim()}-${editEmergencyPhone2.trim()}-${editEmergencyPhone3.trim()}`
            : '';

        const updatedPatient: PatientData = {
            name: cleanName,
            personalNumber: fullPersonalNumber,
            phone: fullPhone,
            postcode: cleanPostcode,
            address: cleanAddress,
            guardianName: editGuardianName.trim(),
            emergencyPhone: fullEmergencyPhone
        };

        setPatients(prev => prev.map(p => 
            (p.name === selectedPatient.name && p.personalNumber === selectedPatient.personalNumber) ? updatedPatient : p
        ));
        setSelectedPatient(updatedPatient);
        alert('환자 정보가 정상적으로 수정되었습니다.');
    };

    // 삭제 처리
    const handleDeletePatient = () => {
        if (!selectedPatient) return;
        if (window.confirm('정말 이 환자 정보를 삭제하시겠습니까?')) {
            setPatients(prev => prev.filter(p => 
                !(p.name === selectedPatient.name && p.personalNumber === selectedPatient.personalNumber)
            ));
            setSelectedPatient(null);
            alert('환자 정보가 삭제되었습니다.');
        }
    };

    // 우편번호 검색 팝업 열기
    const handleOpenPostcode = () => {
        loadDaumPostcodeScript().then(() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const daum = (window as any).daum;
            if (daum && daum.Postcode) {
                new daum.Postcode({
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    oncomplete: (data: any) => {
                        setEditPostcode(data.zonecode);
                        setEditAddress(data.address);
                    },
                }).open();
            }
        });
    };

    // 필터링 및 검색
    const filteredPatients = patients.filter(patient => {
        const query = searchQuery.trim().toLowerCase();
        if (query === '') return true;
        
        return (
            patient.name.toLowerCase().includes(query) ||
            patient.phone.includes(query) ||
            patient.personalNumber.includes(query) ||
            patient.postcode.includes(query) ||
            patient.address.toLowerCase().includes(query) ||
            patient.guardianName.toLowerCase().includes(query) ||
            patient.emergencyPhone.includes(query)
        );
    });

    const columns = [
        {
            header: '번호',
            key: 'index',
            width: '6%',
            align: 'left' as const,
            render: (_row: PatientData, idx: number) => <span>{idx + 1}</span>
        },
        {
            header: '환자명',
            key: 'name',
            width: '12%',
            render: (row: PatientData) => <span className={styles.patientName}>{row.name}</span>
        },
        {
            header: '주민등록번호',
            key: 'personalNumber',
            width: '18%',
            align: 'center' as const,
            render: (row: PatientData) => <span>{row.personalNumber}</span>
        },
        {
            header: '연락처',
            key: 'phone',
            width: '18%',
            align: 'center' as const,
            render: (row: PatientData) => <span>{row.phone}</span>
        },
        {
            header: '주소',
            key: 'address',
            width: '46%',
            render: (row: PatientData) => <span>({row.postcode}) {row.address}</span>
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 패널: 환자 목록 및 검색 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        {/* 상단 검색 컨트롤 */}
                        <div className={styles.filterSection}>
                            <div className={styles.filterRow}>
                                <div className={styles.inputWrapper}>
                                    <Input
                                        type="text"
                                        size="sm"
                                        placeholder="환자명, 주민등록번호, 연락처, 보호자명, 주소 검색..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        leftIcon={
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                                <circle cx="11" cy="11" r="8"/>
                                                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                            </svg>
                                        }
                                        color="blue"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 환자 목록 테이블 */}
                        <div className={styles.tableSection}>
                            <Table
                                columns={columns}
                                data={filteredPatients}
                                size="md"
                                color="blue"
                                onRowClick={(row) => setSelectedPatient(row)}
                                rowClassName={(row) => (selectedPatient && selectedPatient.name === row.name && selectedPatient.personalNumber === row.personalNumber) ? styles.activeRow : ''}
                                emptyMessage="등록된 환자가 없습니다."
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 패널: 환자 상세 정보 (수정/삭제) */}
                <div className={styles.rightPanel}>
                    {selectedPatient ? (
                        <div className={styles.detailCard}>
                            <div className={styles.cardHeader}>
                                <h3 className={styles.cardTitle}>환자 상세 정보</h3>
                            </div>
                            <form onSubmit={handleUpdate} className={styles.formContainer}>
                                <FormGroup size="md">
                                    {/* 행 1: 환자명 & 연락처 */}
                                    <FormRow columns={2}>
                                        <FormControl label="환자명" required>
                                            <Input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                required
                                                size="sm"
                                                color="blue"
                                                placeholder="이름 입력"
                                            />
                                        </FormControl>
                                        <FormControl label="연락처" required>
                                            <SegmentedInputGroup>
                                                <Input
                                                    type="text"
                                                    ref={phone1Ref}
                                                    maxLength={3}
                                                    required
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="010"
                                                    value={editPhone1}
                                                    onChange={(e) => handleSegmentChange(e, setEditPhone1, phone2Ref, 3)}
                                                />
                                                <Input
                                                    type="text"
                                                    ref={phone2Ref}
                                                    maxLength={4}
                                                    required
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="0000"
                                                    value={editPhone2}
                                                    onChange={(e) => handleSegmentChange(e, setEditPhone2, phone3Ref, 4)}
                                                    onKeyDown={(e) => handleBackspaceToPrevious(e, editPhone2, phone1Ref)}
                                                />
                                                <Input
                                                    type="text"
                                                    ref={phone3Ref}
                                                    maxLength={4}
                                                    required
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="0000"
                                                    value={editPhone3}
                                                    onChange={(e) => handleSegmentChange(e, setEditPhone3)}
                                                    onKeyDown={(e) => handleBackspaceToPrevious(e, editPhone3, phone2Ref)}
                                                />
                                            </SegmentedInputGroup>
                                        </FormControl>
                                    </FormRow>

                                    {/* 행 3: 주민등록번호 */}
                                    <FormRow columns={1}>
                                        <FormControl label="주민등록번호" required>
                                            <SegmentedInputGroup>
                                                <Input
                                                    type="text"
                                                    ref={personalNumFrontRef}
                                                    maxLength={6}
                                                    required
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="앞 6자리"
                                                    value={editPersonalNumFront}
                                                    onChange={(e) => handleSegmentChange(e, setEditPersonalNumFront, personalNumBackRef, 6)}
                                                />
                                                <Input
                                                    type="text"
                                                    ref={personalNumBackRef}
                                                    maxLength={7}
                                                    required
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="뒤 7자리"
                                                    value={editPersonalNumBack}
                                                    onChange={(e) => handleSegmentChange(e, setEditPersonalNumBack)}
                                                    onKeyDown={(e) => handleBackspaceToPrevious(e, editPersonalNumBack, personalNumFrontRef)}
                                                />
                                            </SegmentedInputGroup>
                                        </FormControl>
                                    </FormRow>

                                    {/* 행 4: 보호자명과 비상연락처 */}
                                    <FormRow columns={2}>
                                        <FormControl label="보호자명">
                                            <Input
                                                type="text"
                                                value={editGuardianName}
                                                onChange={(e) => setEditGuardianName(e.target.value)}
                                                size="sm"
                                                color="blue"
                                                placeholder="보호자 이름 입력"
                                            />
                                        </FormControl>
                                        <FormControl label="비상연락처">
                                            <SegmentedInputGroup>
                                                <Input
                                                    type="text"
                                                    ref={emergencyPhone1Ref}
                                                    maxLength={3}
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="010"
                                                    value={editEmergencyPhone1}
                                                    onChange={(e) => handleSegmentChange(e, setEditEmergencyPhone1, emergencyPhone2Ref, 3)}
                                                />
                                                <Input
                                                    type="text"
                                                    ref={emergencyPhone2Ref}
                                                    maxLength={4}
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="0000"
                                                    value={editEmergencyPhone2}
                                                    onChange={(e) => handleSegmentChange(e, setEditEmergencyPhone2, emergencyPhone3Ref, 4)}
                                                    onKeyDown={(e) => handleBackspaceToPrevious(e, editEmergencyPhone2, emergencyPhone1Ref)}
                                                />
                                                <Input
                                                    type="text"
                                                    ref={emergencyPhone3Ref}
                                                    maxLength={4}
                                                    size="sm"
                                                    color="blue"
                                                    placeholder="0000"
                                                    value={editEmergencyPhone3}
                                                    onChange={(e) => handleSegmentChange(e, setEditEmergencyPhone3)}
                                                    onKeyDown={(e) => handleBackspaceToPrevious(e, editEmergencyPhone3, emergencyPhone2Ref)}
                                                />
                                            </SegmentedInputGroup>
                                        </FormControl>
                                    </FormRow>

                                    {/* 행 5: 우편번호 */}
                                    <FormRow columns={1}>
                                        <FormControl label="우편번호" required>
                                            <div className={styles.postcodeRow}>
                                                <div className={styles.postcodeInputWrapper}>
                                                    <Input
                                                        type="text"
                                                        value={editPostcode}
                                                        readOnly
                                                        required
                                                        size="sm"
                                                        color="blue"
                                                        placeholder="우편번호"
                                                    />
                                                </div>
                                                <Button
                                                    type="button"
                                                    onClick={handleOpenPostcode}
                                                    color="blue"
                                                    size="sm"
                                                >
                                                    우편번호 찾기
                                                </Button>
                                            </div>
                                        </FormControl>
                                    </FormRow>

                                    {/* 행 6: 주소 */}
                                    <FormRow columns={1}>
                                        <FormControl label="주소" required>
                                            <Input
                                                type="text"
                                                value={editAddress}
                                                readOnly
                                                required
                                                size="sm"
                                                color="blue"
                                                placeholder="주소 입력"
                                            />
                                        </FormControl>
                                    </FormRow>
                                </FormGroup>

                                {/* 고급 설정 토글 스위치 */}
                                <div className={styles.toggleRow}>
                                    <span className={styles.toggleLabel}>고급 설정 활성화</span>
                                    <label className={styles.switch}>
                                        <input
                                            type="checkbox"
                                            checked={showAdvanced}
                                            onChange={(e) => setShowAdvanced(e.target.checked)}
                                        />
                                        <span className={`${styles.slider} ${styles.round}`}></span>
                                    </label>
                                </div>

                                <div className={styles.actionButtons}>
                                    <Button
                                        type="submit"
                                        color="blue"
                                        size="md"
                                        fullWidth
                                    >
                                        변경 사항 저장
                                    </Button>
                                    {showAdvanced && (
                                        <Button
                                            type="button"
                                            color="red"
                                            variant="outline"
                                            size="md"
                                            fullWidth
                                            onClick={handleDeletePatient}
                                        >
                                            환자 삭제
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className={styles.emptyDetailCard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={styles.emptyIconDetail}>
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="16" x2="12" y2="12" />
                                <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                            <p className={styles.emptyDetailText}>
                                좌측 목록에서 환자를 선택하시면 상세 정보 확인 및 수정/삭제가 가능합니다.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
