import { useRef, useState } from 'react';
import { Panels } from "../../../components/panel/Panels.tsx";
import { Form } from "../../../components/form/Form.tsx";
import { Input } from "../../../components/ui/Input.tsx";
import { Select } from "../../../components/ui/Select.tsx";
import { SearchIcon } from "../../../components/icon/SearchIcon.tsx";
import { PlusIcon } from "../../../components/icon/PlusIcon.tsx";
import { Tab } from "../../../components/tab/Tab.tsx";
import { Table } from "../../../components/ui/Table.tsx";
import { Button } from "../../../components/ui/Button.tsx";
import { Modal, type ModalRef } from "../../../components/modal/Modal.tsx";
import styles from "./Counter.module.css";

export const Counter = () => {
    const modalRef = useRef<ModalRef>(null);

    // 우편번호 및 주소 상태
    const [zipcode, setZipcode] = useState('');
    const [address, setAddress] = useState('');

    // 입력 폼 상태
    const [patientName, setPatientName] = useState('');
    const [phone1, setPhone1] = useState('');
    const [phone2, setPhone2] = useState('');
    const [phone3, setPhone3] = useState('');
    const [personalNumFront, setPersonalNumFront] = useState('');
    const [personalNumBack, setPersonalNumBack] = useState('');
    const [guardianName, setGuardianName] = useState('');
    const [emergencyPhone1, setEmergencyPhone1] = useState('');
    const [emergencyPhone2, setEmergencyPhone2] = useState('');
    const [emergencyPhone3, setEmergencyPhone3] = useState('');

    // 등록된 환자 정보 상태
    interface PatientData {
        name: string;
        phone: string;
        personalNumber: string;
        guardianName?: string;
        emergencyPhone?: string;
        zipcode: string;
        address: string;
    }
    const [registeredPatient, setRegisteredPatient] = useState<PatientData | null>(null);

    const [receptionDept, setReceptionDept] = useState<'정형외과' | '재활의학과'>('정형외과');
    const [receptionDoctor, setReceptionDoctor] = useState('김철수');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const phone = `${phone1}-${phone2}-${phone3}`;
        const personalNumber = `${personalNumFront}-${personalNumBack}`;
        const emergencyPhone = emergencyPhone1 || emergencyPhone2 || emergencyPhone3
            ? `${emergencyPhone1}-${emergencyPhone2}-${emergencyPhone3}`
            : '';

        setRegisteredPatient({
            name: patientName,
            phone,
            personalNumber,
            guardianName,
            emergencyPhone,
            zipcode,
            address
        });

        // Set default reception dept & doctor
        setReceptionDept('정형외과');
        setReceptionDoctor('김철수');

        // 폼 초기화
        setPatientName('');
        setPhone1('');
        setPhone2('');
        setPhone3('');
        setPersonalNumFront('');
        setPersonalNumBack('');
        setGuardianName('');
        setEmergencyPhone1('');
        setEmergencyPhone2('');
        setEmergencyPhone3('');
        setZipcode('');
        setAddress('');

        // 모달 닫기
        modalRef.current?.close();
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

    const handleOpenPostcode = () => {
        loadDaumPostcodeScript().then(() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const daum = (window as any).daum;
            if (daum && daum.Postcode) {
                const width = 500;
                const height = 600;
                const left = Math.floor(window.screenX + (window.outerWidth - window.innerWidth) + (window.innerWidth - width) / 2);
                const top = Math.floor(window.screenY + (window.outerHeight - window.innerHeight) + (window.innerHeight - height) / 2);

                new daum.Postcode({
                    width: width,
                    height: height,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    oncomplete: (data: any) => {
                        setZipcode(data.zonecode);
                        setAddress(data.address);
                    },
                }).open({
                    left: left,
                    top: top,
                    popupName: 'postcodePopup'
                });
            }
        });
    };
    const getWaitingCount = (dept: string) => {
        if (dept === '정형외과') return '3명';
        if (dept === '재활의학과') return '2명';
        return '0명';
    };

    const getWaitingTime = (doctor: string) => {
        let minutes = 10;
        if (doctor === '박재범') minutes = 20;

        const now = new Date();
        now.setMinutes(now.getMinutes() + minutes);
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        return `${minutes}분 (${hh}:${mm})`;
    };

    return (
        <>
            <Panels direction="horizontal">
              {/* left panel */}
              <Panels.Panel flex={65}>
                <Panels.Panel.Header>
                  <Form size="sm">
                    <Form.Row>
                      <Form.Field>
                        <Select>
                          <option value="">접수과</option>
                        </Select>
                      </Form.Field>
                      <Form.Field>
                        <Select>
                          <option value="">담당의</option>
                        </Select>
                      </Form.Field>
                    </Form.Row>
                    <Form.Field>
                      <Input leftIcon={<SearchIcon />} placeholder="환자명 또는 생년월일 검색 (조합 시 공백 구분, 예: 홍길동 80)" />
                    </Form.Field>
                  </Form>
                </Panels.Panel.Header>
                <Panels.Panel.Body>
                  <Tab>
                    <Tab.List>
                      <Tab.List.TabButton target={"접수완료"} default={true}>접수완료</Tab.List.TabButton>
                      <Tab.List.TabButton target={"진료중"}>진료중</Tab.List.TabButton>
                      <Tab.List.TabButton target={"수납대기"}>수납대기</Tab.List.TabButton>
                      <Tab.List.TabButton target={"수납완료"}>수납완료</Tab.List.TabButton>
                    </Tab.List>
                    <Tab.Panels>
                      <Tab.Panels.TabPanel value={"접수완료"}>
                        <Table widths={[30, 70]}>
                          <Table.Header>
                            <Table.Row>
                              <Table.Cell>슈룽</Table.Cell>
                              <Table.Cell>슈룽</Table.Cell>
                            </Table.Row>
                          </Table.Header>
                          <Table.Body emptyMessage={"조회된 건이 없습니다."}>
                            <Table.Row onClick={() => console.log('호호')} active={true}>
                              <Table.Cell>슈룽</Table.Cell>
                              <Table.Cell>슈룽</Table.Cell>
                            </Table.Row>
                            <Table.Row onClick={() => console.log('호호')}>
                              <Table.Cell>슈룽</Table.Cell>
                              <Table.Cell>슈룽</Table.Cell>
                            </Table.Row>
                          </Table.Body>
                        </Table>
                      </Tab.Panels.TabPanel>
                      <Tab.Panels.TabPanel value={"진료중"}>
                        진료중
                      </Tab.Panels.TabPanel>
                      <Tab.Panels.TabPanel value={"수납대기"}>
                        수납대기
                      </Tab.Panels.TabPanel>
                      <Tab.Panels.TabPanel value={"수납완료"}>
                        수납완료
                      </Tab.Panels.TabPanel>
                    </Tab.Panels>
                  </Tab>
                </Panels.Panel.Body>
              </Panels.Panel>

              {/* right panel */}
              <Panels.Panel flex={40}>
                {registeredPatient ? (
                  <>
                    <Panels.Panel.Header>
                      <h1>접수 정보 입력</h1>
                      <Button color="gray" size="sm" onClick={() => setRegisteredPatient(null)} width="auto">
                        닫기
                      </Button>
                    </Panels.Panel.Header>
                    <Panels.Panel.Body>
                      <Form size="lg">
                        <Form.Row>
                          <Form.Field label="환자명">
                            <Input type="text" readOnly value={registeredPatient.name} />
                          </Form.Field>
                          <Form.Field label="주민등록번호">
                            <Input type="text" readOnly value={registeredPatient.personalNumber} />
                          </Form.Field>
                        </Form.Row>

                        <Form.Row>
                          <Form.Field label="접수과" required>
                            <Select
                              value={receptionDept}
                              onChange={(e) => {
                                const dept = e.target.value as '정형외과' | '재활의학과';
                                setReceptionDept(dept);
                                setReceptionDoctor(dept === '정형외과' ? '김철수' : '이영희');
                              }}
                            >
                              <option value="정형외과">정형외과</option>
                              <option value="재활의학과">재활의학과</option>
                            </Select>
                          </Form.Field>
                          <Form.Field label="담당의" required>
                            <Select
                              value={receptionDoctor}
                              onChange={(e) => setReceptionDoctor(e.target.value)}
                            >
                              {receptionDept === '정형외과' ? (
                                <>
                                  <option value="김철수">김철수 (1진료실)</option>
                                  <option value="박재범">박재범 (2진료실)</option>
                                </>
                              ) : (
                                <>
                                  <option value="이영희">이영희 (3진료실)</option>
                                  <option value="최성우">최성우 (5진료실)</option>
                                </>
                              )}
                            </Select>
                          </Form.Field>
                        </Form.Row>

                        <Form.Row>
                          <Form.Field label="대기인원">
                            <Input type="text" readOnly value={getWaitingCount(receptionDept)} align="center" />
                          </Form.Field>
                          <Form.Field label="예상시간">
                            <Input type="text" readOnly value={getWaitingTime(receptionDoctor)} align="center" />
                          </Form.Field>
                        </Form.Row>
                      </Form>
                    </Panels.Panel.Body>
                    <Panels.Panel.Footer>
                      <Button
                        color="green"
                        size="md"
                        width="full"
                        onClick={() => {
                          alert(`${registeredPatient.name} 환자의 접수가 완료되었습니다.\n접수과: ${receptionDept}\n담당의: ${receptionDoctor}`);
                          setRegisteredPatient(null);
                        }}
                      >
                        접수하기
                      </Button>
                    </Panels.Panel.Footer>
                  </>
                ) : (
                  <Panels.Panel.Body>
                    <div className={styles.emptyStateContainer}>
                      <div className={styles.emptyContent}>
                        <div className={styles.emptyIconWrapper}>
                          <SearchIcon width={28} height={28} color="#64748b" strokeWidth={1.8} />
                        </div>
                        <p className={styles.emptyMessage}>선택된 환자가 없습니다.</p>

                        <Button
                          color="green"
                          size="md"
                          onClick={() => modalRef.current?.open()}
                          leftIcon={<PlusIcon size={14} />}
                        >
                          환자 접수
                        </Button>
                      </div>
                    </div>
                  </Panels.Panel.Body>
                )}
              </Panels.Panel>
            </Panels>

            <Modal ref={modalRef} variant="tabbed" width="520px">
                <Modal.Header>
                    <Modal.Header.TabButton target="환자 조회">환자 조회</Modal.Header.TabButton>
                    <Modal.Header.TabButton target="예약 조회">예약 조회</Modal.Header.TabButton>
                    <Modal.Header.TabButton target="신규 등록">신규 등록</Modal.Header.TabButton>
                </Modal.Header>
                <Modal.Body>
                    <Modal.Body.TabPanel value="환자 조회">
                        <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                            환자 조회 콘텐츠
                        </div>
                    </Modal.Body.TabPanel>
                    <Modal.Body.TabPanel value="예약 조회">
                        <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                            예약 조회 콘텐츠
                        </div>
                    </Modal.Body.TabPanel>
                    <Modal.Body.TabPanel value="신규 등록">
                        <Form size="sm" onSubmit={handleSubmit}>
                            <Form.Row>
                                <Form.Field label="환자명" required>
                                    <Input
                                        type="text"
                                        placeholder="이름 입력"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        required
                                    />
                                </Form.Field>
                                <Form.Field label="연락처" required variant="split" separator="-">
                                    <Input
                                        type="text"
                                        maxLength={3}
                                        placeholder="010"
                                        value={phone1}
                                        onChange={(e) => setPhone1(e.target.value)}
                                        required
                                    />
                                    <Input
                                        type="text"
                                        maxLength={4}
                                        placeholder="0000"
                                        value={phone2}
                                        onChange={(e) => setPhone2(e.target.value)}
                                        required
                                    />
                                    <Input
                                        type="text"
                                        maxLength={4}
                                        placeholder="0000"
                                        value={phone3}
                                        onChange={(e) => setPhone3(e.target.value)}
                                        required
                                    />
                                </Form.Field>
                            </Form.Row>

                            <Form.Field label="주민등록번호" required variant="split" separator="-">
                                <Input
                                    type="text"
                                    maxLength={6}
                                    placeholder="앞 6자리"
                                    value={personalNumFront}
                                    onChange={(e) => setPersonalNumFront(e.target.value)}
                                    required
                                />
                                <Input
                                    type="password"
                                    maxLength={7}
                                    placeholder="뒤 7자리"
                                    value={personalNumBack}
                                    onChange={(e) => setPersonalNumBack(e.target.value)}
                                    required
                                />
                            </Form.Field>

                            <Form.Row>
                                <Form.Field label="보호자명">
                                    <Input
                                        type="text"
                                        placeholder="보호자 이름 입력"
                                        value={guardianName}
                                        onChange={(e) => setGuardianName(e.target.value)}
                                    />
                                </Form.Field>
                                <Form.Field label="비상연락처" variant="split" separator="-">
                                    <Input
                                        type="text"
                                        maxLength={3}
                                        placeholder="010"
                                        value={emergencyPhone1}
                                        onChange={(e) => setEmergencyPhone1(e.target.value)}
                                    />
                                    <Input
                                        type="text"
                                        maxLength={4}
                                        placeholder="0000"
                                        value={emergencyPhone2}
                                        onChange={(e) => setEmergencyPhone2(e.target.value)}
                                    />
                                    <Input
                                        type="text"
                                        maxLength={4}
                                        placeholder="0000"
                                        value={emergencyPhone3}
                                        onChange={(e) => setEmergencyPhone3(e.target.value)}
                                    />
                                </Form.Field>
                            </Form.Row>

                            <Form.Field label="우편번호" required variant="field-button">
                                <Input
                                    type="text"
                                    readOnly
                                    placeholder="우편번호"
                                    value={zipcode}
                                    required
                                />
                                <Button
                                    type="button"
                                    onClick={handleOpenPostcode}
                                    color="gray"
                                >
                                    우편번호 찾기
                                </Button>
                            </Form.Field>

                            <Form.Field label="주소" required>
                                <Input
                                    type="text"
                                    readOnly
                                    placeholder="주소 입력"
                                    value={address}
                                    required
                                />
                            </Form.Field>

                            <Form.Row isAction>
                                <Button type="submit" color="green" size="md" width="100%">
                                    환자 등록
                                </Button>
                            </Form.Row>
                        </Form>
                    </Modal.Body.TabPanel>
                </Modal.Body>
            </Modal>
        </>
    );
};
