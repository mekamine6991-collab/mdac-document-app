import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, Printer, Save, ArrowUp, RotateCcw } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const LOGO_SRC = '/mdac-logo.png';

const COMPANY = {
  name: 'บริษัท เมดาครอนฮ ซัพพลาย แอนด์ เอ็นจิเนียริ่ง จำกัด (MDAC)',
  address: '988/8 หมู่ 9 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี 20230',
  phone: '0803954974, 0835556528',
  taxId: '0205565029889',
};

const DOC_TYPES = {
  quotation: { title: 'ใบเสนอราคา', prefix: 'QT', en: 'QUOTATION' },
  receiptTax: { title: 'ใบเสร็จรับเงิน / ใบกำกับภาษี', prefix: 'RT', en: 'RECEIPT / TAX INVOICE' },
  billing: { title: 'ใบวางบิล / ใบเรียกเก็บเงิน', prefix: 'BL', en: 'BILLING / INVOICE' },
};

const emptyItem = () => ({ description: '', qty: 1, unit: 'งาน', price: 0 });

function today() {
  return new Date().toISOString().slice(0, 10);
}

function money(value) {
  return Number(value || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function restoreState() {
  try {
    const saved = localStorage.getItem('mdac-pwa-state-v1');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function App() {
  const restored = restoreState();

  const [docType, setDocType] = useState(restored?.docType || 'quotation');
  const [meta, setMeta] = useState(restored?.meta || {
    docNo: 'QT-0001',
    date: today(),
    credit: '7 วัน',
    dueDate: '',
    reference: '',
  });
  const [customer, setCustomer] = useState(restored?.customer || {
    name: '',
    address: '',
    taxId: '',
    contact: '',
    phone: '',
  });
  const [items, setItems] = useState(restored?.items?.length ? restored.items : [
    { description: 'รายละเอียดงาน / สินค้า / บริการ', qty: 1, unit: 'งาน', price: 0 },
  ]);
  const [vatEnabled, setVatEnabled] = useState(restored?.vatEnabled ?? true);
  const [discount, setDiscount] = useState(restored?.discount || 0);
  const [note, setNote] = useState(restored?.note || 'หมายเหตุ / เงื่อนไขการชำระเงิน สามารถแก้ไขได้ตามงานจริง');
  const lastItemRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('mdac-pwa-state-v1', JSON.stringify({
      docType, meta, customer, items, vatEnabled, discount, note,
    }));
  }, [docType, meta, customer, items, vatEnabled, discount, note]);

  useEffect(() => {
    const prefix = DOC_TYPES[docType].prefix;
    setMeta((prev) => {
      const current = prev.docNo || '';
      return { ...prev, docNo: current.replace(/^[A-Z]{2}/, prefix) || `${prefix}-0001` };
    });
  }, [docType]);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const currentDoc = DOC_TYPES[docType];

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0);
    const net = Math.max(0, subtotal - Number(discount || 0));
    const vat = vatEnabled ? net * 0.07 : 0;
    return { subtotal, net, vat, grand: net + vat };
  }, [items, discount, vatEnabled]);

  function updateItem(index, patch) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
    setTimeout(() => lastItemRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function resetForm() {
    setCustomer({ name: '', address: '', taxId: '', contact: '', phone: '' });
    setItems([emptyItem()]);
    setDiscount(0);
    setNote('');
  }

  function printDocument() {
    setTimeout(() => window.print(), 80);
  }

  return (
    <div className="app-shell">
      <MobileTopBar />
      <div className="layout">
        <aside className="panel">
          <div className="panel-head">
            <div className="panel-logo"><img src={LOGO_SRC} alt="MDAC Logo" /></div>
            <div>
              <h1>MDAC Document App</h1>
              <p>สร้างเอกสารบริษัทแบบพร้อมพิมพ์ / Save PDF</p>
            </div>
          </div>

          <div className="form">
            <label>ประเภทเอกสาร
              <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                {Object.entries(DOC_TYPES).map(([key, value]) => <option key={key} value={key}>{value.title}</option>)}
              </select>
            </label>

            <div className="grid2">
              <Field label="เลขที่เอกสาร" value={meta.docNo} onChange={(v) => setMeta({ ...meta, docNo: v })} />
              <Field label="วันที่" type="date" value={meta.date} onChange={(v) => setMeta({ ...meta, date: v })} />
              <Field label="เครดิต" value={meta.credit} onChange={(v) => setMeta({ ...meta, credit: v })} />
              <Field label="กำหนดชำระ" type="date" value={meta.dueDate} onChange={(v) => setMeta({ ...meta, dueDate: v })} />
            </div>

            <Field label="อ้างอิง / โครงการ" value={meta.reference} onChange={(v) => setMeta({ ...meta, reference: v })} />

            <section className="box">
              <h2>ข้อมูลลูกค้า</h2>
              <Field label="ชื่อลูกค้า / บริษัท" value={customer.name} onChange={(v) => setCustomer({ ...customer, name: v })} />
              <TextField label="ที่อยู่ลูกค้า" value={customer.address} onChange={(v) => setCustomer({ ...customer, address: v })} />
              <div className="grid2">
                <Field label="เลขผู้เสียภาษี" value={customer.taxId} onChange={(v) => setCustomer({ ...customer, taxId: v })} />
                <Field label="เบอร์โทร" value={customer.phone} onChange={(v) => setCustomer({ ...customer, phone: v })} />
              </div>
              <Field label="ผู้ติดต่อ" value={customer.contact} onChange={(v) => setCustomer({ ...customer, contact: v })} />
            </section>

            <section>
              <div className="row-title">
                <h2>รายการงาน / สินค้า</h2>
                <button className="btn btn-dark" type="button" onClick={addItem}><Plus size={18} /> เพิ่มรายการ</button>
              </div>
              <div className="items">
                {items.map((item, index) => (
                  <div className="item" key={index} ref={index === items.length - 1 ? lastItemRef : null}>
                    <div className="item-head">
                      <b>รายการที่ {index + 1}</b>
                      {items.length > 1 && (
                        <button className="delete" type="button" onClick={() => removeItem(index)}><Trash2 size={16} /> ลบ</button>
                      )}
                    </div>
                    <TextField label="รายละเอียด" value={item.description} onChange={(v) => updateItem(index, { description: v })} />
                    <div className="grid3">
                      <Field label="จำนวน" type="number" value={item.qty} onChange={(v) => updateItem(index, { qty: v })} />
                      <Field label="หน่วย" value={item.unit} onChange={(v) => updateItem(index, { unit: v })} />
                      <Field label="ราคา/หน่วย" type="number" value={item.price} onChange={(v) => updateItem(index, { price: v })} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="box">
              <label className="toggle-row">คิด VAT 7%
                <input type="checkbox" checked={vatEnabled} onChange={(e) => setVatEnabled(e.target.checked)} />
              </label>
              <Field label="ส่วนลด" type="number" value={discount} onChange={setDiscount} />
              <TextField label="หมายเหตุ" value={note} onChange={setNote} />
            </section>

            <div className="actions">
              <button className="btn btn-green" type="button" onClick={printDocument}><Printer size={18} /> พิมพ์ / Save PDF</button>
              <button className="btn btn-light" type="button" onClick={resetForm}><RotateCcw size={18} /> ล้างฟอร์ม</button>
            </div>
          </div>
        </aside>

        <DocumentPreview
          currentDoc={currentDoc}
          meta={meta}
          customer={customer}
          items={items}
          vatEnabled={vatEnabled}
          discount={discount}
          note={note}
          totals={totals}
        />
      </div>

      <div className="mobile-actions">
        <button className="btn btn-green" type="button" onClick={printDocument}><Save size={18} /> Save PDF</button>
        <button className="btn btn-light" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={18} /> บนสุด</button>
      </div>
    </div>
  );
}

function MobileTopBar() {
  return (
    <header className="mobile-topbar">
      <img src={LOGO_SRC} alt="MDAC Logo" />
      <div>
        <h1>MDAC Document App</h1>
        <p>Android / iOS Web App</p>
      </div>
    </header>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <label>{label}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function TextField({ label, value, onChange }) {
  return (
    <label>{label}
      <textarea value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function DocumentPreview({ currentDoc, meta, customer, items, vatEnabled, discount, note, totals }) {
  return (
    <main className="sheet" id="print-area">
      <header className="doc-header">
        <div className="doc-logo"><img src={LOGO_SRC} alt="MDAC Logo" /></div>
        <div className="company">
          <h2>{COMPANY.name}</h2>
          <p>{COMPANY.address}</p>
          <div className="line">
            <span>โทร. {COMPANY.phone}</span>
            <span>เลขประจำตัวผู้เสียภาษี {COMPANY.taxId}</span>
          </div>
        </div>
        <div className="doc-title">
          <span className="badge">{currentDoc.en}</span>
          <h1>{currentDoc.title}</h1>
          <p>เลขที่: <b>{meta.docNo || `${currentDoc.prefix}-0001`}</b></p>
          <p>วันที่: <b>{meta.date || '-'}</b></p>
        </div>
      </header>

      <section className="doc-grid">
        <InfoBox title="ข้อมูลลูกค้า">
          <Line label="ชื่อลูกค้า" value={customer.name || '-'} />
          <Line label="ที่อยู่" value={customer.address || '-'} />
          <Line label="เลขผู้เสียภาษี" value={customer.taxId || '-'} />
          <Line label="ผู้ติดต่อ" value={customer.contact || '-'} />
          <Line label="โทร" value={customer.phone || '-'} />
        </InfoBox>
        <InfoBox title="รายละเอียดเอกสาร">
          <Line label="อ้างอิง/โครงการ" value={meta.reference || '-'} />
          <Line label="เครดิต" value={meta.credit || '-'} />
          <Line label="กำหนดชำระ" value={meta.dueDate || '-'} />
          <Line label="ภาษี" value={vatEnabled ? 'คิด VAT 7%' : 'ไม่คิด VAT'} />
        </InfoBox>
      </section>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="center col-no">ลำดับ</th>
              <th>รายละเอียดงาน / รายการ</th>
              <th className="right col-qty">จำนวน</th>
              <th className="center col-unit">หน่วย</th>
              <th className="right col-price">ราคา/หน่วย</th>
              <th className="right col-price">จำนวนเงิน</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td className="center">{index + 1}</td>
                <td>{item.description || '-'}</td>
                <td className="right">{Number(item.qty || 0).toLocaleString('th-TH')}</td>
                <td className="center">{item.unit || '-'}</td>
                <td className="right">{money(item.price)}</td>
                <td className="right"><b>{money(Number(item.qty || 0) * Number(item.price || 0))}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="bottom">
        <div className="note">
          <h3>หมายเหตุ</h3>
          <div>{note || '-'}</div>
        </div>
        <div className="summary">
          <Summary label="รวมเป็นเงิน" value={totals.subtotal} />
          <Summary label="ส่วนลด" value={Number(discount || 0)} />
          <Summary label="ยอดก่อน VAT" value={totals.net} />
          <Summary label="VAT 7%" value={totals.vat} />
          <div className="grand"><span>ยอดสุทธิ</span><span>{money(totals.grand)}</span></div>
        </div>
      </section>

      <section className="signatures">
        <Signature title="ผู้เสนอราคา / ผู้รับเงิน / ผู้วางบิล" />
        <Signature title="ผู้อนุมัติ / ผู้รับเอกสาร" />
      </section>
    </main>
  );
}

function InfoBox({ title, children }) {
  return <div className="info"><h3>{title}</h3>{children}</div>;
}

function Line({ label, value }) {
  return <div className="info-line"><span>{label}</span><b>{value}</b></div>;
}

function Summary({ label, value }) {
  return <div className="sum-row"><span>{label}</span><b>{money(value)}</b></div>;
}

function Signature({ title }) {
  return (
    <div className="sig-block">
      <div className="sig-line" />
      <div className="sig-title">{title}</div>
      <div className="sig-date">วันที่ ........../........../..........</div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
