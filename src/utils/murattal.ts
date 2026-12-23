export type QariId = 'minshawi-anak' | 'husary-muallim' | 'alafasy';

export interface QariConfig {
  id: QariId;
  shortLabel: string;
  fullName: string;
  description: string;
}

export const QARI_LIST: QariConfig[] = [
  {
    id: 'minshawi-anak',
    shortLabel: 'Suara Anak',
    fullName: 'Al-Minshawi & Anak-Anak',
    description: 'Guru membaca lalu suara anak menirukan',
  },
  {
    id: 'husary-muallim',
    shortLabel: 'Imam Lambat',
    fullName: 'Syekh Al-Husary (Muallim)',
    description: 'Bacaan tenang dan jelas untuk belajar',
  },
  {
    id: 'alafasy',
    shortLabel: 'Imam Al-Afasy',
    fullName: 'Misyari Rasyid Al-Afasy',
    description: 'Tilawah merdu surat lengkap',
  },
];

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getAyahAudioUrl(qari: QariId, surahNumber: number, ayatNumber: number): string {
  const s = pad3(surahNumber);
  const a = pad3(ayatNumber);
  if (qari === 'minshawi-anak') {
    return `https://everyayah.com/data/Minshawy_Teacher_128kbps/${s}${a}.mp3`;
  }
  if (qari === 'husary-muallim') {
    return `https://everyayah.com/data/Husary_Muallim_128kbps/${s}${a}.mp3`;
  }
  return `https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/${s}${a}.mp3`;
}

export function getBasmalahAudioUrl(qari: QariId): string {
  if (qari === 'minshawi-anak') {
    return 'https://everyayah.com/data/Minshawy_Teacher_128kbps/001001.mp3';
  }
  if (qari === 'husary-muallim') {
    return 'https://everyayah.com/data/Husary_Muallim_128kbps/001001.mp3';
  }
  return 'https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/001001.mp3';
}

export interface FullSurahTrack {
  label: string;
  url: string;
  ayatNumber: number; // 0 = Basmalah
}

export function getFullSurahPlaylist(
  qari: QariId,
  surahNumber: number,
  ayatCount: number
): FullSurahTrack[] {
  // For Misyari Al-Afasy, EQuran.id serves a single continuous full-surah MP3 (already includes Basmalah)
  if (qari === 'alafasy') {
    return [
      {
        label: 'Surat Lengkap (Basmalah – Akhir)',
        url: `https://cdn.equran.id/audio-full/Misyari-Rasyid-Al-Afasi/${pad3(surahNumber)}.mp3`,
        ayatNumber: 0,
      },
    ];
  }

  // For Muallim reciters (Al-Minshawi with children & Al-Husary Muallim), play Basmalah then Ayat 1..N back-to-back
  const tracks: FullSurahTrack[] = [
    {
      label: 'Basmalah',
      url: getBasmalahAudioUrl(qari),
      ayatNumber: 0,
    },
  ];
  for (let i = 1; i <= ayatCount; i += 1) {
    tracks.push({
      label: `Ayat ${i} dari ${ayatCount}`,
      url: getAyahAudioUrl(qari, surahNumber, i),
      ayatNumber: i,
    });
  }
  return tracks;
}
