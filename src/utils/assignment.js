import { supabase } from '../lib/supabaseClient';

const hashStringToInt = (str) => {
  // djb2 (stable, fast, good enough for even split)
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
};

export async function pickAlternatingPsychometricianId({ patientId }) {
  const { data: roleRows, error: roleError } = await supabase
    .from('user_roles')
    .select('user_id')
    .eq('role', 'psychometrician');

  if (roleError) throw roleError;

  const psychometricianIds = (roleRows || [])
    .map((r) => r.user_id)
    .filter(Boolean);

  if (psychometricianIds.length === 0) return null;

  // Stable ordering so the "alternation" is consistent
  const ordered = [...psychometricianIds].sort((a, b) => String(a).localeCompare(String(b)));

  // For 2 psychometricians this alternates evenly (hash parity).
  // For N psychometricians this distributes evenly-ish via modulo.
  const key = patientId ? String(patientId) : 'unknown-patient';
  const idx = hashStringToInt(key) % ordered.length;
  return ordered[idx] ?? null;
}

