// CUI PORTAL — Advanced Edition
// Demo app. All data stays on the device.

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, Modal, Alert,
  BackHandler, StyleSheet, ActivityIndicator, RefreshControl, Dimensions
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ─────────────────────────────────────────────
// THEMES & CONSTANTS
// ─────────────────────────────────────────────
const THEMES = [
  { name: 'Forest', primary: '#4f7350', deep: '#2b412e', accent: '#7cb083' },
  { name: 'Teal', primary: '#0f6e68', deep: '#08423f', accent: '#2dd4bf' },
  { name: 'Ocean', primary: '#1d4e8f', deep: '#102f57', accent: '#60a5fa' },
  { name: 'Crimson', primary: '#7d2b33', deep: '#4c171d', accent: '#f87171' },
  { name: 'Indigo', primary: '#4b55c4', deep: '#0d1033', accent: '#a5b4fc' },
  { name: 'Amber', primary: '#a8762c', deep: '#17171a', accent: '#fbbf24' },
];

const SESSIONS = ['FA26','SP26','FA25','SP25','FA24','SP24','FA23','SP23','FA22','SP22','FA21'];
const PROGRAMS = ['BAF','BAI','BBA','BBD','BCE','BCS','BEE','BEN','BMD','BSE','BSM','PCE'];

const COURSES = [
  { code: 'CSC270', name: 'Database Systems', cr: 4, teacher: 'Shehzad Rizwan', color: '#3b82f6' },
  { code: 'MGT350', name: 'Human Resource Management', cr: 3, teacher: 'Ayesha Khan', color: '#0d9488' },
  { code: 'CSC303', name: 'Mobile Application Development', cr: 3, teacher: 'Imran Ali', color: '#8b5cf6' },
  { code: 'CSC410', name: 'Professional Practices', cr: 3, teacher: 'Sana Malik', color: '#ec4899' },
  { code: 'CSC456', name: 'Stochastic Processes', cr: 3, teacher: 'Dr. Farooq', color: '#f59e0b' },
  { code: 'CSC412', name: 'Visual Programming', cr: 3, teacher: 'Hassan Raza', color: '#10b981' },
];

const ATTENDANCE = {
  CSC270: [
    { title: 'Class attendance', present: 26, absent: 6 },
    { title: 'Lab attendance', present: 25, absent: 6 },
  ],
  MGT350: [{ title: 'Class attendance', present: 22, absent: 4 }],
  CSC303: [{ title: 'Class attendance', present: 28, absent: 2 }],
  CSC410: [{ title: 'Class attendance', present: 24, absent: 5 }],
  CSC456: [{ title: 'Class attendance', present: 19, absent: 8 }],
  CSC412: [{ title: 'Class attendance', present: 27, absent: 3 }],
};

const MARKS = {
  CSC270: {
    Quizzes: [
      { name: 'Quiz 1', obtained: 7, total: 15, date: '30 Sep' },
      { name: 'Quiz 2', obtained: 5.5, total: 20, date: '21 Oct' },
    ],
    Assignments: [
      { name: 'Assign 1', obtained: 10, total: 10, date: '02 Oct' },
      { name: 'Assign 2', obtained: 6, total: 10, date: '' },
    ],
    'Lab assignments': [
      { name: 'Lab Assign 1', obtained: 9, total: 10, date: '22 Sep' },
      { name: 'Lab Assign 2', obtained: 8, total: 10, date: '26 Oct' },
    ],
    'Midterm marks': [{ name: 'MidTerm', obtained: 11.5, total: 30, date: '10 Nov' }],
    'Lab midterm': [{ name: 'Midterm lab', obtained: 29, total: 50, date: '28 Oct' }],
  },
  MGT350: {
    Quizzes: [{ name: 'Quiz 1', obtained: 12, total: 15, date: '15 Oct' }],
    Assignments: [{ name: 'Case Study', obtained: 18, total: 20, date: '05 Nov' }],
    'Midterm marks': [{ name: 'MidTerm', obtained: 22, total: 30, date: '12 Nov' }],
  },
  CSC303: {
    Quizzes: [{ name: 'Quiz 1', obtained: 14, total: 15, date: '18 Oct' }],
    Assignments: [{ name: 'App Prototype', obtained: 28, total: 30, date: '01 Nov' }],
    'Midterm marks': [{ name: 'MidTerm', obtained: 25, total: 30, date: '14 Nov' }],
  },
};

const PAST_RESULTS = [
  { semester: 'Fall 2025', gpa: 3.42, credits: 17, courses: 5 },
  { semester: 'Spring 2025', gpa: 3.28, credits: 16, courses: 5 },
  { semester: 'Fall 2024', gpa: 3.55, credits: 18, courses: 6 },
  { semester: 'Spring 2024', gpa: 3.11, credits: 15, courses: 5 },
];

const FEES = {
  total: 185000,
  paid: 120000,
  due: 65000,
  dueDate: '25 Dec 2026',
  breakdown: [
    { item: 'Tuition Fee', amount: 140000 },
    { item: 'Lab Fee', amount: 18000 },
    { item: 'Library & Resources', amount: 12000 },
    { item: 'Student Services', amount: 15000 },
  ],
  history: [
    { id: 'TRX-9821', date: '12 Sep 2026', amount: 70000, method: 'Bank Transfer' },
    { id: 'TRX-8743', date: '05 Mar 2026', amount: 50000, method: 'Online' },
  ],
};

const MENU = [
  { key: 'Dashboard', icon: 'grid', color: '#3b82f6' },
  { key: 'Registration Card', icon: 'credit-card', color: '#0d9488' },
  { key: 'Student Card', icon: 'user-check', color: '#134e86' },
  { key: 'Fees', icon: 'dollar-sign', color: '#059669' },
  { key: 'Result Card', icon: 'award', color: '#9333ea' },
  { key: 'Profile', icon: 'user', color: '#0284c7' },
  { key: 'CGPA Forecast', icon: 'trending-up', color: '#e11d48' },
  { key: 'Notifications', icon: 'bell', color: '#f59e0b' },
  { key: 'Timetable', icon: 'calendar', color: '#0891b2' },
  { key: 'Survey', icon: 'clipboard', color: '#db2777' },
  { key: 'Clearance', icon: 'shield', color: '#16a34a' },
  { key: 'Logout', icon: 'log-out', color: '#dc2626' },
];

const TABS = [
  'Overview', 'Attendance', 'Marks Summary', 'Assignments',
  'Quizzes', 'Lecture Contents', 'Course Information'
];

const NOTIFICATIONS = [
  { id: 1, title: 'Midterm Results Uploaded', body: 'CSC270 Midterm marks are now available.', time: '2h ago', read: false },
  { id: 2, title: 'Fee Challan Generated', body: 'Your remaining fee of Rs 65,000 is due by 25 Dec.', time: '1d ago', read: false },
  { id: 3, title: 'Class Cancelled', body: 'CSC456 lecture on 15 Dec has been cancelled.', time: '2d ago', read: true },
  { id: 4, title: 'New Assignment', body: 'CSC303 – App Prototype deadline extended to 20 Dec.', time: '3d ago', read: true },
];

const TIMETABLE = [
  { day: 'Monday', slots: [
    { time: '09:00 - 10:30', course: 'CSC270', room: 'Lab-3' },
    { time: '11:00 - 12:30', course: 'CSC303', room: 'C-204' },
  ]},
  { day: 'Tuesday', slots: [
    { time: '09:00 - 10:30', course: 'MGT350', room: 'A-101' },
    { time: '14:00 - 15:30', course: 'CSC412', room: 'Lab-1' },
  ]},
  { day: 'Wednesday', slots: [
    { time: '10:00 - 11:30', course: 'CSC410', room: 'B-302' },
    { time: '12:00 - 13:30', course: 'CSC456', room: 'C-110' },
  ]},
  { day: 'Thursday', slots: [
    { time: '09:00 - 10:30', course: 'CSC270', room: 'Lab-3' },
    { time: '11:00 - 12:30', course: 'CSC303', room: 'C-204' },
  ]},
  { day: 'Friday', slots: [
    { time: '09:00 - 10:30', course: 'MGT350', room: 'A-101' },
    { time: '14:00 - 16:00', course: 'CSC412 Lab', room: 'Lab-1' },
  ]},
];

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
const hash = (s) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, s);
const getUsers = async () => JSON.parse((await AsyncStorage.getItem('users')) || '{}');

const pct = (got, total) => total ? Math.round((got / total) * 100) : 0;
const attPct = (p, a) => Math.round((p / (p + a || 1)) * 100);

const colorForPct = (p) => {
  if (p >= 80) return '#16a34a';
  if (p >= 70) return '#ca8a04';
  return '#dc2626';
};

const formatRs = (n) => `Rs ${n.toLocaleString('en-PK')}`;

// ─────────────────────────────────────────────
// CONTEXT
// ─────────────────────────────────────────────
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

// ─────────────────────────────────────────────
// REUSABLE UI
// ─────────────────────────────────────────────
const Button = ({ title, color, onPress, outline, disabled, icon }) => (
  <Pressable
    style={[
      s.button,
      outline ? { borderWidth: 2, borderColor: color, backgroundColor: 'transparent' } : { backgroundColor: color },
      disabled && { opacity: 0.5 }
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {icon && <Feather name={icon} size={18} color={outline ? color : '#fff'} />}
      <Text style={[s.buttonText, outline && { color }]}>{title}</Text>
    </View>
  </Pressable>
);

const Field = ({ label, ...p }) => (
  <View style={{ marginBottom: 4 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput style={s.input} placeholderTextColor="#8a968c" {...p} />
  </View>
);

const Chips = ({ items, value, onChange, color }) => (
  <View style={s.wrap}>
    {items.map((i) => (
      <Pressable
        key={i}
        onPress={() => onChange(i)}
        style={[s.chip, value === i && { backgroundColor: color }]}
      >
        <Text style={value === i ? s.white : s.dark}>{i}</Text>
      </Pressable>
    ))}
  </View>
);

const Card = ({ title, color, children, right, noPad }) => (
  <View style={s.card}>
    {title ? (
      <View style={[s.cardHead, { backgroundColor: color, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <Text style={s.cardHeadText}>{title}</Text>
        {right}
      </View>
    ) : null}
    <View style={noPad ? {} : { padding: 16 }}>{children}</View>
  </View>
);

const Row = ({ k, v, bold }) => (
  <View style={s.row}>
    <Text style={s.muted}>{k}</Text>
    <Text style={[s.value, bold && { fontWeight: '700' }]}>{v}</Text>
  </View>
);

const StatCard = ({ label, value, sub, color, icon }) => (
  <View style={[s.statCard, { borderLeftColor: color }]}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <View style={{ flex: 1 }}>
        <Text style={s.statLabel}>{label}</Text>
        <Text style={[s.statValue, { color }]}>{value}</Text>
        {sub ? <Text style={s.muted}>{sub}</Text> : null}
      </View>
      <View style={[s.statIcon, { backgroundColor: color + '22' }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
    </View>
  </View>
);

const ProgressBar = ({ pct, color, height = 10 }) => (
  <View style={[s.progressTrack, { height }]}>
    <View style={{ width: `${Math.min(100, pct)}%`, backgroundColor: color, height: '100%', borderRadius: 99 }} />
  </View>
);

const Empty = ({ text }) => (
  <View style={{ padding: 32, alignItems: 'center' }}>
    <Feather name="inbox" size={40} color="#94a3b8" />
    <Text style={[s.muted, { marginTop: 12, textAlign: 'center' }]}>{text}</Text>
  </View>
);

// ─────────────────────────────────────────────
// AUTH SCREEN
// ─────────────────────────────────────────────
function Auth() {
  const { login, theme } = useApp();
  const c = theme.primary;
  const [signup, setSignup] = useState(false);
  const [mode, setMode] = useState('Type it');
  const [reg, setReg] = useState('');
  const [pick, setPick] = useState({ session: 'FA22', program: 'BSE', roll: '' });
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const id = mode === 'Type it'
      ? reg.trim().toUpperCase()
      : `${pick.session}-${pick.program}-${pick.roll.padStart(3, '0')}`;

    if (!/^(FA|SP)\d{2}-[A-Z]{3}-\d{3}$/.test(id) || id.endsWith('000')) {
      return setError('Enter a registration number like FA22-BCS-059.');
    }

    setLoading(true);
    setError('');
    try {
      const users = await getUsers();
      const h = await hash(id + pass);

      if (signup) {
        if (!name.trim()) return setError('Enter your full name.');
        if (pass.length < 8) return setError('Use at least 8 characters for the password.');
        if (pass !== confirm) return setError('The passwords don’t match.');
        if (users[id]) return setError('This account already exists. Sign in instead.');
        users[id] = { name: name.trim(), hash: h, createdAt: Date.now() };
        await AsyncStorage.setItem('users', JSON.stringify(users));
      } else if (users[id]?.hash !== h) {
        return setError('Wrong registration number or password.');
      }

      await login({ id, name: users[id].name });
    } catch {
      setError('Couldn’t access storage. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <View style={[s.logoCircle, { backgroundColor: c }]}>
          <Feather name="book-open" size={32} color="#fff" />
        </View>
        <Text style={s.title}>{signup ? 'Create Account' : 'CUI PORTAL'}</Text>
        <Text style={[s.muted, { textAlign: 'center' }]}>
          Demo app · Data stays on this device only
        </Text>
      </View>

      {signup && <Field label="Full name" value={name} onChangeText={setName} autoCapitalize="words" />}

      <Text style={s.label}>Registration number</Text>
      <Chips items={['Type it', 'Pick from list']} value={mode} onChange={setMode} color={c} />

      {mode === 'Type it' ? (
        <TextInput
          style={s.input}
          placeholder="FA22-BCS-059"
          placeholderTextColor="#8a968c"
          autoCapitalize="characters"
          value={reg}
          onChangeText={setReg}
        />
      ) : (
        <View>
          <Chips items={SESSIONS} value={pick.session} color={c}
            onChange={(session) => setPick({ ...pick, session })} />
          <Chips items={PROGRAMS} value={pick.program} color={c}
            onChange={(program) => setPick({ ...pick, program })} />
          <Field
            label="Roll number"
            keyboardType="number-pad"
            maxLength={3}
            value={pick.roll}
            onChangeText={(roll) => setPick({ ...pick, roll })}
          />
        </View>
      )}

      <Field label="Password" secureTextEntry={!show} value={pass} onChangeText={setPass} />
      {signup && (
        <Field label="Confirm password" secureTextEntry={!show} value={confirm} onChangeText={setConfirm} />
      )}

      <Pressable onPress={() => setShow(!show)}>
        <Text style={[s.link, { color: c }]}>{show ? 'Hide password' : 'Show password'}</Text>
      </Pressable>

      {!!error && <Text style={s.error}>{error}</Text>}

      <Button
        title={loading ? 'Please wait…' : (signup ? 'Create account' : 'Sign in')}
        color={c}
        onPress={submit}
        disabled={loading}
      />

      <Pressable onPress={() => { setSignup(!signup); setError(''); }}>
        <Text style={[s.link, { color: c, textAlign: 'center', marginTop: 8 }]}>
          {signup ? 'Already have an account? Sign in' : 'New here? Create account'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

// ─────────────────────────────────────────────
// COURSE VIEW
// ─────────────────────────────────────────────
function CourseView({ course }) {
  const { theme } = useApp();
  const color = theme.primary;
  const [tab, setTab] = useState('Overview');

  const att = ATTENDANCE[course.code] || [];
  const marks = MARKS[course.code] || {};

  const overallAtt = useMemo(() => {
    if (!att.length) return null;
    const p = att.reduce((s, a) => s + a.present, 0);
    const a = att.reduce((s, a) => s + a.absent, 0);
    return attPct(p, a);
  }, [att]);

  let body = null;

  if (tab === 'Overview') {
    body = (
      <>
        <Card title="Course at a glance" color={color}>
          <Row k="Code" v={course.code} />
          <Row k="Credit hours" v={course.cr} />
          <Row k="Instructor" v={course.teacher || '—'} />
          {overallAtt !== null && (
            <>
              <Row k="Overall attendance" v={`${overallAtt}%`} bold />
              <ProgressBar pct={overallAtt} color={colorForPct(overallAtt)} />
            </>
          )}
        </Card>
        {att.length > 0 && (
          <Card title="Quick attendance" color={color}>
            {att.map((a) => {
              const p = attPct(a.present, a.absent);
              return (
                <View key={a.title} style={{ marginBottom: 12 }}>
                  <View style={s.between}>
                    <Text style={s.value}>{a.title}</Text>
                    <Text style={{ color: colorForPct(p), fontWeight: '700' }}>{p}%</Text>
                  </View>
                  <ProgressBar pct={p} color={colorForPct(p)} height={8} />
                </View>
              );
            })}
          </Card>
        )}
      </>
    );
  } else if (tab === 'Attendance') {
    body = att.length ? att.map((a) => {
      const p = attPct(a.present, a.absent);
      return (
        <Card key={a.title} title={`${a.title}: ${p}%`} color={color}>
          <View style={s.bar}>
            <View style={{ flex: a.present, backgroundColor: '#16a34a' }} />
            <View style={{ flex: a.absent, backgroundColor: '#dc2626' }} />
          </View>
          <Row k="Classes recorded" v={a.present + a.absent} />
          <Row k="Present" v={a.present} />
          <Row k="Absent" v={a.absent} />
          <Text style={[s.muted, { marginTop: 8 }]}>
            {p >= 75 ? 'You are safe above 75%.' : `You need better attendance to stay above 75%.`}
          </Text>
        </Card>
      );
    }) : <Empty text="No attendance data for this course yet." />;
  } else if (['Marks Summary', 'Quizzes', 'Assignments'].includes(tab)) {
    const groups = tab === 'Marks Summary'
      ? Object.keys(marks)
      : tab === 'Quizzes' ? ['Quizzes'] : ['Assignments', 'Lab assignments'];

    const available = groups.filter((g) => marks[g]);
    body = available.length ? available.map((g) => (
      <Card key={g} title={g} color={color}>
        {marks[g].map((m) => {
          const percentage = pct(m.obtained, m.total);
          return (
            <View key={m.name} style={{ marginBottom: 14 }}>
              <View style={s.between}>
                <Text style={s.value}>{m.date ? `${m.name} (${m.date})` : m.name}</Text>
                <Text style={{ fontWeight: '700', color: colorForPct(percentage) }}>
                  {m.obtained} / {m.total}
                </Text>
              </View>
              <ProgressBar pct={percentage} color={colorForPct(percentage)} height={6} />
            </View>
          );
        })}
      </Card>
    )) : <Empty text="No marks available for this section yet." />;
  } else if (tab === 'Lecture Contents' || tab === 'Course Information') {
    body = (
      <Card title={tab} color={color}>
        <Empty text="Content will appear here when the instructor uploads it." />
      </Card>
    );
  } else {
    body = <Empty text="Nothing here yet." />;
  }

  return (
    <>
      <View style={{ marginBottom: 8 }}>
        <Text style={s.title}>{course.name}</Text>
        <Text style={s.muted}>
          {course.code} · {course.cr} cr{course.teacher ? ` · ${course.teacher}` : ''}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {TABS.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[s.chip, tab === t && { backgroundColor: color }]}
            >
              <Text style={tab === t ? s.white : s.dark}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {body}
    </>
  );
}

// ─────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────
function Dashboard({ onSelectCourse }) {
  const { theme, user } = useApp();
  const color = theme.primary;
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = COURSES.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase())
  );

  const overallAtt = useMemo(() => {
    let p = 0, a = 0;
    Object.values(ATTENDANCE).forEach((list) =>
      list.forEach((x) => { p += x.present; a += x.absent; })
    );
    return attPct(p, a);
  }, []);

  const currentCGPA = 3.34; // demo
  const totalCredits = COURSES.reduce((s, c) => s + c.cr, 0);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <ScrollView
      contentContainerStyle={s.page}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[color]} />}
    >
      <Text style={s.greeting}>Welcome back,</Text>
      <Text style={[s.title, { marginBottom: 4 }]}>{user.name.split(' ')[0]} 👋</Text>
      <Text style={s.muted}>{user.id} · Fall 2026</Text>

      <View style={s.statsGrid}>
        <StatCard label="CGPA" value={currentCGPA.toFixed(2)} sub="Current" color="#8b5cf6" icon="award" />
        <StatCard label="Attendance" value={`${overallAtt}%`} sub="Overall" color={colorForPct(overallAtt)} icon="check-circle" />
        <StatCard label="Credits" value={totalCredits} sub="This semester" color="#0ea5e9" icon="book" />
        <StatCard label="Fees Due" value={formatRs(FEES.due)} sub={`Due ${FEES.dueDate}`} color="#ef4444" icon="alert-circle" />
      </View>

      <Card title={`Registered courses (${COURSES.length})`} color={color}>
        <TextInput
          style={[s.input, { marginBottom: 12 }]}
          placeholder="Search courses…"
          placeholderTextColor="#8a968c"
          value={search}
          onChangeText={setSearch}
        />
        <Button
          title="Mark live attendance"
          color={color}
          icon="radio"
          onPress={() => Alert.alert('Live Attendance', 'No live class is running right now.')}
        />
        {filtered.map((x) => {
          const att = ATTENDANCE[x.code];
          const p = att ? attPct(
            att.reduce((s, a) => s + a.present, 0),
            att.reduce((s, a) => s + a.absent, 0)
          ) : null;
          return (
            <Pressable key={x.code} style={s.courseRow} onPress={() => onSelectCourse(x)}>
              <View style={[s.courseDot, { backgroundColor: x.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.value}>{x.name}</Text>
                <Text style={s.muted}>{x.code} · {x.teacher}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.value}>{x.cr} cr</Text>
                {p !== null && (
                  <Text style={{ fontSize: 12, color: colorForPct(p), fontWeight: '600' }}>{p}%</Text>
                )}
              </View>
              <Feather name="chevron-right" size={18} color="#94a3b8" style={{ marginLeft: 6 }} />
            </Pressable>
          );
        })}
        {filtered.length === 0 && <Empty text="No courses match your search." />}
      </Card>
    </ScrollView>
  );
}

function FeesPage() {
  const { theme } = useApp();
  const color = theme.primary;
  const paidPct = Math.round((FEES.paid / FEES.total) * 100);

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Fees</Text>
      <Text style={s.muted}>Fall 2026 semester</Text>

      <Card title="Payment Status" color={color}>
        <View style={s.between}>
          <Text style={s.muted}>Paid</Text>
          <Text style={[s.value, { color: '#16a34a' }]}>{formatRs(FEES.paid)}</Text>
        </View>
        <View style={s.between}>
          <Text style={s.muted}>Remaining</Text>
          <Text style={[s.value, { color: '#dc2626' }]}>{formatRs(FEES.due)}</Text>
        </View>
        <ProgressBar pct={paidPct} color={color} height={12} />
        <Text style={[s.muted, { marginTop: 8 }]}>{paidPct}% paid · Due by {FEES.dueDate}</Text>
        <View style={{ marginTop: 16 }}>
          <Button
            title="Pay Remaining Fee"
            color={color}
            icon="credit-card"
            onPress={() =>
              Alert.alert(
                'Simulate Payment',
                `Pay ${formatRs(FEES.due)}?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Pay', onPress: () => Alert.alert('Success', 'Payment recorded (demo only).') },
                ]
              )
            }
          />
        </View>
      </Card>

      <Card title="Fee Breakdown" color={color}>
        {FEES.breakdown.map((b) => (
          <Row key={b.item} k={b.item} v={formatRs(b.amount)} />
        ))}
        <View style={[s.row, { borderBottomWidth: 0 }]}>
          <Text style={[s.value, { fontWeight: '700' }]}>Total</Text>
          <Text style={[s.value, { fontWeight: '700' }]}>{formatRs(FEES.total)}</Text>
        </View>
      </Card>

      <Card title="Payment History" color={color}>
        {FEES.history.map((h) => (
          <View key={h.id} style={s.row}>
            <View>
              <Text style={s.value}>{h.id}</Text>
              <Text style={s.muted}>{h.date} · {h.method}</Text>
            </View>
            <Text style={[s.value, { color: '#16a34a' }]}>{formatRs(h.amount)}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

function ResultCardPage() {
  const { theme } = useApp();
  const color = theme.primary;
  const cgpa = useMemo(() => {
    const totalPts = PAST_RESULTS.reduce((s, r) => s + r.gpa * r.credits, 0);
    const totalCr = PAST_RESULTS.reduce((s, r) => s + r.credits, 0);
    return (totalPts / totalCr).toFixed(2);
  }, []);

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Result Card</Text>
      <Text style={s.muted}>Academic transcript (demo)</Text>

      <Card title="Cumulative CGPA" color={color}>
        <Text style={{ fontSize: 42, fontWeight: '800', color, textAlign: 'center' }}>{cgpa}</Text>
        <Text style={[s.muted, { textAlign: 'center' }]}>
          Across {PAST_RESULTS.reduce((s, r) => s + r.credits, 0)} credit hours
        </Text>
      </Card>

      {PAST_RESULTS.map((r) => (
        <Card key={r.semester} title={r.semester} color={color}>
          <Row k="GPA" v={r.gpa.toFixed(2)} bold />
          <Row k="Credits" v={r.credits} />
          <Row k="Courses" v={r.courses} />
        </Card>
      ))}
    </ScrollView>
  );
}

function CGPAForecast() {
  const { theme } = useApp();
  const color = theme.primary;
  const [grades, setGrades] = useState(
    COURSES.reduce((acc, c) => ({ ...acc, [c.code]: 'B' }), {})
  );

  const gradePoints = { 'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, 'C-': 1.7, D: 1.0, F: 0 };

  const forecast = useMemo(() => {
    let pts = 0, cr = 0;
    COURSES.forEach((c) => {
      pts += (gradePoints[grades[c.code]] || 0) * c.cr;
      cr += c.cr;
    });
    const semGpa = cr ? pts / cr : 0;

    // Combine with past
    const pastPts = PAST_RESULTS.reduce((s, r) => s + r.gpa * r.credits, 0);
    const pastCr = PAST_RESULTS.reduce((s, r) => s + r.credits, 0);
    const newCgpa = (pastPts + pts) / (pastCr + cr);

    return { semGpa, newCgpa };
  }, [grades]);

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>CGPA Forecast</Text>
      <Text style={s.muted}>What-if calculator for current semester</Text>

      <Card title="Projected Results" color={color}>
        <View style={s.between}>
          <View>
            <Text style={s.muted}>Semester GPA</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color }}>{forecast.semGpa.toFixed(2)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.muted}>New CGPA</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color }}>{forecast.newCgpa.toFixed(2)}</Text>
          </View>
        </View>
      </Card>

      {COURSES.map((c) => (
        <Card key={c.code} title={`${c.code} · ${c.cr} cr`} color={color}>
          <Text style={[s.muted, { marginBottom: 8 }]}>{c.name}</Text>
          <View style={s.wrap}>
            {Object.keys(gradePoints).map((g) => (
              <Pressable
                key={g}
                onPress={() => setGrades({ ...grades, [c.code]: g })}
                style={[
                  s.gradeChip,
                  grades[c.code] === g && { backgroundColor: color }
                ]}
              >
                <Text style={grades[c.code] === g ? s.white : s.dark}>{g}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

function ProfilePage() {
  const { theme, user, updateProfile } = useApp();
  const color = theme.primary;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState('+92 300 1234567');
  const [email, setEmail] = useState(`${user.id.toLowerCase()}@student.edu.pk`);

  const save = () => {
    updateProfile({ name: name.trim() });
    setEditing(false);
    Alert.alert('Saved', 'Profile updated (local only).');
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Profile</Text>

      <View style={{ alignItems: 'center', marginVertical: 16 }}>
        <View style={[s.avatar, { backgroundColor: color }]}>
          <Text style={{ fontSize: 36, color: '#fff', fontWeight: '700' }}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[s.value, { fontSize: 20, marginTop: 8 }]}>{user.name}</Text>
        <Text style={s.muted}>{user.id}</Text>
      </View>

      <Card title="Personal Information" color={color}
        right={
          <Pressable onPress={() => editing ? save() : setEditing(true)}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>{editing ? 'Save' : 'Edit'}</Text>
          </Pressable>
        }
      >
        {editing ? (
          <>
            <Field label="Full name" value={name} onChangeText={setName} />
            <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
          </>
        ) : (
          <>
            <Row k="Name" v={user.name} />
            <Row k="Registration" v={user.id} />
            <Row k="Phone" v={phone} />
            <Row k="Email" v={email} />
            <Row k="Program" v={user.id.split('-')[1]} />
            <Row k="Session" v={user.id.split('-')[0]} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

function StudentCardPage() {
  const { theme, user } = useApp();
  const color = theme.primary;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Student Card</Text>
      <View style={[s.idCard, { borderColor: color }]}>
        <View style={[s.idHeader, { backgroundColor: color }]}>
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>UNIVERSITY STUDENT ID</Text>
        </View>
        <View style={{ padding: 20, alignItems: 'center' }}>
          <View style={[s.avatar, { backgroundColor: color, width: 80, height: 80, borderRadius: 40 }]}>
            <Text style={{ fontSize: 32, color: '#fff', fontWeight: '700' }}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <Text style={[s.value, { fontSize: 20, marginTop: 12 }]}>{user.name}</Text>
          <Text style={s.muted}>{user.id}</Text>
          <View style={{ marginTop: 16, width: '100%' }}>
            <Row k="Program" v={user.id.split('-')[1]} />
            <Row k="Session" v={user.id.split('-')[0]} />
            <Row k="Status" v="Active" />
          </View>
          <View style={[s.qrMock, { marginTop: 20 }]}>
            <Feather name="maximize" size={48} color="#94a3b8" />
            <Text style={[s.muted, { fontSize: 11, marginTop: 4 }]}>QR Code (demo)</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function RegistrationCardPage() {
  const { theme, user } = useApp();
  const color = theme.primary;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Registration Card</Text>
      <Text style={s.muted}>Fall 2026 · Registered courses</Text>

      <Card title={user.name} color={color}>
        <Row k="Registration No." v={user.id} />
        <Row k="Semester" v="Fall 2026" />
        <Row k="Total Credits" v={COURSES.reduce((s, c) => s + c.cr, 0)} />
      </Card>

      <Card title="Course List" color={color}>
        {COURSES.map((c) => (
          <Row key={c.code} k={`${c.code} – ${c.name}`} v={`${c.cr} cr`} />
        ))}
      </Card>
    </ScrollView>
  );
}

function NotificationsPage() {
  const { theme } = useApp();
  const color = theme.primary;
  const [items, setItems] = useState(NOTIFICATIONS);

  const markRead = (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Notifications</Text>
      {items.map((n) => (
        <Pressable key={n.id} onPress={() => markRead(n.id)}>
          <Card color={n.read ? '#64748b' : color}>
            <View style={s.between}>
              <Text style={[s.value, !n.read && { fontWeight: '700' }]}>{n.title}</Text>
              {!n.read && <View style={[s.badge, { backgroundColor: color }]} />}
            </View>
            <Text style={[s.muted, { marginTop: 4 }]}>{n.body}</Text>
            <Text style={[s.muted, { fontSize: 12, marginTop: 6 }]}>{n.time}</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function TimetablePage() {
  const { theme } = useApp();
  const color = theme.primary;
  const today = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()];

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Timetable</Text>
      <Text style={s.muted}>Fall 2026 weekly schedule</Text>

      {TIMETABLE.map((d) => (
        <Card
          key={d.day}
          title={d.day}
          color={d.day === today ? color : '#64748b'}
          right={d.day === today ? <Text style={{ color: '#fff', fontWeight: '600' }}>Today</Text> : null}
        >
          {d.slots.map((slot, i) => (
            <View key={i} style={[s.row, { alignItems: 'flex-start' }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.value}>{slot.course}</Text>
                <Text style={s.muted}>{slot.room}</Text>
              </View>
              <Text style={s.muted}>{slot.time}</Text>
            </View>
          ))}
        </Card>
      ))}
    </ScrollView>
  );
}

function PlaceholderPage({ title }) {
  const { theme } = useApp();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>{title}</Text>
      <Card title={title} color={theme.primary}>
        <Empty text="This section is ready for real data integration." />
      </Card>
    </ScrollView>
  );
}

// ─────────────────────────────────────────────
// MAIN PORTAL
// ─────────────────────────────────────────────
function Portal() {
  const { user, logout, theme, setThemeIndex, themeIndex } = useApp();
  const [page, setPage] = useState('Dashboard');
  const [course, setCourse] = useState(null);
  const [menu, setMenu] = useState(false);
  const color = theme.primary;
  const deep = theme.deep;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (course) { setCourse(null); return true; }
      if (page !== 'Dashboard') { setPage('Dashboard'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [course, page]);

  const go = (item) => {
    setMenu(false);
    if (item === 'Logout') {
      Alert.alert('Logout', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]);
      return;
    }
    setPage(item);
    setCourse(null);
  };

  let body;
  if (course) {
    body = <CourseView course={course} />;
  } else {
    switch (page) {
      case 'Dashboard':
        body = <Dashboard onSelectCourse={setCourse} />;
        break;
      case 'Fees':
        body = <FeesPage />;
        break;
      case 'Result Card':
        body = <ResultCardPage />;
        break;
      case 'CGPA Forecast':
        body = <CGPAForecast />;
        break;
      case 'Profile':
        body = <ProfilePage />;
        break;
      case 'Student Card':
        body = <StudentCardPage />;
        break;
      case 'Registration Card':
        body = <RegistrationCardPage />;
        break;
      case 'Notifications':
        body = <NotificationsPage />;
        break;
      case 'Timetable':
        body = <TimetablePage />;
        break;
      default:
        body = <PlaceholderPage title={page} />;
    }
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={{ backgroundColor: deep, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 }}>
        <View style={s.between}>
          <Text style={[s.white, s.brand]}>CUI PORTAL</Text>
          <Pressable onPress={() => setMenu(true)} hitSlop={12}>
            <Feather name="menu" size={24} color="#fff" />
          </Pressable>
        </View>
        <Text style={[s.white, { marginVertical: 8, opacity: 0.9 }]}>
          {course ? course.code : page}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {THEMES.map((t, i) => (
            <Pressable
              key={t.name}
              accessibilityLabel={`Theme ${t.name}`}
              onPress={() => setThemeIndex(i)}
              style={[
                s.dot,
                { backgroundColor: t.primary, borderWidth: i === themeIndex ? 3 : 0 }
              ]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={course || page === 'Dashboard' ? {} : s.page}
        style={{ flex: 1 }}
      >
        {course || page === 'Dashboard' ? body : body}
      </ScrollView>

      {/* Side Menu */}
      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={s.shade} onPress={() => setMenu(false)}>
          <ScrollView
            style={[s.drawer, { backgroundColor: color }]}
            contentContainerStyle={{ padding: 16, paddingTop: 48 }}
          >
            <View style={[s.between, s.menuHead]}>
              <Text style={[s.white, s.menuTitle]}>Menu</Text>
              <Pressable accessibilityLabel="Close menu" onPress={() => setMenu(false)} style={s.close}>
                <Feather name="x" size={22} color="#fff" />
              </Pressable>
            </View>

            {MENU.map((m) => (
              <Pressable
                key={m.key}
                onPress={() => go(m.key)}
                style={[s.menuItem, page === m.key && !course && s.menuActive]}
              >
                <View style={[s.icon, { backgroundColor: m.color }]}>
                  <Feather name={m.icon} size={16} color="#fff" />
                </View>
                <Text style={page === m.key && !course ? s.value : [s.white, { fontWeight: '600' }]}>
                  {m.key}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─────────────────────────────────────────────
// ROOT
// ─────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [themeIndex, setThemeIndex] = useState(0);
  const [booting, setBooting] = useState(true);
  const theme = THEMES[themeIndex];

  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('themeIndex');
        if (savedTheme !== null) setThemeIndex(Number(savedTheme));
        const savedUser = await AsyncStorage.getItem('session');
        if (savedUser) setUser(JSON.parse(savedUser));
      } catch {}
      setBooting(false);
    })();
  }, []);

  const login = async (u) => {
    setUser(u);
    await AsyncStorage.setItem('session', JSON.stringify(u));
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('session');
  };

  const updateProfile = async (patch) => {
    const next = { ...user, ...patch };
    setUser(next);
    await AsyncStorage.setItem('session', JSON.stringify(next));
  };

  const changeTheme = async (i) => {
    setThemeIndex(i);
    await AsyncStorage.setItem('themeIndex', String(i));
  };

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fdfdf8' }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        updateProfile,
        theme,
        themeIndex,
        setThemeIndex: changeTheme,
      }}
    >
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f8faf9' }}>
          {user ? <Portal /> : <Auth />}
        </SafeAreaView>
      </SafeAreaProvider>
    </AppContext.Provider>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const s = StyleSheet.create({
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '700', color: '#1e2b22' },
  greeting: { fontSize: 16, color: '#66736a' },
  label: { fontSize: 15, fontWeight: '600', color: '#1e2b22', marginVertical: 6 },
  input: {
    borderWidth: 1, borderColor: '#cfd6cf', borderRadius: 14,
    padding: 14, fontSize: 16, color: '#1e2b22', backgroundColor: '#fff'
  },
  button: { borderRadius: 14, padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  link: { fontWeight: '600', paddingVertical: 6 },
  error: { color: '#b3261e', marginVertical: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 6 },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#e9eee7' },
  gradeChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#e9eee7', minWidth: 42, alignItems: 'center' },
  white: { color: '#fff' },
  dark: { color: '#1e2b22' },
  muted: { color: '#66736a', fontSize: 14 },
  value: { color: '#1e2b22', fontWeight: '600', fontSize: 15 },
  card: {
    borderRadius: 16, overflow: 'hidden', borderWidth: 1,
    borderColor: '#e2e8e0', backgroundColor: '#fff', marginBottom: 4
  },
  cardHead: { padding: 14 },
  cardHeadText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eef2eb'
  },
  bar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 17, fontWeight: '700' },
  dot: { width: 26, height: 26, borderRadius: 13, borderColor: '#fff' },
  shade: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'flex-end' },
  drawer: { width: '82%', maxWidth: 320 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 14 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  menuHead: { alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  menuTitle: { fontSize: 22, fontWeight: '700' },
  close: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.15)' },
  menuActive: { backgroundColor: '#fff' },
  logoCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 8 },
  statCard: {
    width: (width - 50) / 2, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, borderLeftWidth: 4, borderWidth: 1, borderColor: '#e2e8e0'
  },
  statLabel: { fontSize: 12, color: '#66736a', fontWeight: '600' },
  statValue: { fontSize: 20, fontWeight: '800', marginVertical: 2 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { backgroundColor: '#e2e8e0', borderRadius: 99, overflow: 'hidden', marginTop: 6 },
  courseRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    borderBottomWidth: 1, borderColor: '#eef2eb', gap: 10
  },
  courseDot: { width: 10, height: 10, borderRadius: 5 },
  avatar: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center' },
  idCard: { borderRadius: 16, borderWidth: 2, overflow: 'hidden', backgroundColor: '#fff', marginTop: 12 },
  idHeader: { padding: 14, alignItems: 'center' },
  qrMock: { width: 100, height: 100, borderWidth: 1, borderColor: '#e2e8e0', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 10, height: 10, borderRadius: 5 },
});
