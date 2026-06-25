import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css'
import { Login } from "./pages/login/Login.tsx";

// Lazy-loaded layout components (Named exports mapped to default)
const ReceptionistLayout = lazy(() => import("./pages/receptionist/layout/ReceptionistLayout.tsx").then(m => ({ default: m.ReceptionistLayout })));
const AdminLayout = lazy(() => import("./pages/admin/layout/AdminLayout.tsx").then(m => ({ default: m.AdminLayout })));
const EmployeeManagement = lazy(() => import("./pages/admin/employee/EmployeeManagement.tsx").then(m => ({ default: m.EmployeeManagement })));
const PharmacistLayout = lazy(() => import("./pages/pharmacist/layout/PharmacistLayout.tsx").then(m => ({ default: m.PharmacistLayout })));
const DoctorLayout = lazy(() => import("./pages/doctor/layout/DoctorLayout.tsx").then(m => ({ default: m.DoctorLayout })));
const PhysicalTherapistLayout = lazy(() => import("./pages/physical-therapist/layout/PhysicalTherapistLayout.tsx").then(m => ({ default: m.PhysicalTherapistLayout })));
const OutpatientNurseLayout = lazy(() => import("./pages/outpatient-nurse/layout/OutpatientNurseLayout.tsx").then(m => ({ default: m.OutpatientNurseLayout })));
const RadiologyLayout = lazy(() => import("./pages/radiology-technologist/layout/RadiologyLayout.tsx").then(m => ({ default: m.RadiologyLayout })));
const InpatientNurseLayout = lazy(() => import("./pages/inpatient-nurse/layout/InpatientNurseLayout.tsx").then(m => ({ default: m.InpatientNurseLayout })));
const ClinicalPathologistLayout = lazy(() => import("./pages/clinical-pathologist/layout/ClinicalPathologistLayout.tsx").then(m => ({ default: m.ClinicalPathologistLayout })));
const SurgeryAdminLayout = lazy(() => import("./pages/surgery-admin/layout/SurgeryAdminLayout.tsx").then(m => ({ default: m.SurgeryAdminLayout })));

import { Counter } from "./pages/receptionist/counter/Counter.tsx";
import { ReservationAddChange } from "./pages/receptionist/book-appointment/ReservationAddChange.tsx";
import { ReservationSearch } from "./pages/receptionist/appointments-list/ReservationSearch.tsx";
import { HospitalizationProcedure } from "./pages/receptionist/hospitalization-procedure/HospitalizationProcedure.tsx";
import { LeaveProcedure } from "./pages/receptionist/leave-procedure/LeaveProcedure.tsx";
import { PatientDocument } from "./pages/receptionist/patient-document/PatientDocument.tsx";
import { InpatientAdmissionStatus } from "./pages/receptionist/inpatient-status/InpatientAdmissionStatus.tsx";
import { PatientList } from "./pages/admin/patients/PatientList.tsx";
import { NoticeManagement } from "./pages/admin/notice/NoticeManagement.tsx";
import { FeeManagement } from "./pages/admin/fee/FeeManagement.tsx";
import { DiseaseCodeManagement } from "./pages/admin/disease-code/DiseaseCodeManagement.tsx";
import { DispensingOrder } from "./pages/pharmacist/dispensing-order/DispensingOrder.tsx";
import { DispensingHistory } from "./pages/pharmacist/dispensing-history/DispensingHistory.tsx";
import { MedicineRegistration } from "./pages/pharmacist/medicine-registration/MedicineRegistration.tsx";

import { DoctorHistory } from "./pages/doctor/history/DoctorHistory.tsx";
import { DoctorDiagnosis } from "./pages/doctor/emr/DoctorDiagnosis.tsx";
import { DoctorEMR } from "./pages/doctor/emr/DoctorEMR.tsx";
import { TherapyQueue } from "./pages/physical-therapist/therapy-queue/TherapyQueue.tsx";
import { TherapyItemManagement } from "./pages/physical-therapist/therapy-item-management/TherapyItemManagement.tsx";
import { QueueManagement } from "./pages/outpatient-nurse/queue/QueueManagement.tsx";
import { InjectionOrder } from "./pages/outpatient-nurse/injection-order/InjectionOrder.tsx";
import { InjectionHistory } from "./pages/outpatient-nurse/injection-history/InjectionHistory.tsx";
import { ScanHistory } from "./pages/radiology-technologist/scan-history/ScanHistory.tsx";
import { ScanOrder } from "./pages/radiology-technologist/scan-order/ScanOrder.tsx";
import { ScanQueue } from "./pages/radiology-technologist/scan-queue/ScanQueue.tsx";
import { ScanTaking } from "./pages/radiology-technologist/scan/ScanTaking.tsx";
import { TestItemManagement as RadiologyTestItemManagement } from "./pages/radiology-technologist/test-item-management/TestItemManagement.tsx";
import { InpatientStatus } from "./pages/inpatient-nurse/inpatient-status/InpatientStatus.tsx";
import { MedicationManagement } from "./pages/inpatient-nurse/medication/MedicationManagement.tsx";
import { ShiftHandover } from "./pages/inpatient-nurse/shift-handover/ShiftHandover.tsx";
import { PatientAssignment } from "./pages/inpatient-nurse/patient-assignment/PatientAssignment.tsx";
import { SpecimenOrder } from "./pages/clinical-pathologist/specimen-order/SpecimenOrder.tsx";
import { TestHistory } from "./pages/clinical-pathologist/test-history/TestHistory.tsx";
import { TestItemManagement } from "./pages/clinical-pathologist/test-item-management/TestItemManagement.tsx";
import { SurgeryOrder } from "./pages/surgery-admin/surgery-order/SurgeryOrder.tsx";
import { SurgeryList } from "./pages/surgery-admin/surgery-list/SurgeryList.tsx";
import { SurgeryHistory } from "./pages/surgery-admin/surgery-history/SurgeryHistory.tsx";
import { SurgeryQueue } from "./pages/surgery-admin/surgery-queue/SurgeryQueue.tsx";

function App() {

  return (
    <BrowserRouter>
      <Suspense fallback={<div style={{ padding: '20px', textAlign: 'center', fontFamily: 'sans-serif', color: '#666' }}>Loading...</div>}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/receptionist" element={<ReceptionistLayout />}>
            <Route index element={<Counter />} />
            <Route path="counter" element={<Counter />} />
            <Route path="reservation-add-change" element={<ReservationAddChange />} />
            <Route path="reservation-search" element={<ReservationSearch />} />
            <Route path="hospitalization-procedure" element={<HospitalizationProcedure />} />
            <Route path="leave-procedure" element={<LeaveProcedure />} />
            <Route path="inpatient-status" element={<InpatientAdmissionStatus />} />
            <Route path="patient-document" element={<PatientDocument />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<PatientList />} />
            <Route path="patients" element={<PatientList />} />
            <Route path="employee" element={<EmployeeManagement />} />
            <Route path="notice" element={<NoticeManagement />} />
            <Route path="fee" element={<FeeManagement />} />
            <Route path="disease-code" element={<DiseaseCodeManagement />} />
          </Route>
          <Route path="/pharmacist" element={<PharmacistLayout />}>
            <Route index element={<DispensingOrder />} />
            <Route path="dashboard" element={<DispensingOrder />} />
            <Route path="dispensing-order" element={<DispensingOrder />} />
            <Route path="dispensing-history" element={<DispensingHistory />} />
            <Route path="medicine-registration" element={<MedicineRegistration />} />
          </Route>
          <Route path="/doctor" element={<DoctorLayout />}>
            <Route index element={<DoctorHistory />} />
            <Route path="history" element={<DoctorHistory />} />
            <Route path="diagnose" element={<DoctorDiagnosis />} />
            <Route path="emr" element={<DoctorEMR />} />
          </Route>
          <Route path="/physical-therapist" element={<PhysicalTherapistLayout />}>
            <Route index element={<TherapyQueue />} />
            <Route path="therapy-queue" element={<TherapyQueue />} />
            <Route path="therapy-item-management" element={<TherapyItemManagement />} />
          </Route>
          <Route path="/outpatient-nurse" element={<OutpatientNurseLayout />}>
            <Route index element={<QueueManagement />} />
            <Route path="queue" element={<QueueManagement />} />
            <Route path="injection-order" element={<InjectionOrder />} />
            <Route path="injection-history" element={<InjectionHistory />} />
          </Route>
          <Route path="/radiology-technologist" element={<RadiologyLayout />}>
            <Route index element={<ScanOrder />} />
            <Route path="scan-order" element={<ScanOrder />} />
            <Route path="scan-queue" element={<ScanQueue />} />
            <Route path="scan-history" element={<ScanHistory />} />
            <Route path="scan/:modality" element={<ScanTaking />} />
            <Route path="test-item-management" element={<RadiologyTestItemManagement />} />
          </Route>
          <Route path="/inpatient" element={<InpatientNurseLayout />}>
            <Route index element={<InpatientStatus />} />
            <Route path="dashboard" element={<InpatientStatus />} />
            <Route path="status" element={<InpatientStatus />} />
            <Route path="medication" element={<MedicationManagement />} />
            <Route path="shift-handover" element={<ShiftHandover />} />
            <Route path="patient-assignment" element={<PatientAssignment />} />
          </Route>
          <Route path="/clinical-pathologist" element={<ClinicalPathologistLayout />}>
            <Route index element={<SpecimenOrder />} />
            <Route path="dashboard" element={<SpecimenOrder />} />
            <Route path="specimen-order" element={<SpecimenOrder />} />
            <Route path="test-history" element={<TestHistory />} />
            <Route path="test-item-management" element={<TestItemManagement />} />
          </Route>
          <Route path="/surgery" element={<SurgeryAdminLayout />}>
            <Route index element={<SurgeryOrder />} />
            <Route path="dashboard" element={<SurgeryOrder />} />
            <Route path="surgery-order" element={<SurgeryOrder />} />
            <Route path="surgery-queue" element={<SurgeryQueue />} />
            <Route path="surgery-list" element={<SurgeryList />} />
            <Route path="surgery-history" element={<SurgeryHistory />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App;
