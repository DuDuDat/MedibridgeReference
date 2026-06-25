import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, KeyboardEvent, RefObject } from 'react';
import { Input } from '../../../../components/Input';
import { Button } from '../../../../components/Button';
import { FormControl } from '../../../../components/FormControl';
import { FormGroup } from '../../../../components/FormGroup';
import { FormRow, FormRowItem } from '../../../../components/FormRow';
import { SegmentedInputGroup } from '../../../../components/SegmentedInputGroup';
import type { ActiveReceptionPatient } from '../receptionist.schema';
import styles from '../Counter.module.css';

interface NewPatientRegistrationFormProps {
    onComplete: (patient: ActiveReceptionPatient) => void;
}

const parseBirthDateAndPersonalNumber = (personalNum: string) => {
    const cleanNum = personalNum.replace(/-/g, '').trim();
    if (cleanNum.length >= 7) {
        const yy = cleanNum.slice(0, 2);
        const mm = cleanNum.slice(2, 4);
        const dd = cleanNum.slice(4, 6);
        const genderDigit = cleanNum.charAt(6);

        let century = '19';
        if (genderDigit === '3' || genderDigit === '4' || genderDigit === '7' || genderDigit === '8') {
            century = '20';
        } else if (genderDigit === '0' || genderDigit === '9') {
            century = '18';
        }

        return {
            birthDate: `${century}${yy}-${mm}-${dd}`,
            maskedNum: `${cleanNum.slice(0, 6)}-${genderDigit}******`,
        };
    }

    return { birthDate: '1900-01-01', maskedNum: personalNum };
};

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

export function NewPatientRegistrationForm({ onComplete }: NewPatientRegistrationFormProps) {
    const [patientName, setPatientName] = useState('');
    const [personalNumFront, setPersonalNumFront] = useState('');
    const [personalNumBack, setPersonalNumBack] = useState('');
    const [guardianName, setGuardianName] = useState('');
    const [zipcode, setZipcode] = useState('');
    const [address, setAddress] = useState('');
    const [phone1, setPhone1] = useState('010');
    const [phone2, setPhone2] = useState('');
    const [phone3, setPhone3] = useState('');
    const [emergencyPhone1, setEmergencyPhone1] = useState('010');
    const [emergencyPhone2, setEmergencyPhone2] = useState('');
    const [emergencyPhone3, setEmergencyPhone3] = useState('');

    const personalNumFrontRef = useRef<HTMLInputElement>(null);
    const personalNumBackRef = useRef<HTMLInputElement>(null);
    const phone1Ref = useRef<HTMLInputElement>(null);
    const phone2Ref = useRef<HTMLInputElement>(null);
    const phone3Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone1Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone2Ref = useRef<HTMLInputElement>(null);
    const emergencyPhone3Ref = useRef<HTMLInputElement>(null);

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

    const handleOpenPostcode = () => {
        loadDaumPostcodeScript().then(() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const daum = (window as any).daum;
            if (daum && daum.Postcode) {
                new daum.Postcode({
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    oncomplete: (data: any) => {
                        setZipcode(data.zonecode);
                        setAddress(data.address);
                    },
                }).open();
            }
        });
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        const cleanFront = personalNumFront.trim();
        const cleanBack = personalNumBack.trim();
        const cleanPhone1 = phone1.trim();
        const cleanPhone2 = phone2.trim();
        const cleanPhone3 = phone3.trim();

        if (!patientName || !cleanFront || !cleanBack || !cleanPhone1 || !cleanPhone2 || !cleanPhone3) {
            alert('필수 정보를 입력해 주세요.');
            return;
        }
        if (!zipcode || !address) {
            alert('우편번호 찾기를 통해 주소를 입력해 주세요.');
            return;
        }
        if (cleanFront.length !== 6 || cleanBack.length !== 7) {
            alert('올바른 주민등록번호를 입력해 주세요. (앞 6자리, 뒤 7자리)');
            return;
        }

        const fullPersonalNumber = `${cleanFront}-${cleanBack}`;
        const { birthDate, maskedNum } = parseBirthDateAndPersonalNumber(fullPersonalNumber);
        const fullEmergencyPhone = emergencyPhone2.trim() && emergencyPhone3.trim()
            ? `${emergencyPhone1.trim()}-${emergencyPhone2.trim()}-${emergencyPhone3.trim()}`
            : '';

        onComplete({
            name: patientName,
            birthDate,
            personalNumber: maskedNum,
            phone: `${cleanPhone1}-${cleanPhone2}-${cleanPhone3}`,
            isNew: true,
            postcode: zipcode,
            address,
            guardianName,
            emergencyPhone: fullEmergencyPhone,
        });
    };

    return (
        <form onSubmit={handleSubmit} className={styles.modalRegisterForm}>
            {/* 인적 사항 그룹 */}
            <FormGroup size="md">
                <FormRow columns={2}>
                    <Input
                        label="환자명"
                        required
                        type="text"
                        size="sm"
                        placeholder="이름 입력"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                    />
                    <FormControl label="연락처" required>
                        <SegmentedInputGroup>
                            <Input
                                type="text"
                                ref={phone1Ref}
                                maxLength={3}
                                required
                                size="sm"
                                placeholder="010"
                                value={phone1}
                                onChange={(e) => handleSegmentChange(e, setPhone1, phone2Ref, 3)}
                            />
                            <Input
                                type="text"
                                ref={phone2Ref}
                                maxLength={4}
                                required
                                size="sm"
                                placeholder="0000"
                                value={phone2}
                                onChange={(e) => handleSegmentChange(e, setPhone2, phone3Ref, 4)}
                                onKeyDown={(e) => handleBackspaceToPrevious(e, phone2, phone1Ref)}
                            />
                            <Input
                                type="text"
                                ref={phone3Ref}
                                maxLength={4}
                                required
                                size="sm"
                                placeholder="0000"
                                value={phone3}
                                onChange={(e) => handleSegmentChange(e, setPhone3)}
                                onKeyDown={(e) => handleBackspaceToPrevious(e, phone3, phone2Ref)}
                            />
                        </SegmentedInputGroup>
                    </FormControl>
                </FormRow>

                <FormControl label="주민등록번호" required>
                    <SegmentedInputGroup>
                        <Input
                            type="text"
                            ref={personalNumFrontRef}
                            maxLength={6}
                            required
                            size="sm"
                            placeholder="앞 6자리"
                            value={personalNumFront}
                            onChange={(e) => handleSegmentChange(e, setPersonalNumFront, personalNumBackRef, 6)}
                        />
                        <Input
                            type="text"
                            ref={personalNumBackRef}
                            maxLength={7}
                            required
                            size="sm"
                            placeholder="뒤 7자리"
                            value={personalNumBack}
                            onChange={(e) => handleSegmentChange(e, setPersonalNumBack)}
                            onKeyDown={(e) => handleBackspaceToPrevious(e, personalNumBack, personalNumFrontRef)}
                        />
                    </SegmentedInputGroup>
                </FormControl>

                <FormRow columns={2}>
                    <Input
                        label="보호자명"
                        type="text"
                        size="sm"
                        placeholder="보호자 이름 입력"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                    />
                    <FormControl label="비상연락처">
                        <SegmentedInputGroup>
                            <Input
                                type="text"
                                ref={emergencyPhone1Ref}
                                maxLength={3}
                                size="sm"
                                placeholder="010"
                                value={emergencyPhone1}
                                onChange={(e) => handleSegmentChange(e, setEmergencyPhone1, emergencyPhone2Ref, 3)}
                            />
                            <Input
                                type="text"
                                ref={emergencyPhone2Ref}
                                maxLength={4}
                                size="sm"
                                placeholder="0000"
                                value={emergencyPhone2}
                                onChange={(e) => handleSegmentChange(e, setEmergencyPhone2, emergencyPhone3Ref, 4)}
                                onKeyDown={(e) => handleBackspaceToPrevious(e, emergencyPhone2, emergencyPhone1Ref)}
                            />
                            <Input
                                type="text"
                                ref={emergencyPhone3Ref}
                                maxLength={4}
                                size="sm"
                                placeholder="0000"
                                value={emergencyPhone3}
                                onChange={(e) => handleSegmentChange(e, setEmergencyPhone3)}
                                onKeyDown={(e) => handleBackspaceToPrevious(e, emergencyPhone3, emergencyPhone2Ref)}
                            />
                        </SegmentedInputGroup>
                    </FormControl>
                </FormRow>

                <FormControl label="우편번호" required>
                    <FormRow layout="inline" align="center" gap="sm">
                        <FormRowItem>
                            <Input
                                type="text"
                                readOnly
                                required
                                size="sm"
                                placeholder="우편번호"
                                value={zipcode}
                            />
                        </FormRowItem>
                        <FormRowItem fixed>
                            <Button
                                type="button"
                                onClick={handleOpenPostcode}
                                color="gray"
                                size="sm"
                            >
                                우편번호 찾기
                            </Button>
                        </FormRowItem>
                    </FormRow>
                </FormControl>

                <Input
                    label="주소"
                    type="text"
                    readOnly
                    required
                    size="sm"
                    placeholder="주소 입력"
                    value={address}
                />
            </FormGroup>


            <Button type="submit" color="green" size="md" fullWidth>
                환자 등록
            </Button>
        </form>


    );
}
