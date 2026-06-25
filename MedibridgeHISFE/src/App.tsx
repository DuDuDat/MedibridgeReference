import './App.css'
import {Login} from "./pages/login/Login.tsx";
import {Route, Routes} from "react-router-dom";
import {BlankLayout} from "./pages/blankPage/layout/BlankLayout.tsx";
import {Content} from "./pages/blankPage/content/Content.tsx";
import { ScanOrder } from './pages/radiologyTechnologist/scan-order/ScanOrder.tsx';
import { RadiologyLayout } from './pages/radiologyTechnologist/layout/RadiologyLayout.tsx';
import { ScanQueue } from './pages/radiologyTechnologist/scan-queue/ScanQueue.tsx';
import { ScanHistory } from './pages/radiologyTechnologist/scan-history/ScanHistory.tsx';
import { TestItem } from './pages/radiologyTechnologist/test-item/TestItem.tsx';
import { ReceptionistLayout } from './pages/receptionist/layout/ReceptionistLayout.tsx';
import { Counter } from './pages/receptionist/counter/Counter.tsx';

// -----------------------------------------------
// 임상병리사 (Clinical Pathologist)
//-----------------------------------------------
import { ClinicalLayout } from "./pages/clinicalPathologist/layout/ClinicalLayout";
import { SpecimenOrder } from "./pages/clinicalPathologist/specimen-order/SpecimenOrder";
import { ResultList } from "./pages/clinicalPathologist/result-list/ResultList";
import { TestItemManagement } from "./pages/clinicalPathologist/test-item-management/TestItemManagement";

function App() {

  return (<Routes>
    <Route path="/" element={<Login />} />
    <Route path={"/blank"} element={<BlankLayout />}>
      <Route path="content" element={<Content />} />
    </Route>
    <Route path='/radiology-technologist' element={<RadiologyLayout />}>
      <Route path='scan-order' element={<ScanOrder />} />
      <Route path='scan-queue' element={<ScanQueue />} />
      <Route path='scan-history' element={<ScanHistory />} />
      <Route path='test-item' element={<TestItem />} />
    </Route>
    <Route path='/receptionist' element={<ReceptionistLayout />}>
      <Route index element={<Counter />} />
      <Route path='counter' element={<Counter />} />
    </Route>
     <Route path="/clinical-pathologist" element={<ClinicalLayout />}>
        <Route index element={<SpecimenOrder />} />
        <Route path="specimen-order" element={<SpecimenOrder />} />
        <Route path="result-list" element={<ResultList />} />
        <Route path="test-item-management" element={<TestItemManagement />} />
      </Route>
       {/* ── 임상병리사 ── */}
      <Route path="/clinical-pathologist" element={<ClinicalLayout />}>
        <Route index element={<SpecimenOrder />} />
        <Route path="specimen-order" element={<SpecimenOrder />} />
        <Route path="result-list" element={<ResultList />} />
        <Route path="test-item-management" element={<TestItemManagement />} />
      </Route>
  </Routes>)
}

export default App