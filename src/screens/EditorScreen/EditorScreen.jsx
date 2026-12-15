import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { getTrackConfig } from '../../data/careerTracks';
import { createItemId } from '../../data/sampleData';
import { pickAndCropSquarePhoto } from '../../utils/photoPicker';
import { createStyles } from './EditorScreen.styles';

const STEPS = [
  { id: 0, title: '1. Profile & Summary' },
  { id: 1, title: '2. Experience & Projects' },
  { id: 2, title: '3. Education & Certifications' },
  { id: 3, title: '4. Skills & Languages' },
  { id: 4, title: '5. Custom & References' },
];

export default function EditorScreen({
  theme,
  profile,
  onChangeData,
  onChangeHiddenSections,
  onNotify,
}) {
  const styles = createStyles(theme);
  const [step, setStep] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [skillDraft, setSkillDraft] = useState('');

  const data = profile.data;
  const hidden = profile.hiddenSections || [];
  const track = getTrackConfig(profile.trackId);

  const isHidden = (key) => hidden.includes(key);
  const toggleVisibility = (key) => {
    const next = isHidden(key)
      ? hidden.filter((k) => k !== key)
      : [...hidden, key];
    onChangeHiddenSections(next);
  };

  const updatePersonal = (field, value) => {
    onChangeData({
      ...data,
      personal: { ...data.personal, [field]: value },
    });
  };

  const updateListItem = (listKey, idx, field, value) => {
    const next = (data[listKey] || []).map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    onChangeData({ ...data, [listKey]: next });
  };

  const addListItem = (listKey, blankItem) => {
    onChangeData({
      ...data,
      [listKey]: [...(data[listKey] || []), { id: createItemId(listKey), ...blankItem }],
    });
  };

  const removeListItem = (listKey, idx) => {
    onChangeData({
      ...data,
      [listKey]: (data[listKey] || []).filter((_, i) => i !== idx),
    });
  };

  const handlePickPhoto = async () => {
    try {
      const dataUrl = await pickAndCropSquarePhoto();
      if (dataUrl) {
        onChangeData({
          ...data,
          personal: { ...data.personal, photo: dataUrl, showPhoto: true },
        });
        onNotify?.('1×1 square photo saved offline.');
      }
    } catch (err) {
      onNotify?.(err?.message || 'Could not select photo.', 'error');
    }
  };

  const handleAddSkill = () => {
    const parts = skillDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const existing = new Set((data.skills || []).map((s) => s.toLowerCase()));
    const fresh = parts.filter((p) => !existing.has(p.toLowerCase()));
    if (fresh.length > 0) {
      onChangeData({ ...data, skills: [...(data.skills || []), ...fresh] });
    }
    setSkillDraft('');
  };

  const renderVisToggle = (sectionKey) => (
    <Pressable style={styles.visBtn} onPress={() => toggleVisibility(sectionKey)}>
      {isHidden(sectionKey) ? (
        <EyeOff size={13} color={theme.inkMuted} />
      ) : (
        <Eye size={13} color={theme.ink} />
      )}
      <Text style={styles.visBtnText}>{isHidden(sectionKey) ? 'Hidden' : 'Visible'}</Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Clean 5-Step Dropdown Bar */}
      <View style={styles.stepHeader}>
        <Pressable
          style={styles.stepSelectorBtn}
          onPress={() => setMenuOpen((v) => !v)}
        >
          <Text style={styles.stepSelectorText}>{STEPS[step].title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.stepCount}>{step + 1} / 5</Text>
            <ChevronDown size={16} color={theme.inkMuted} />
          </View>
        </Pressable>

        {menuOpen && (
          <View style={styles.stepMenu}>
            {STEPS.map((s) => {
              const active = s.id === step;
              return (
                <Pressable
                  key={s.id}
                  style={[styles.stepMenuItem, active && styles.stepMenuItemActive]}
                  onPress={() => {
                    setStep(s.id);
                    setMenuOpen(false);
                  }}
                >
                  <Text style={[styles.stepMenuText, active && styles.stepMenuTextActive]}>
                    {s.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 0: PROFILE & SUMMARY */}
        {step === 0 && (
          <>
            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Personal Information</Text>
              </View>

              {/* 1x1 Square Box Photo */}
              <View style={styles.photoRow}>
                <View style={styles.photoBox}>
                  {data.personal.photo ? (
                    <Image source={{ uri: data.personal.photo }} style={styles.photoImg} />
                  ) : (
                    <Camera size={22} color={theme.inkMuted} />
                  )}
                </View>
                <View style={styles.photoControls}>
                  <View style={styles.photoBtns}>
                    <Pressable style={styles.smallBtn} onPress={handlePickPhoto}>
                      <Camera size={13} color={theme.ink} />
                      <Text style={styles.smallBtnText}>
                        {data.personal.photo ? 'Change 1×1 Photo' : 'Add 1×1 Photo'}
                      </Text>
                    </Pressable>
                    {Boolean(data.personal.photo) && (
                      <Pressable
                        style={styles.delBtn}
                        onPress={() =>
                          onChangeData({
                            ...data,
                            personal: { ...data.personal, photo: '', showPhoto: false },
                          })
                        }
                      >
                        <Trash2 size={14} color={theme.danger} />
                      </Pressable>
                    )}
                  </View>
                  <View style={styles.photoSwitchRow}>
                    <Text style={styles.photoSwitchLabel}>Show 1×1 box photo on CV</Text>
                    <Switch
                      value={Boolean(data.personal.showPhoto)}
                      onValueChange={(v) => updatePersonal('showPhoto', v)}
                      trackColor={{ false: theme.borderStrong, true: theme.primaryBg }}
                      thumbColor={
                        data.personal.showPhoto ? theme.primaryText : theme.inkMuted
                      }
                    />
                  </View>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={data.personal.fullName}
                  onChangeText={(v) => updatePersonal('fullName', v)}
                  placeholder={track.placeholders?.fullName || 'Your Full Name'}
                  placeholderTextColor={theme.inkPlaceholder}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Job Title / Headline</Text>
                <TextInput
                  style={styles.input}
                  value={data.personal.jobTitle}
                  onChangeText={(v) => updatePersonal('jobTitle', v)}
                  placeholder={track.placeholders?.jobTitle || 'Target Role'}
                  placeholderTextColor={theme.inkPlaceholder}
                />
              </View>

              <View style={styles.row2}>
                <View style={[styles.fieldGroup, styles.half]}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    value={data.personal.email}
                    onChangeText={(v) => updatePersonal('email', v)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="you@example.com"
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                </View>
                <View style={[styles.fieldGroup, styles.half]}>
                  <Text style={styles.label}>Phone</Text>
                  <TextInput
                    style={styles.input}
                    value={data.personal.phone}
                    onChangeText={(v) => updatePersonal('phone', v)}
                    keyboardType="phone-pad"
                    placeholder="+63 9XX XXX XXXX"
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={data.personal.location}
                  onChangeText={(v) => updatePersonal('location', v)}
                  placeholder="City, Country"
                  placeholderTextColor={theme.inkPlaceholder}
                />
              </View>

              <View style={styles.row2}>
                <View style={[styles.fieldGroup, styles.half]}>
                  <Text style={styles.label}>LinkedIn (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={data.personal.linkedin}
                    onChangeText={(v) => updatePersonal('linkedin', v)}
                    autoCapitalize="none"
                    placeholder="linkedin.com/in/..."
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                </View>
                <View style={[styles.fieldGroup, styles.half]}>
                  <Text style={styles.label}>GitHub / Portfolio</Text>
                  <TextInput
                    style={styles.input}
                    value={data.personal.website}
                    onChangeText={(v) => updatePersonal('website', v)}
                    autoCapitalize="none"
                    placeholder="github.com/..."
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Professional Summary</Text>
                {renderVisToggle('summary')}
              </View>
              <TextInput
                style={[styles.input, styles.textarea]}
                multiline
                value={data.personal.summary}
                onChangeText={(v) => updatePersonal('summary', v)}
                placeholder={track.placeholders?.summary || 'Write a concise 2-3 sentence summary...'}
                placeholderTextColor={theme.inkPlaceholder}
              />
            </View>
          </>
        )}

        {/* STEP 1: EXPERIENCE & PROJECTS */}
        {step === 1 && (
          <>
            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Work Experience</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('experience')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('experience', {
                        role: '',
                        company: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        description: '',
                      })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.experience || []).length === 0 ? (
                <Text style={styles.emptyText}>No experience added yet. Tap Add above.</Text>
              ) : (
                data.experience.map((item, idx) => (
                  <View key={item.id || idx} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemBadge}>EXPERIENCE #{idx + 1}</Text>
                      <Pressable
                        style={styles.delBtn}
                        onPress={() => removeListItem('experience', idx)}
                      >
                        <Trash2 size={14} color={theme.danger} />
                      </Pressable>
                    </View>
                    <TextInput
                      style={styles.input}
                      value={item.role}
                      onChangeText={(v) => updateListItem('experience', idx, 'role', v)}
                      placeholder={track.placeholders?.expRole || 'Job Title / Role'}
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <View style={styles.row2}>
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.company}
                        onChangeText={(v) => updateListItem('experience', idx, 'company', v)}
                        placeholder={track.placeholders?.expCompany || 'Company'}
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.location}
                        onChangeText={(v) => updateListItem('experience', idx, 'location', v)}
                        placeholder="Location"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                    </View>
                    <View style={styles.row2}>
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.startDate}
                        onChangeText={(v) => updateListItem('experience', idx, 'startDate', v)}
                        placeholder="Start (e.g. Jan 2024)"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.endDate}
                        onChangeText={(v) => updateListItem('experience', idx, 'endDate', v)}
                        placeholder="End (e.g. Present)"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                    </View>
                    <TextInput
                      style={[styles.input, styles.textarea]}
                      multiline
                      value={item.description}
                      onChangeText={(v) => updateListItem('experience', idx, 'description', v)}
                      placeholder={'- Key achievement 1\n- Key achievement 2'}
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                ))
              )}
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>
                  {track.placeholders?.projectLabel || 'Projects'}
                </Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('projects')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('projects', { name: '', description: '' })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.projects || []).length === 0 ? (
                <Text style={styles.emptyText}>No projects added yet.</Text>
              ) : (
                data.projects.map((item, idx) => (
                  <View key={item.id || idx} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemBadge}>PROJECT #{idx + 1}</Text>
                      <Pressable
                        style={styles.delBtn}
                        onPress={() => removeListItem('projects', idx)}
                      >
                        <Trash2 size={14} color={theme.danger} />
                      </Pressable>
                    </View>
                    <TextInput
                      style={styles.input}
                      value={item.name}
                      onChangeText={(v) => updateListItem('projects', idx, 'name', v)}
                      placeholder={track.placeholders?.projectName || 'Project Name'}
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <TextInput
                      style={[styles.input, styles.textarea]}
                      multiline
                      value={item.description}
                      onChangeText={(v) => updateListItem('projects', idx, 'description', v)}
                      placeholder={'- What you built and the measurable impact'}
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                ))
              )}
            </View>
          </>
        )}

        {/* STEP 2: EDUCATION & CERTIFICATIONS */}
        {step === 2 && (
          <>
            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Education</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('education')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('education', {
                        school: '',
                        degree: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        description: '',
                      })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.education || []).length === 0 ? (
                <Text style={styles.emptyText}>No education entries yet.</Text>
              ) : (
                data.education.map((item, idx) => (
                  <View key={item.id || idx} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemBadge}>EDUCATION #{idx + 1}</Text>
                      <Pressable
                        style={styles.delBtn}
                        onPress={() => removeListItem('education', idx)}
                      >
                        <Trash2 size={14} color={theme.danger} />
                      </Pressable>
                    </View>
                    <TextInput
                      style={styles.input}
                      value={item.school}
                      onChangeText={(v) => updateListItem('education', idx, 'school', v)}
                      placeholder="School / University"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <TextInput
                      style={styles.input}
                      value={item.degree}
                      onChangeText={(v) => updateListItem('education', idx, 'degree', v)}
                      placeholder="Degree / Course"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <View style={styles.row2}>
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.startDate}
                        onChangeText={(v) => updateListItem('education', idx, 'startDate', v)}
                        placeholder="Start Year"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.endDate}
                        onChangeText={(v) => updateListItem('education', idx, 'endDate', v)}
                        placeholder="End Year"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={item.description}
                      onChangeText={(v) => updateListItem('education', idx, 'description', v)}
                      placeholder="Honors, GPA, or relevant coursework"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                ))
              )}
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Certifications</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('certifications')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('certifications', { name: '', issuer: '', date: '' })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.certifications || []).length === 0 ? (
                <Text style={styles.emptyText}>No certifications added yet.</Text>
              ) : (
                data.certifications.map((item, idx) => (
                  <View key={item.id || idx} style={styles.itemCard}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemBadge}>CERT #{idx + 1}</Text>
                      <Pressable
                        style={styles.delBtn}
                        onPress={() => removeListItem('certifications', idx)}
                      >
                        <Trash2 size={14} color={theme.danger} />
                      </Pressable>
                    </View>
                    <TextInput
                      style={styles.input}
                      value={item.name}
                      onChangeText={(v) => updateListItem('certifications', idx, 'name', v)}
                      placeholder="Certification Name"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <View style={styles.row2}>
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.issuer}
                        onChangeText={(v) => updateListItem('certifications', idx, 'issuer', v)}
                        placeholder="Issuer (e.g. Cisco)"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                      <TextInput
                        style={[styles.input, styles.half]}
                        value={item.date}
                        onChangeText={(v) => updateListItem('certifications', idx, 'date', v)}
                        placeholder="Year (e.g. 2026)"
                        placeholderTextColor={theme.inkPlaceholder}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>
          </>
        )}

        {/* STEP 3: SKILLS & LANGUAGES */}
        {step === 3 && (
          <>
            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Skills & Competencies</Text>
                {renderVisToggle('skills')}
              </View>

              <View style={styles.skillInputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={skillDraft}
                  onChangeText={setSkillDraft}
                  placeholder="Type skill(s), comma-separated"
                  placeholderTextColor={theme.inkPlaceholder}
                  onSubmitEditing={handleAddSkill}
                />
                <Pressable style={styles.addBtn} onPress={handleAddSkill}>
                  <Plus size={14} color={theme.primaryText} />
                  <Text style={styles.addBtnText}>Add</Text>
                </Pressable>
              </View>

              <View style={styles.skillList}>
                {(data.skills || []).map((skill, idx) => (
                  <View key={`${skill}-${idx}`} style={styles.skillTag}>
                    <Text style={styles.skillTagText}>{skill}</Text>
                    <Pressable onPress={() => removeListItem('skills', idx)}>
                      <X size={13} color={theme.inkMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Languages</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('languages')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('languages', { language: '', proficiency: '' })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.languages || []).map((item, idx) => (
                <View key={item.id || idx} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemBadge}>LANGUAGE #{idx + 1}</Text>
                    <Pressable
                      style={styles.delBtn}
                      onPress={() => removeListItem('languages', idx)}
                    >
                      <Trash2 size={14} color={theme.danger} />
                    </Pressable>
                  </View>
                  <View style={styles.row2}>
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.language}
                      onChangeText={(v) => updateListItem('languages', idx, 'language', v)}
                      placeholder="Language"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.proficiency}
                      onChangeText={(v) => updateListItem('languages', idx, 'proficiency', v)}
                      placeholder="Proficiency"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* STEP 4: CUSTOM & REFERENCES */}
        {step === 4 && (
          <>
            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Custom Section</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('custom')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      onChangeData({
                        ...data,
                        customSection: {
                          ...data.customSection,
                          items: [
                            ...(data.customSection?.items || []),
                            { id: createItemId('custom'), title: '', subtitle: '', date: '', description: '' },
                          ],
                        },
                      })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              <TextInput
                style={styles.input}
                value={data.customSection?.title || ''}
                onChangeText={(v) =>
                  onChangeData({
                    ...data,
                    customSection: { ...data.customSection, title: v },
                  })
                }
                placeholder="Section Heading (e.g. Awards & Organizations)"
                placeholderTextColor={theme.inkPlaceholder}
              />

              {(data.customSection?.items || []).map((item, idx) => (
                <View key={item.id || idx} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemBadge}>ITEM #{idx + 1}</Text>
                    <Pressable
                      style={styles.delBtn}
                      onPress={() =>
                        onChangeData({
                          ...data,
                          customSection: {
                            ...data.customSection,
                            items: data.customSection.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={14} color={theme.danger} />
                    </Pressable>
                  </View>
                  <TextInput
                    style={styles.input}
                    value={item.title}
                    onChangeText={(v) => {
                      const items = data.customSection.items.map((it, i) =>
                        i === idx ? { ...it, title: v } : it
                      );
                      onChangeData({ ...data, customSection: { ...data.customSection, items } });
                    }}
                    placeholder="Title"
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                  <View style={styles.row2}>
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.subtitle}
                      onChangeText={(v) => {
                        const items = data.customSection.items.map((it, i) =>
                          i === idx ? { ...it, subtitle: v } : it
                        );
                        onChangeData({ ...data, customSection: { ...data.customSection, items } });
                      }}
                      placeholder="Organization / Subtitle"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.date}
                      onChangeText={(v) => {
                        const items = data.customSection.items.map((it, i) =>
                          i === idx ? { ...it, date: v } : it
                        );
                        onChangeData({ ...data, customSection: { ...data.customSection, items } });
                      }}
                      placeholder="Year"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionTop}>
                <Text style={styles.sectionHeading}>Character References</Text>
                <View style={styles.sectionTopRight}>
                  {renderVisToggle('references')}
                  <Pressable
                    style={styles.addBtn}
                    onPress={() =>
                      addListItem('references', {
                        name: '',
                        role: '',
                        company: '',
                        contact: '',
                      })
                    }
                  >
                    <Plus size={13} color={theme.primaryText} />
                    <Text style={styles.addBtnText}>Add</Text>
                  </Pressable>
                </View>
              </View>

              {(data.references || []).map((item, idx) => (
                <View key={item.id || idx} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemBadge}>REFERENCE #{idx + 1}</Text>
                    <Pressable
                      style={styles.delBtn}
                      onPress={() => removeListItem('references', idx)}
                    >
                      <Trash2 size={14} color={theme.danger} />
                    </Pressable>
                  </View>
                  <TextInput
                    style={styles.input}
                    value={item.name}
                    onChangeText={(v) => updateListItem('references', idx, 'name', v)}
                    placeholder="Full Name"
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                  <View style={styles.row2}>
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.role}
                      onChangeText={(v) => updateListItem('references', idx, 'role', v)}
                      placeholder="Position / Role"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                    <TextInput
                      style={[styles.input, styles.half]}
                      value={item.company}
                      onChangeText={(v) => updateListItem('references', idx, 'company', v)}
                      placeholder="Company / School"
                      placeholderTextColor={theme.inkPlaceholder}
                    />
                  </View>
                  <TextInput
                    style={styles.input}
                    value={item.contact}
                    onChangeText={(v) => updateListItem('references', idx, 'contact', v)}
                    placeholder="Email or Phone"
                    placeholderTextColor={theme.inkPlaceholder}
                  />
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Prev / Next Step Footer */}
      <View style={styles.stepFooter}>
        <Pressable
          style={[styles.navBtn, step === 0 && styles.navBtnDisabled]}
          disabled={step === 0}
          onPress={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ChevronLeft size={16} color={theme.ink} />
          <Text style={styles.navBtnText}>Previous</Text>
        </Pressable>
        <Pressable
          style={[
            styles.navBtn,
            styles.navBtnPrimary,
            step === STEPS.length - 1 && styles.navBtnDisabled,
          ]}
          disabled={step === STEPS.length - 1}
          onPress={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
        >
          <Text style={[styles.navBtnText, styles.navBtnTextPrimary]}>Next Step</Text>
          <ChevronRight size={16} color={theme.primaryText} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
