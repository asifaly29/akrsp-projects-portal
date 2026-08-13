// Simulated backend over localStorage — structured to swap for REST/MongoDB later.
import { DISTRICTS, REGIONS } from './constants';
import logo from '../../assets/images/logo.png';
import schoolImageOne from '../../assets/images/Aga Khan Higer Secondary School Gilgit/AgaKhanHigherSecondarySchoolGilgit.jpeg';
import schoolImageTwo from '../../assets/images/Aga Khan Higer Secondary School Gilgit/10001.jpeg';
import schoolImageThree from '../../assets/images/Aga Khan Higer Secondary School Gilgit/10002.jpeg';
import schoolImageFour from '../../assets/images/Aga Khan Higer Secondary School Gilgit/10003.jpg';
import irrigationImage from '../../assets/images/10003.png';
import healthImage from '../../assets/images/10004.jpg';
import enterpriseImage from '../../assets/images/10007.jpeg';

export { logo };

const KEYS = { projects: 'akrsp_projects', users: 'akrsp_users', notifs: 'akrsp_notifs', session: 'akrsp_session', stages: 'akrsp_stages', places: 'akrsp_places', lso_offices: 'akrsp_lso_offices', calendar: 'akrsp_calendar' };

const uid = () => 'p_' + Math.random().toString(36).slice(2, 9);

// ---------- SEED ----------
const SEED_USERS = [
  { id: 'u_admin', name: 'AKRSP Administrator', email: 'admin@akrsp.org', password: 'admin123', role: 'admin', region: null, districts: DISTRICTS.map(d => d.id), avatar: '', status: 'active', created_date: '2024-01-01' },
  { id: 'u_gilgit', name: 'Gilgit Regional Manager', email: 'gm.gilgit@akrsp.org', password: 'gilgit123', role: 'gm', region: 'gilgit', districts: ['Gilgit', 'Ghizer', 'Hunza', 'Nagar', 'Astore'], avatar: '', status: 'active', created_date: '2024-01-01' },
  { id: 'u_skardu', name: 'Skardu Regional Manager', email: 'gm.skardu@akrsp.org', password: 'skardu123', role: 'gm', region: 'skardu', districts: ['Skardu', 'Ghanche', 'Kharmang'], avatar: '', status: 'active', created_date: '2024-01-01' },
];

const slugify = (value) => String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const P = (d, t, title, village, lat, lng, status, year, budget, ben, hh, stage, coverage, focal, images = [], extra = {}) => ({
  id: uid(), site_id: 'AKRSP-' + Math.floor(1000 + Math.random()*9000),
  slug: slugify(title),
  title, description_short: title + ' — an AKRSP community development initiative.',
  description_long: `${title} is part of AKRSP's ${t.replace(/_/g,' ')} programme in ${village}, ${d}. It serves ${hh} households and ${ben} direct beneficiaries, strengthening rural livelihoods and community resilience through sustained engagement, capacity building, and infrastructure support.`,
  thematic_area: t, district: d, village, latitude: lat, longitude: lng, status, year,
  budget, beneficiaries: ben, households: hh, coverage, focal_person: focal,
  images, pipeline_stage: stage, is_bridge_project: extra.is_bridge_project || false,
  zones: extra.zones || [], created_by: 'admin@akrsp.org', created_date: '2024-01-15', updated_date: '2024-06-01',
});

const SEED_PROJECTS = [
  P('Gilgit','agriculture','High-Efficiency Irrigation Network','Danyore',35.9250,74.3320,'Ongoing',2024,4200000,3200,480,'implementation','5 villages in Danyore','Gulzar Ahmed',[irrigationImage], { is_bridge_project: true }),
  P('Gilgit','education','Aga Khan Higher Secondary School','Gilgit',35.9221,74.3082,'Completed',2022,18500000,2400,320,'completed','Urban Gilgit','Fatima Raza',[schoolImageOne, schoolImageTwo, schoolImageThree, schoolImageFour]),
  P('Gilgit','health','Maternal Health Outreach','Nagral',35.8800,74.3500,'Ongoing',2023,3100000,1800,260,'monitoring','3 union councils','Dr. Sajid Khan',[healthImage]),
  P('Gilgit','climate','Glacier Lake Outburst Flood Risk Reduction','Bagrot',36.0500,74.2500,'Ongoing',2024,6800000,1500,210,'implementation','Bagrot valley','Noor ul Ain', [], {
    is_bridge_project: false,
    zones: [
      {
        id: 'z_bagrot_1',
        label: 'Bagrot Valley Afforestation & Protection Zone',
        area_sqm: 165000,
        coordinates: [
          [36.054, 74.242],
          [36.059, 74.253],
          [36.051, 74.261],
          [36.044, 74.249]
        ]
      }
    ]
  }),
  P('Gilgit','enterprise','Women Handicraft Enterprise Hub','Gilgit',35.9300,74.2900,'Completed',2021,2400000,950,140,'completed','Gilgit town','Hina Karim',[enterpriseImage]),
  P('Gilgit','civil_society','Village Organisation Strengthening','Danyore',35.9280,74.3400,'Planned',2025,1900000,1200,180,'appraisal','Danyore cluster','Bilal Hussain'),

  P('Ghizer','agriculture','Apple Orchard Modernisation','Gahkuch',36.2067,73.7643,'Ongoing',2023,3600000,2100,300,'monitoring','Gahkuch & surrounding','Karim Shah'),
  P('Ghizer','climate','Watershed Conservation','Ishkoman',36.2500,73.7000,'Planned',2025,5200000,1400,200,'identification','Ishkoman valley','Sadia Begum', [], {
    zones: [
      {
        id: 'z_ishkoman_1',
        label: 'Ishkoman Watershed Reserve',
        area_sqm: 220000,
        coordinates: [
          [36.253, 73.691],
          [36.260, 73.705],
          [36.252, 73.714],
          [36.243, 73.699]
        ]
      }
    ]
  }),
  P('Ghizer','education','Community Primary School Upgrade','Phander',36.1600,73.4400,'Completed',2022,2900000,680,95,'completed','Phander village','Aslam Rana'),

  P('Hunza','education','Al-Amyn Model School','Gulmit',36.3300,74.8500,'Ongoing',2024,4100000,1100,160,'implementation','Gojal valley','Rahim Jan', [], { is_bridge_project: true }),
  P('Hunza','enterprise','Apricot Value Chain Development','Karimabad',36.3167,74.6500,'Completed',2021,3200000,2400,340,'completed','Central Hunza','Shahzad Ali'),
  P('Hunza','climate','Climate-Smart Agriculture','Aliabad',36.2600,74.7800,'Ongoing',2023,4500000,1700,240,'monitoring','Aliabad cluster','Nusrat Karim', [], {
    zones: [
      {
        id: 'z_aliabad_1',
        label: 'Aliabad Plantation Block A',
        area_sqm: 135000,
        coordinates: [
          [36.263, 74.772],
          [36.268, 74.784],
          [36.261, 74.790],
          [36.255, 74.778]
        ]
      }
    ]
  }),
  P('Hunza','health','Mobile Health Units','Karimabad',36.3200,74.6600,'Planned',2025,3800000,2600,380,'appraisal','Hunza valley','Dr. Yasmin'),

  P('Nagar','civil_society','Women Development Forums','Nagar',36.2500,74.8500,'Ongoing',2023,2100000,980,140,'implementation','Nagar valley','Zainab Bibi'),
  P('Nagar','agriculture','Terrace Farming Rehabilitation','Hopar',36.2300,74.8700,'Completed',2022,2700000,760,110,'completed','Hopar village','Fida Ali'),
  P('Nagar','climate','Flood Protection Bunds','Nagar',36.2550,74.8400,'Planned',2025,4900000,1300,190,'identification','Nagar riverbank','Tariq Mehmood'),

  P('Astore','health','Rural Health Centre Upgrade','Astore',35.3667,74.8500,'Ongoing',2024,5500000,3200,460,'implementation','Astore town','Dr. Asif Khan'),
  P('Astore','climate','Reforestation Drive','Rama',35.3400,74.8200,'Completed',2021,1800000,1500,220,'completed','Rama & adjoining','Gulnaz Bibi'),
  P('Astore','enterprise','Eco-Tourism Livelihoods','Rama',35.3450,74.8100,'Planned',2025,3400000,850,120,'appraisal','Rama valley','Imran Yousaf'),

  P('Skardu','education','Government School Digital Literacy','Skardu',35.2971,75.6333,'Ongoing',2023,4300000,1800,250,'monitoring','Skardu town','Sajjad Ali'),
  P('Skardu','climate','Cold Desert Stabilisation','Skardu',35.2800,75.6800,'Planned',2025,6200000,1100,160,'identification','Cold desert fringe','Haseena Akhtar', [], {
    is_bridge_project: true,
    zones: [
      {
        id: 'z_skardu_1',
        label: 'Katpana Desert Afforestation Area',
        area_sqm: 195000,
        coordinates: [
          [35.283, 75.671],
          [35.289, 75.683],
          [35.282, 75.691],
          [35.276, 75.679]
        ]
      }
    ]
  }),
  P('Skardu','agriculture','High-Altitude Crop Trials','Skardu',35.3100,75.6000,'Completed',2022,2900000,720,100,'completed','Skardu periphery','Manzoor Hussain'),
  P('Skardu','enterprise','Gemstone Skills Centre','Skardu',35.3000,75.6400,'Ongoing',2024,3900000,640,90,'implementation','Skardu town','Fahad Rauf'),

  P('Ghanche','education','Community Girls School','Khaplu',35.2167,76.3333,'Ongoing',2024,3600000,950,135,'implementation','Khaplu','Maryam Bibi'),
  P('Ghanche','climate','Glacier Monitoring Network','Ghanche',35.2000,76.3500,'Planned',2025,4800000,700,100,'identification','Ghanche valley','Ali Gohar'),
  P('Ghanche','enterprise','Dry Fruit Processing Unit','Khaplu',35.2200,76.3200,'Completed',2022,2600000,580,82,'completed','Khaplu town','Rubina Shah'),

  P('Kharmang','health','Safe Drinking Water Scheme','Kharmang',35.0833,76.0667,'Ongoing',2023,4100000,1700,240,'monitoring','Kharmang villages','Dr. Nadia'),
  P('Kharmang','agriculture','Irrigation Channel Restoration','Kharmang',35.0900,76.0800,'Planned',2025,2300000,920,130,'appraisal','Kharmang valley','Rasheed Ahmed'),
];

const SEED_PLACES = [
  { id: 'place_gilgit', name: 'Gilgit', latitude: 35.9221, longitude: 74.3082 },
  { id: 'place_gahkuch', name: 'Gahkuch', latitude: 36.2067, longitude: 73.7643 },
  { id: 'place_karimabad', name: 'Karimabad', latitude: 36.3167, longitude: 74.6500 },
  { id: 'place_gulmit', name: 'Gulmit', latitude: 36.3300, longitude: 74.8500 },
  { id: 'place_skardu', name: 'Skardu', latitude: 35.2971, longitude: 75.6333 },
  { id: 'place_khaplu', name: 'Khaplu', latitude: 35.2167, longitude: 76.3333 },
  { id: 'place_nagar', name: 'Nagar', latitude: 36.2500, longitude: 74.8500 },
  { id: 'place_phander', name: 'Phander', latitude: 36.1600, longitude: 73.4400 },
  { id: 'place_astore', name: 'Astore', latitude: 35.3667, longitude: 74.8500 },
  { id: 'place_rama', name: 'Rama', latitude: 35.3400, longitude: 74.8200 },
  { id: 'place_aliabad', name: 'Aliabad', latitude: 36.2600, longitude: 74.7800 },
  { id: 'place_ishkoman', name: 'Ishkoman', latitude: 36.2500, longitude: 73.7000 },
];

const SEED_LSO_OFFICES = [
  { id: 'lso_1', name: 'Gilgit LSO Support Office', district: 'Gilgit', village: 'Gilgit', latitude: 35.9221, longitude: 74.3082, contact_person: 'Office Coord', contact_number: '+92 300 0000000', created_by: 'admin@akrsp.org', created_date: '2024-01-15' },
  { id: 'lso_2', name: 'Karimabad LSO Office', district: 'Hunza', village: 'Karimabad', latitude: 36.3167, longitude: 74.6500, contact_person: 'Hunza Office Lead', contact_number: '+92 333 1111111', created_by: 'admin@akrsp.org', created_date: '2024-01-16' },
  { id: 'lso_3', name: 'Skardu LSO Support Hub', district: 'Skardu', village: 'Skardu', latitude: 35.2971, longitude: 75.6333, contact_person: 'Skardu Local Lead', contact_number: '+92 344 2222222', created_by: 'admin@akrsp.org', created_date: '2024-01-17' },
];

const SEED_NOTIFS = [
  { id: 'n1', title: 'New project added', body: '"High-Efficiency Irrigation Network" created in Gilgit.', type: 'project', read: false, date: '2024-06-01T09:20:00' },
  { id: 'n2', title: 'Project updated', body: 'Aga Khan Higher Secondary School marked as Completed.', type: 'update', read: false, date: '2024-05-28T14:05:00' },
  { id: 'n3', title: 'Account created', body: 'GM Skardu account activated.', type: 'user', read: true, date: '2024-05-20T11:00:00' },
];

const SEED_CALENDAR = [
  { id: 'cal_1', project_id: 'seed_gilgit_irrigation', title: 'Irrigation Site Review', section: 'Projects Directory', type: 'review', date: '2026-08-05', district: 'Gilgit' },
  { id: 'cal_2', project_id: 'seed_school', title: 'School Completion Audit', section: 'CMS', type: 'cms', date: '2026-08-12', district: 'Gilgit' },
  { id: 'cal_3', project_id: 'seed_skardu_stab', title: 'Cold Desert Stabilisation Planning', section: 'Pipeline', type: 'milestone', date: '2026-08-18', district: 'Skardu' },
  { id: 'cal_4', project_id: 'seed_khaplu', title: 'Community Girls School Field Visit', section: 'Overview - Analytics', type: 'field_visit', date: '2026-08-20', district: 'Ghanche' },
  { id: 'cal_5', project_id: 'seed_gahkuch', title: 'Agriculture Investment Review', section: 'Projects Directory', type: 'review', date: '2026-08-26', district: 'Ghizer' },
];

// ---------- STORAGE ----------
function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function write(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function normalizeProjects(items = []) {
  const next = Array.isArray(items) ? [...items] : [];
  SEED_PROJECTS.forEach(seed => {
    const idx = next.findIndex(p => p.title === seed.title);
    if (idx >= 0) {
      next[idx] = {
        ...seed,
        ...next[idx],
        id: next[idx].id || seed.id,
        site_id: next[idx].site_id || seed.site_id,
        images: (next[idx].images && next[idx].images.length ? next[idx].images : seed.images),
        is_bridge_project: next[idx].is_bridge_project !== undefined ? next[idx].is_bridge_project : (seed.is_bridge_project || false),
        zones: (next[idx].zones && next[idx].zones.length ? next[idx].zones : (seed.zones || [])),
      };
    } else {
      next.push({ ...seed, id: uid(), site_id: seed.site_id || ('AKRSP-' + Math.floor(1000 + Math.random() * 9000)) });
    }
  });
  return next;
}


function readProjects() {
  const stored = read(KEYS.projects, SEED_PROJECTS);
  const normalized = normalizeProjects(stored);
  if (JSON.stringify(normalized) !== JSON.stringify(stored)) write(KEYS.projects, normalized);
  return normalized;
}

export function seedIfEmpty() {
  const projectsState = readProjects();
  if (!localStorage.getItem(KEYS.projects)) write(KEYS.projects, projectsState);
  if (!localStorage.getItem(KEYS.users)) write(KEYS.users, SEED_USERS);
  if (!localStorage.getItem(KEYS.notifs)) write(KEYS.notifs, SEED_NOTIFS);
  if (!localStorage.getItem(KEYS.stages)) write(KEYS.stages, ['identification','appraisal','approval','implementation','monitoring','completed']);
  if (!localStorage.getItem(KEYS.places)) write(KEYS.places, SEED_PLACES);
  if (!localStorage.getItem(KEYS.lso_offices)) write(KEYS.lso_offices, SEED_LSO_OFFICES);
  if (!localStorage.getItem(KEYS.calendar)) write(KEYS.calendar, SEED_CALENDAR);
}

seedIfEmpty();

// ---------- AUTH ----------
export const auth = {
  login(email, password) {
    const users = read(KEYS.users, SEED_USERS);
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error('Invalid email or password');
    if (u.status && u.status !== 'active') throw new Error('Account is inactive');
    const safe = { id: u.id, name: u.name, email: u.email, role: u.role, region: u.region, districts: u.districts || (u.role === 'admin' ? DISTRICTS.map(d => d.id) : []), avatar: u.avatar, status: u.status };
    write(KEYS.session, safe);
    return safe;
  },
  me() { return read(KEYS.session, null); },
  logout() { localStorage.removeItem(KEYS.session); },
  updateMe(data) {
    const session = read(KEYS.session, null);
    if (!session) return null;
    const users = read(KEYS.users, SEED_USERS);
    const idx = users.findIndex(u => u.id === session.id);
    if (idx >= 0) {
      const allowed = {};
      ['name','avatar','password','status'].forEach(k => { if (data[k] !== undefined) allowed[k] = data[k]; });
      users[idx] = { ...users[idx], ...allowed };
      write(KEYS.users, users);
    }
    const updated = { ...session, ...(['name','avatar'].reduce((a,k)=>{ if(data[k]!==undefined) a[k]=data[k]; return a; },{})) };
    write(KEYS.session, updated);
    return updated;
  },
  changePassword(oldPw, newPw) {
    const session = read(KEYS.session, null);
    const users = read(KEYS.users, SEED_USERS);
    const u = users.find(x => x.id === session.id);
    if (!u || u.password !== oldPw) throw new Error('Current password is incorrect');
    u.password = newPw; write(KEYS.users, users); return true;
  },
};

// ---------- REGION SCOPING ----------
export function allowedDistricts(user) {
  if (!user) return DISTRICTS.map(d => d.id);
  if (user.role === 'admin') return DISTRICTS.map(d => d.id);
  if (user.role === 'gm') {
    if (Array.isArray(user.districts) && user.districts.length) return [...new Set(user.districts)];
    if (user.region && REGIONS[user.region]?.districts) return REGIONS[user.region].districts;
  }
  return [];
}

export const places = {
  list() { return read(KEYS.places, SEED_PLACES); },
  search(query = '') {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const items = read(KEYS.places, SEED_PLACES);
    return items.filter(p => p.name.toLowerCase().includes(q));
  },
  getByName(name) {
    const items = read(KEYS.places, SEED_PLACES);
    const target = String(name || '').trim().toLowerCase();
    return items.find(p => p.name.toLowerCase() === target) || null;
  },
  create(data) {
    const items = read(KEYS.places, SEED_PLACES);
    const rec = { id: 'place_' + Math.random().toString(36).slice(2, 7), ...data };
    items.push(rec); write(KEYS.places, items); return rec;
  },
  update(id, data) {
    const items = read(KEYS.places, SEED_PLACES);
    const idx = items.findIndex(p => p.id === id);
    if (idx >= 0) { items[idx] = { ...items[idx], ...data }; write(KEYS.places, items); return items[idx]; }
    return null;
  },
};

export const lso_offices = {
  list(filter = {}, user = null) {
    let items = read(KEYS.lso_offices, SEED_LSO_OFFICES);
    if (user && user.role === 'gm') {
      const allowed = allowedDistricts(user);
      items = items.filter(o => allowed.includes(o.district));
    }
    return items.filter(o => {
      if (filter.district && filter.district !== 'all' && o.district !== filter.district) return false;
      if (filter.search && filter.search.trim()) {
        const q = filter.search.toLowerCase();
        if (!(o.name.toLowerCase().includes(q) || o.village.toLowerCase().includes(q) || o.district.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  },
  all(user = null) {
    let items = read(KEYS.lso_offices, SEED_LSO_OFFICES);
    if (user && user.role === 'gm') {
      const allowed = allowedDistricts(user);
      items = items.filter(o => allowed.includes(o.district));
    }
    return items;
  },
  get(id) {
    const items = read(KEYS.lso_offices, SEED_LSO_OFFICES);
    return items.find(o => o.id === id) || null;
  },
  create(data, user) {
    if (user && user.role === 'gm' && !allowedDistricts(user).includes(data.district)) {
      throw new Error('You can only create LSO offices in your assigned districts.');
    }
    const items = read(KEYS.lso_offices, SEED_LSO_OFFICES);
    const rec = { id: 'lso_' + Math.random().toString(36).slice(2, 8), created_by: user?.email || 'system', created_date: new Date().toISOString(), ...data };
    items.push(rec); write(KEYS.lso_offices, items); return rec;
  },
  update(id, data, user) {
    const items = read(KEYS.lso_offices, SEED_LSO_OFFICES);
    const idx = items.findIndex(o => o.id === id);
    if (idx < 0) throw new Error('LSO office not found');
    if (user && user.role === 'gm' && !allowedDistricts(user).includes(items[idx].district)) {
      throw new Error('Not permitted to edit this LSO office.');
    }
    items[idx] = { ...items[idx], ...data, updated_date: new Date().toISOString() };
    write(KEYS.lso_offices, items); return items[idx];
  },
  remove(id) {
    const items = read(KEYS.lso_offices, SEED_LSO_OFFICES).filter(o => o.id !== id);
    write(KEYS.lso_offices, items);
  },
};

// ---------- PROJECTS ----------
export const projects = {
  list(filter = {}, user = null) {
    let items = readProjects();
    if (user && user.role === 'gm') {
      const allowed = allowedDistricts(user);
      items = items.filter(p => allowed.includes(p.district));
    }
    return applyFilter(items, filter);
  },
  all(user = null) {
    let items = readProjects();
    if (user && user.role === 'gm') {
      const allowed = allowedDistricts(user);
      items = items.filter(p => allowed.includes(p.district));
    }
    return items;
  },
  get(id) {
    const items = readProjects();
    return items.find(p => p.id === id || p.site_id === id || p.slug === String(id).toLowerCase() || String(p.title).toLowerCase().replace(/[^a-z0-9]+/g, '-') === String(id).toLowerCase()) || null;
  },
  create(data, user) {
    if (user && user.role === 'gm' && !allowedDistricts(user).includes(data.district)) {
      throw new Error('You can only create projects in your assigned region.');
    }
    const items = read(KEYS.projects, SEED_PROJECTS);
    const now = new Date().toISOString();
    const rec = {
      id: uid(), site_id: data.site_id || ('AKRSP-' + Math.floor(1000+Math.random()*9000)),
      images: [], pipeline_stage: 'identification', created_by: user?.email || 'system',
      created_date: now, updated_date: now, ...data,
    };
    items.push(rec); write(KEYS.projects, items);
    addNotif('New project added', `"${rec.title}" created in ${rec.district}.`, 'project');
    return rec;
  },
  update(id, data, user) {
    const items = read(KEYS.projects, SEED_PROJECTS);
    const idx = items.findIndex(p => p.id === id);
    if (idx < 0) throw new Error('Project not found');
    if (user && user.role === 'gm' && !allowedDistricts(user).includes(items[idx].district)) {
      throw new Error('Not permitted to edit this project.');
    }
    items[idx] = { ...items[idx], ...data, updated_date: new Date().toISOString() };
    write(KEYS.projects, items);
    addNotif('Project updated', `"${items[idx].title}" was updated.`, 'update');
    return items[idx];
  },
  remove(id) {
    const items = readProjects().filter(p => p.id !== id);
    write(KEYS.projects, items);
  },
};

// ---------- USERS ----------
export const users = {
  list() { return read(KEYS.users, SEED_USERS); },
  create(data) {
    const items = read(KEYS.users, SEED_USERS);
    if (items.find(u => u.email.toLowerCase() === data.email.toLowerCase())) throw new Error('Email already registered');
    const rec = {
      id: 'u_' + Math.random().toString(36).slice(2,8),
      avatar: '',
      status: 'active',
      role: 'gm',
      districts: [],
      created_date: new Date().toISOString(),
      ...data,
    };
    if (rec.role === 'admin') rec.districts = DISTRICTS.map(d => d.id);
    if (rec.role === 'gm' && (!rec.districts || rec.districts.length === 0)) throw new Error('GM accounts require at least one district.');
    items.push(rec); write(KEYS.users, items);
    addNotif('Account created', `${rec.name} (${rec.role}) account created.`, 'user');
    return rec;
  },
  update(id, data) {
    const items = read(KEYS.users, SEED_USERS);
    const idx = items.findIndex(u => u.id === id);
    if (idx < 0) return null;
    const next = { ...items[idx], ...data };
    if (next.role === 'admin') next.districts = DISTRICTS.map(d => d.id);
    if (next.role === 'gm' && (!next.districts || next.districts.length === 0)) throw new Error('GM accounts require at least one district.');
    items[idx] = next;
    write(KEYS.users, items);
    return items[idx];
  },
  remove(id) {
    const items = read(KEYS.users, SEED_USERS).filter(u => u.id !== id);
    write(KEYS.users, items);
  },
};

// ---------- NOTIFICATIONS ----------
export const calendar = {
  list(user = null) {
    let events = read(KEYS.calendar, SEED_CALENDAR);
    if (user && user.role === 'gm') {
      const allowed = allowedDistricts(user);
      events = events.filter(e => allowed.includes(e.district));
    }
    return events;
  },
  all(user = null) {
    return this.list(user);
  },
  create(data, user) {
    const items = read(KEYS.calendar, SEED_CALENDAR);
    const rec = { id: 'cal_' + Math.random().toString(36).slice(2, 8), created_by: user?.email || 'system', created_date: new Date().toISOString(), ...data };
    items.push(rec); write(KEYS.calendar, items); return rec;
  },
  update(id, data, user) {
    const items = read(KEYS.calendar, SEED_CALENDAR);
    const idx = items.findIndex(e => e.id === id);
    if (idx < 0) throw new Error('Calendar event not found');
    items[idx] = { ...items[idx], ...data, updated_date: new Date().toISOString() };
    write(KEYS.calendar, items); return items[idx];
  },
  remove(id) {
    const items = read(KEYS.calendar, SEED_CALENDAR).filter(e => e.id !== id);
    write(KEYS.calendar, items);
  },
};

export const notifications = {
  list() {
    return read(KEYS.notifs, SEED_NOTIFS).sort((a,b) => new Date(b.date) - new Date(a.date));
  },
  unreadCount() { return this.list().filter(n => !n.read).length; },
  markRead(id) {
    const items = read(KEYS.notifs, SEED_NOTIFS);
    const n = items.find(x => x.id === id); if (n) n.read = true;
    write(KEYS.notifs, items); return items;
  },
  markAllRead() {
    const items = read(KEYS.notifs, SEED_NOTIFS).map(n => ({ ...n, read: true }));
    write(KEYS.notifs, items); return items;
  },
};
function addNotif(title, body, type) {
  const items = read(KEYS.notifs, SEED_NOTIFS);
  items.unshift({ id: 'n_' + Date.now(), title, body, type, read: false, date: new Date().toISOString() });
  write(KEYS.notifs, items.slice(0, 50));
}

// ---------- SHARED FILTER LOGIC ----------
export function applyFilter(items, f = {}) {
  return items.filter(p => {
    if (f.search && f.search.trim()) {
      const q = f.search.toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !p.village.toLowerCase().includes(q)) return false;
    }
    if (f.thematic && f.thematic !== 'all' && p.thematic_area !== f.thematic) return false;
    if (f.district && f.district !== 'all' && p.district !== f.district) return false;
    // Status selection is intentionally highlight-only on the map: it should not hide non-matching projects.
    if (f.year && f.year !== 'all' && String(p.year) !== String(f.year)) return false;
    return true;
  });
}

export const years = (user) => {
  const items = projects.all(user);
  return [...new Set(items.map(p => p.year))].sort((a,b) => b - a);
};