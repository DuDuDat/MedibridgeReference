import { useState } from 'react';
import styles from './EmployeeManagement.module.css';
import { Input } from '../../../components/Input';
import { Table } from '../../../components/Table';
import { Button } from '../../../components/Button';
import { FormGroup } from '../../../components/FormGroup';
import { FormRow } from '../../../components/FormRow';
import { FormControl } from '../../../components/FormControl';
import { Select } from '../../../components/Select';

interface EmployeeData {
    sabun: string;     // 사번
    name: string;      // 이름
    role: string;      // 직무
    phone: string;     // 연락처
    email: string;     // 이메일
    joinDate: string;  // 입사일
    status: '재직' | '휴직' | '퇴직'; // 상태
}

const INITIAL_EMPLOYEES: EmployeeData[] = [
    { sabun: '2021001', name: '김의사', role: '의사', phone: '010-1111-2222', email: 'doctor1@medibridge.com', joinDate: '2021-03-01', status: '재직' },
    { sabun: '2022015', name: '이간호', role: '외래간호사', phone: '010-3333-4444', email: 'nurse1@medibridge.com', joinDate: '2022-05-10', status: '재직' },
    { sabun: '2023112', name: '박치료', role: '물리치료사', phone: '010-5555-6666', email: 'pt1@medibridge.com', joinDate: '2023-09-01', status: '재직' },
    { sabun: '2024003', name: '최방사', role: '방사선사', phone: '010-7777-8888', email: 'radio1@medibridge.com', joinDate: '2024-01-15', status: '재직' },
    { sabun: '2024098', name: '홍약사', role: '약사', phone: '010-9999-0000', email: 'pharm1@medibridge.com', joinDate: '2024-03-02', status: '재직' },
    { sabun: '2020002', name: '강접수', role: '접수원', phone: '010-1234-5678', email: 'reception1@medibridge.com', joinDate: '2020-11-01', status: '재직' }
];

export const EmployeeManagement = () => {
    const [employees, setEmployees] = useState<EmployeeData[]>(INITIAL_EMPLOYEES);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeData | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    // 입력 폼 상태들
    const [sabun, setSabun] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('의사');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'재직' | '휴직' | '퇴직'>('재직');

    // 검색어 필터링
    const filteredEmployees = employees.filter(emp => 
        emp.name.includes(searchQuery) || emp.sabun.includes(searchQuery)
    );

    // 직원 클릭 시 데이터 바인딩
    const handleSelectEmployee = (emp: EmployeeData) => {
        setSelectedEmployee(emp);
        setIsEditing(true);
        setSabun(emp.sabun);
        setName(emp.name);
        setRole(emp.role);
        setPhone(emp.phone);
        setEmail(emp.email);
        setStatus(emp.status);
    };

    // 신규 등록 모드로 전환
    const handleNewEmployee = () => {
        setSelectedEmployee(null);
        setIsEditing(false);
        setSabun('');
        setName('');
        setRole('의사');
        setPhone('');
        setEmail('');
        setStatus('재직');
    };

    // 저장 실행
    const handleSave = () => {
        if (!sabun.trim() || !name.trim() || !phone.trim() || !email.trim()) {
            alert('필수 입력 항목(* 표시)을 모두 채워주세요.');
            return;
        }

        if (!isEditing) {
            // 신규 등록
            const isDuplicate = employees.some(emp => emp.sabun === sabun);
            if (isDuplicate) {
                alert('이미 등록된 사번입니다.');
                return;
            }

            const newEmp: EmployeeData = {
                sabun,
                name,
                role,
                phone,
                email,
                joinDate: new Date().toISOString().split('T')[0], // 등록일 기준 자동 부여
                status
            };

            setEmployees([...employees, newEmp]);
            setSelectedEmployee(newEmp);
            setIsEditing(true);
            alert('직원이 등록되었습니다.');
        } else {
            // 정보 수정
            const updated = employees.map(emp => 
                emp.sabun === sabun 
                    ? { ...emp, name, role, phone, email, status }
                    : emp
            );
            setEmployees(updated);
            alert('직원 정보가 수정되었습니다.');
        }
    };

    // 테이블 컬럼 정보 정의
    const columns = [
        {
            header: '사번',
            key: 'sabun',
            width: '10%',
            render: (row: EmployeeData) => <span className={styles.employeeSabun}>{row.sabun}</span>
        },
        {
            header: '이름',
            key: 'name',
            width: '12%',
            render: (row: EmployeeData) => <span className={styles.employeeName}>{row.name}</span>
        },
        {
            header: '직무',
            key: 'role',
            width: '12%',
            render: (row: EmployeeData) => <span>{row.role}</span>
        },
        {
            header: '입사일자',
            key: 'joinDate',
            width: '13%',
            render: (row: EmployeeData) => <span>{row.joinDate}</span>
        },
        {
            header: '연락처',
            key: 'phone',
            width: '18%',
            render: (row: EmployeeData) => <span>{row.phone}</span>
        },
        {
            header: '이메일',
            key: 'email',
            width: '23%',
            render: (row: EmployeeData) => <span>{row.email}</span>
        },
        {
            header: '상태',
            key: 'status',
            width: '12%',
            render: (row: EmployeeData) => {
                let badgeClass = styles.badge_active;
                if (row.status === '휴직') badgeClass = styles.badge_onleave;
                if (row.status === '퇴직') badgeClass = styles.badge_retired;
                return <span className={`${styles.badge} ${badgeClass}`}>{row.status}</span>;
            }
        }
    ];

    return (
        <div className={styles.container}>
            <div className={styles.splitLayout}>
                {/* 좌측 패널: 직원 목록 */}
                <div className={styles.leftPanel}>
                    <div className={styles.mainCard}>
                        <div className={styles.filterSection}>
                            <div className={styles.filterRow}>
                                <div className={styles.inputWrapper}>
                                    <Input
                                        type="text"
                                        placeholder="이름 또는 사번으로 검색..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        color="blue"
                                        size="md"
                                        leftIcon={
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}>
                                                <circle cx="11" cy="11" r="8"/>
                                                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                            </svg>
                                        }
                                    />
                                </div>
                                <Button color="blue" size="md" onClick={handleNewEmployee}>
                                    신규 직원 등록
                                </Button>
                            </div>
                        </div>

                        <div className={styles.tableSection}>
                            <Table
                                columns={columns}
                                data={filteredEmployees}
                                size="md"
                                color="blue"
                                onRowClick={(row) => handleSelectEmployee(row)}
                                rowClassName={(row) => (selectedEmployee && selectedEmployee.sabun === row.sabun) ? styles.activeRow : ''}
                                emptyMessage="등록된 직원이 없습니다."
                            />
                        </div>
                    </div>
                </div>

                {/* 우측 패널: 직원 등록/수정 폼 */}
                <div className={styles.rightPanel}>
                    <div className={styles.detailCard}>
                        <div className={styles.cardHeader}>
                            <h3 className={styles.cardTitle}>
                                {isEditing ? '직원 상세 정보' : '신규 직원 등록'}
                            </h3>
                        </div>
                        <div className={styles.cardBody}>
                            <FormGroup size="md">
                                <FormRow columns={1}>
                                    <FormControl label="사번" required>
                                        <Input
                                            type="text"
                                            value={sabun}
                                            onChange={(e) => setSabun(e.target.value)}
                                            placeholder="사번 입력 (예: 2026001)"
                                            color="blue"
                                            size="sm"
                                            disabled={isEditing}
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="이름" required>
                                        <Input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="이름 입력"
                                            color="blue"
                                            size="sm"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={2}>
                                    <FormControl label="직무" required>
                                        <Select
                                            value={role}
                                            onChange={(e) => setRole(e.target.value)}
                                            color="blue"
                                            size="sm"
                                        >
                                            <option value="의사">의사</option>
                                            <option value="외래간호사">외래간호사</option>
                                            <option value="병동간호사">병동간호사</option>
                                            <option value="물리치료사">물리치료사</option>
                                            <option value="방사선사">방사선사</option>
                                            <option value="약사">약사</option>
                                            <option value="접수원">접수원</option>
                                            <option value="임상병리사">임상병리사</option>
                                            <option value="수술실관리자">수술실관리자</option>
                                            <option value="관리자">관리자</option>
                                        </Select>
                                    </FormControl>

                                    <FormControl label="상태" required>
                                        <Select
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value as any)}
                                            color="blue"
                                            size="sm"
                                        >
                                            <option value="재직">재직</option>
                                            <option value="휴직">휴직</option>
                                            <option value="퇴직">퇴직</option>
                                        </Select>
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="연락처" required>
                                        <Input
                                            type="text"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="연락처 입력 (예: 010-1234-5678)"
                                            color="blue"
                                            size="sm"
                                        />
                                    </FormControl>
                                </FormRow>

                                <FormRow columns={1}>
                                    <FormControl label="이메일" required>
                                        <Input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="이메일 입력 (예: name@medibridge.com)"
                                            color="blue"
                                            size="sm"
                                        />
                                    </FormControl>
                                </FormRow>
                            </FormGroup>

                            <div className={styles.buttonRow}>
                                {isEditing && (
                                    <Button color="red" size="md" variant="outline" onClick={() => setStatus('퇴직')}>
                                        퇴직 처리
                                    </Button>
                                )}
                                <Button color="blue" size="md" onClick={handleSave}>
                                    {isEditing ? '정보 수정' : '직원 등록'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
