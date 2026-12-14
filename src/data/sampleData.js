import { ALL_SECTIONS, getTrackConfig } from './careerTracks';

export const PROFILES_STORAGE_KEY = 'md_cv_studio_mobile_profiles_v2';
export const ACTIVE_PROFILE_KEY = 'md_cv_studio_mobile_active_v2';
export const THEME_STORAGE_KEY = 'md_cv_studio_mobile_theme_v1';

export const emptyCVData = {
  personal: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    summary: '',
    photo: '',
    showPhoto: false,
  },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  customSection: {
    title: 'Awards & Organizations',
    items: [],
  },
  references: [],
};

export function createItemId(prefix = 'item') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeCVData(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const rawCustom =
    data.customSection && typeof data.customSection === 'object'
      ? data.customSection
      : {};
  return {
    personal: { ...emptyCVData.personal, ...(data.personal || {}) },
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    skills: Array.isArray(data.skills) ? data.skills : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
    languages: Array.isArray(data.languages) ? data.languages : [],
    customSection: {
      title:
        typeof rawCustom.title === 'string' && rawCustom.title.trim()
          ? rawCustom.title
          : 'Awards & Organizations',
      items: Array.isArray(rawCustom.items) ? rawCustom.items : [],
    },
    references: Array.isArray(data.references) ? data.references : [],
  };
}

export function normalizeSectionOrder(order) {
  const valid = Array.isArray(order)
    ? order.filter((s) => ALL_SECTIONS.includes(s))
    : [];
  const missing = ALL_SECTIONS.filter((s) => !valid.includes(s));
  return [...valid, ...missing];
}

export function createProfileFromTrack(
  trackId,
  { useSample = true, customName } = {}
) {
  const track = getTrackConfig(trackId);
  const id = createItemId('cv');
  const baseData = useSample
    ? normalizeCVData(JSON.parse(JSON.stringify(track.sampleData)))
    : normalizeCVData({
        ...emptyCVData,
        personal: {
          ...emptyCVData.personal,
          showPhoto: track.defaultShowPhoto,
        },
      });

  return {
    id,
    name: customName || `${track.shortName} CV`,
    trackId: track.id,
    template: track.defaultTemplate,
    themeColor: '#0f172a',
    font: track.defaultFont,
    density: 'normal',
    sectionOrder: normalizeSectionOrder(track.defaultSectionOrder),
    hiddenSections: [...track.defaultHiddenSections],
    updatedAt: Date.now(),
    data: baseData,
  };
}

export function normalizeProfile(raw) {
  const track = getTrackConfig(raw?.trackId);
  return {
    id: raw?.id || createItemId('cv'),
    name: raw?.name || `${track.shortName} CV`,
    trackId: track.id,
    template: raw?.template || track.defaultTemplate,
    themeColor: '#0f172a',
    font: raw?.font || track.defaultFont,
    density: raw?.density || 'normal',
    sectionOrder: normalizeSectionOrder(
      raw?.sectionOrder || track.defaultSectionOrder
    ),
    hiddenSections: Array.isArray(raw?.hiddenSections)
      ? raw.hiddenSections
      : [...track.defaultHiddenSections],
    updatedAt: raw?.updatedAt || Date.now(),
    data: normalizeCVData(raw?.data),
  };
}
