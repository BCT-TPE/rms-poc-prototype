/* RMS POC · shared sample data (local only, no API).
   From the BRD: Dept 279 Shoes, 201 / 415 Toppers, classes 600/700/800 (crossdock), subclass 282,
   season codes, colour group 700, location 42, S10 Non-Speed, 10 OCN / 12 TRUCK, Li & Fung, discharge US.
   Everything else is SAMPLE and is flagged in the UI. */
(function () {
  /* ------------------------------------------------------------ Sample data
     Departments 279 / 201 / 415, classes 600/700/800 and subclass 282 come from the BRD.
     Other class/subclass numbers and all names are SAMPLE. Subclass last digit = season. */
  const HIER = [
    { id: 279, name: 'Shoes', classes: [
      { id: 100, name: 'Boots', subs: [{ id: 112, name: 'Ankle boots' }, { id: 122, name: 'Tall boots' }] },
      { id: 200, name: 'Sandals', subs: [{ id: 211, name: 'Flat sandals' }, { id: 221, name: 'Heeled sandals' }] } ] },
    { id: 201, name: 'Toppers', classes: [
      { id: 500, name: 'Tees', subs: [{ id: 511, name: 'Basic tees' }, { id: 521, name: 'Graphic tees' }] },
      { id: 600, name: 'Knit tops', subs: [{ id: 281, name: 'Core knit' }, { id: 282, name: 'Fashion knit' }, { id: 283, name: 'Holiday knit' }] },
      { id: 700, name: 'Woven tops', subs: [{ id: 711, name: 'Blouses' }, { id: 712, name: 'Shirts' }] },
      { id: 800, name: 'Sweaters', subs: [{ id: 812, name: 'Pullovers' }, { id: 822, name: 'Cardigans' }, { id: 833, name: 'Lightweight sweaters' }] } ] },
    { id: 415, name: 'Toppers', classes: [
      { id: 600, name: 'Knit tops', subs: [{ id: 641, name: 'Core knit' }, { id: 642, name: 'Fashion knit' }] },
      { id: 700, name: 'Woven tops', subs: [{ id: 741, name: 'Blouses' }] },
      { id: 800, name: 'Sweaters', subs: [{ id: 842, name: 'Pullovers' }] } ] }
  ];
  const SEASONS = { 1: 'S/S', 2: 'F/W', 3: 'A/S' };
  const SUPPLIERS = [   /* fictional — sample data */
    { id: '100231', name: 'Sample Apparel Co.', ddp: false },
    { id: '100457', name: 'Sample Knits Ltd.', ddp: true },
    { id: '100512', name: 'Sample Footwear Inc.', ddp: false },
    { id: '100689', name: 'Demo Textiles Group', ddp: true },
    { id: '100734', name: 'Example Denim Works', ddp: false }
  ];
  const PORTS = ['Ningbo, CN', 'Shanghai, CN', 'Ho Chi Minh City, VN', 'Chittagong, BD', 'Colombo, LK']; // sample
  const PHASES = ['1', '2', '3', '4'];                                                                 // sample
  const UDA = {                                                                                        // sample lists
    udaFit: ['Regular', 'Relaxed', 'Slim', 'Oversized'],
    udaFabric: ['Knit', 'Woven', 'Denim', 'Sweater knit', 'Faux leather'],
    udaPattern: ['Solid', 'Stripe', 'Floral', 'Plaid', 'Animal']
  };
  /* Size groups in WORKSHEET order (not alphabetical) — BRD 7.4 / BK-2 */
  const SIZE_GROUPS = [
    { id: 'tops', name: 'Tops · XS–XXL', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { id: 'plus', name: 'Plus tops · 0X–4X', sizes: ['0X', '1X', '2X', '3X', '4X'] },
    { id: 'misses', name: 'Bottoms · 0–24', sizes: ['0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20', '22', '24'] },
    { id: 'shoes', name: 'Shoes · 6–11', sizes: ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11'] }
  ];
  const SIZE2_GROUPS = [{ id: '', name: 'None' }, { id: 'inseam', name: 'Inseam · Short / Regular / Long', sizes: ['Short', 'Regular', 'Long'] }];
  /* Colour group 700 — colour names from the iFix sample data, codes are sample */
  const COLOURS = [
    { code: '410', name: 'Navy', hex: '#26324f' }, { code: '001', name: 'Black', hex: '#1d1d1f' },
    { code: '100', name: 'White', hex: '#fbfbf8' }, { code: '650', name: 'Dusty Pink', hex: '#d9a3a6' },
    { code: '660', name: 'Dusty Rose', hex: '#c08386' }, { code: '340', name: 'Sage Mist', hex: '#a7b49b' },
    { code: '620', name: 'Soft Coral', hex: '#ee9a85' }, { code: '330', name: 'Soft Olive', hex: '#8a8a5c' },
    { code: '220', name: 'Burnt Clay', hex: '#a65a3c' }
  ];

  /* PO header lists — common values first (PO-4). Values after the divider are SAMPLE. */
  const PURCHASE_TYPES = { common: [['S10', 'S10 – Non-Speed']], other: [['S20', 'S20 – Speed'], ['S30', 'S30 – Reorder']] };
  const SHIP_METHODS = { common: [['10', '10 – OCN'], ['12', '12 – TRUCK']], other: [['20', '20 – AIR'], ['30', '30 – OCN/AIR']] };
  const PO_TYPES = [['STD', 'Standard'], ['CON', 'Consolidated']];           // sample, real list TBC
  const FACTORIES = ['Sample Factory 1 · Ningbo', 'Sample Factory 2 · Dongguan', 'Sample Factory 3 · Dhaka'];
  const DEPT_INSTRUCTIONS = {                                                // sample default Supplier Instructions per dept
    279: 'Pack shoes in individual boxes. Size label on box end. Carton max 20 kg.',
    201: 'Fold and polybag each unit. Hang tag on left side seam. Carton max 15 kg.',
    415: 'Fold and polybag each unit. Hang tag on left side seam. Carton max 15 kg.'
  };
  const APPROVAL_LIMIT = 25000;  // coordinator's limit in USD cost — SAMPLE, basis TBC

  /* Crossdock rule (PP-4): pre-packs in Dept 279, and Dept 201/415 classes 600/700/800 → PI # 1, else 2 */
  const piFor = (dept, cls) => (+dept === 279 || ([201, 415].includes(+dept) && [600, 700, 800].includes(+cls))) ? 1 : 2;

  /* Sample styles so the PO screen works without first creating one in screen 14 */
  const mk = (style, desc, dept, cls, sub, supplier, cost, retail, sizeGroup, colours, inseams, base) => {
    const g = SIZE_GROUPS.find(x => x.id === sizeGroup); let n = base; const skus = [];
    colours.forEach(c => g.sizes.forEach(s => (inseams.length ? inseams : ['']).forEach(i => skus.push({ colour: c, size: s, inseam: i, sku: 'ITM-' + (n++) }))));
    const sup = SUPPLIERS.find(x => x.id === supplier);
    return { style, desc, dept, deptName: HIER.find(d => d.id === dept).name, cls, sub, supplier, supplierName: sup.name, ddp: sup.ddp,
      cost, retail, sizeGroup, inseams, colours, skus, sample: true };
  };
  const SAMPLE_STYLES = [
    mk('ST-21901', 'Sample Crew Neck Sweater', 201, 800, 812, '100457', 12.50, 39.90, 'tops', ['410', '340', '001'], [], 119801),
    mk('ST-21902', 'Sample Basic Tee', 201, 500, 511, '100457', 4.20, 14.90, 'tops', ['100', '001', '650'], [], 119821),
    mk('ST-21903', 'Sample Ankle Boot', 279, 100, 112, '100512', 22.00, 69.90, 'shoes', ['001', '220'], [], 119841)
  ];

  /* ------------------------------------------------------------ Batch 5 (2026-12-07): data for 01 Home, 02, 08, 13, 16
     Everything below is SAMPLE. Records the user creates in 14 / 15 are read from localStorage and shown first. */

  /* Item catalogue for 08 · Item search: the three PO sample styles plus generated sample styles.
     Hierarchy numbers are the BRD ones from HIER; names, costs and colours are sample. */
  const CAT_NAMES = {
    112: ['Ankle Boot', 'Chelsea Boot'], 122: ['Riding Boot'], 211: ['Slide Sandal', 'Strappy Flat Sandal'], 221: ['Block Heel Sandal'],
    511: ['Basic Tee', 'Pocket Tee'], 521: ['Graphic Tee'], 281: ['Rib Knit Tank'], 282: ['Scoop Neck Knit Top', 'Square Neck Knit Top'],
    283: ['Velvet Knit Top'], 711: ['Flutter Sleeve Blouse', 'Tie Front Blouse'], 712: ['Button-Up Shirt'], 812: ['Crew Neck Sweater'],
    822: ['Open Front Cardigan'], 833: ['Lightweight V-Neck Sweater'], 641: ['Core Knit Tee'], 642: ['Fashion Knit Top'], 741: ['Peasant Blouse'], 842: ['Cable Pullover']
  };
  const STATUSES = ['Active', 'Active', 'Active', 'Draft', 'Active', 'Inactive'];   // sample spread
  const CATALOG = (() => {
    const out = SAMPLE_STYLES.map(s => ({ ...s, status: 'Active' }));
    let n = 21904, sku = 119861, k = 0;
    HIER.forEach(d => d.classes.forEach(c => c.subs.forEach(s => (CAT_NAMES[s.id] || []).forEach(name => {
      if (out.some(o => o.desc === 'Sample ' + name)) return;
      const sup = SUPPLIERS[k % SUPPLIERS.length], cols = [COLOURS[k % COLOURS.length].code, COLOURS[(k + 3) % COLOURS.length].code];
      const g = d.id === 279 ? SIZE_GROUPS[3] : SIZE_GROUPS[0];
      const skus = []; cols.forEach(cc => g.sizes.forEach(sz => skus.push({ colour: cc, size: sz, inseam: '', sku: 'ITM-' + (sku++) })));
      const cost = +(6 + (k * 3.7) % 18).toFixed(2);
      out.push({ style: 'ST-' + (n++), desc: 'Sample ' + name, dept: d.id, deptName: d.name, cls: c.id, sub: s.id, supplier: sup.id, supplierName: sup.name,
        ddp: sup.ddp, cost, retail: +(cost * 3.05).toFixed(2), sizeGroup: g.id, inseams: [], colours: cols, skus, sample: true, status: STATUSES[k % STATUSES.length] });
      k++;
    }))));
    return out;
  })();

  /* POs already in the approval queue before the demo starts (AP-3 / AP-4). Lines use the PO sample styles. */
  const SAMPLE_POS = [
    { po: 'PO-399912', status: 'Pending approval', supplier: '100457', supplierName: 'Sample Knits Ltd.', dept: '201', notBefore: '01/04/27', notAfter: '01/18/27', otb: '01/23/27',
      units: 2880, cost: 26040, retail: 84912, routedTo: ['buyer'], note: 'Holiday knit reorder, same packs as last season.', created: '2026-12-07T15:20:00Z', by: 'Jen', sample: true,
      lines: [{ style: 'ST-21901', desc: 'Sample Crew Neck Sweater', kind: 'Pre-packs', detail: '2 packs · PI # 1', units: 1680, cost: 21000, retail: 67032 },
              { style: 'ST-21902', desc: 'Sample Basic Tee', kind: 'Bulk', detail: '3 colours', units: 1200, cost: 5040, retail: 17880 }] },
    { po: 'PO-399905', status: 'Approved', supplier: '100512', supplierName: 'Sample Footwear Inc.', dept: '279', notBefore: '12/14/26', notAfter: '12/28/26', otb: '01/02/27',
      units: 640, cost: 14080, retail: 44736, routedTo: [], note: '', created: '2026-12-04T10:05:00Z', by: 'Jen', sample: true,
      lines: [{ style: 'ST-21903', desc: 'Sample Ankle Boot', kind: 'Pre-packs', detail: '1 pack · PI # 1', units: 640, cost: 14080, retail: 44736 }] }
  ];
  /* AP-4 reject reasons: the four named in BRD 7.5 (2026-12-07, CHANGELOG C-38). The BRD gives no reason for approving, and no codes. */
  const REASONS = { reject: [['otb', 'Over OTB limit'], ['imu', 'Unacceptable IMU'], ['window', 'Delivery window'], ['extension', 'Date extension']] };

  /* AI suggestion log for 13 · AI audit. What AI does in the POC is TBC (spec §9 Q5). */
  const SAMPLE_AI = [
    { at: '2026-12-07T14:02:00Z', user: 'Jen', role: 'Product Ops Coordinator', screen: 'New style', field: '#360 Selling features', record: 'ST-21901',
      checked: 'Long description, fit, fabric type, pattern', result: 'Classic crew neck in a soft knit. Regular fit that layers over tees and under coats.', why: 'Uses the UDA values already picked, and does not repeat the style description.', decision: 'Accepted', sample: true },
    { at: '2026-12-06T16:40:00Z', user: 'Jen', role: 'Product Ops Coordinator', screen: 'New style', field: '#360 Selling features', record: 'ST-21902',
      checked: 'Long description, fit, fabric type, pattern', result: 'Everyday tee in a smooth knit. Regular fit with a relaxed crew neck.', why: 'Uses the UDA values already picked, and does not repeat the style description.', decision: 'Edited', sample: true },
    { at: '2026-12-05T11:15:00Z', user: 'Sam', role: 'Product Ops Lead', screen: 'New style', field: '#360 Selling features', record: 'ST-21903',
      checked: 'Long description, fit, fabric type, pattern', result: 'Faux leather ankle boot with a side zip and block heel.', why: 'Long description had no fabric; fabric type UDA used instead.', decision: 'Dismissed', sample: true }
  ];

  /* ------------------------------------------------------------ Local records (this browser only) */
  const KEYS = { styles: 'rms.styles', pos: 'rms.pos', decisions: 'rms.poDecisions', ai: 'rms.aiLog', styleDraft: 'rms.styleDraft', poDraft: 'rms.poDraft' };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const REC = {
    KEYS, read, write,
    styles: () => [...read(KEYS.styles, []).map(s => ({ ...s, status: 'Active' })), ...CATALOG],
    pos: () => {
      const dec = read(KEYS.decisions, {});
      return [...read(KEYS.pos, []), ...SAMPLE_POS].map(p => dec[p.po] ? { ...p, status: dec[p.po].status, decision: dec[p.po] } : p);
    },
    pendingCount: () => REC.pos().filter(p => p.status === 'Pending approval').length,
    decide: (po, d) => { const dec = read(KEYS.decisions, {}); dec[po] = d; write(KEYS.decisions, dec); },
    ai: () => [...read(KEYS.ai, []), ...SAMPLE_AI],
    logAi: e => { const l = read(KEYS.ai, []); l.unshift(e); write(KEYS.ai, l); }
  };

  window.RMS_DATA = { HIER, SEASONS, SUPPLIERS, PORTS, PHASES, UDA, SIZE_GROUPS, SIZE2_GROUPS, COLOURS,
    PURCHASE_TYPES, SHIP_METHODS, PO_TYPES, FACTORIES, DEPT_INSTRUCTIONS, APPROVAL_LIMIT, piFor, SAMPLE_STYLES,
    CATALOG, SAMPLE_POS, REASONS, SAMPLE_AI, REC };
})();
