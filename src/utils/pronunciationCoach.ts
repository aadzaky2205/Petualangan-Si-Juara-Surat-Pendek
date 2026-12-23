import { normalizeArabic } from './arabicAudio';

export interface WordCorrection {
  targetWord: string;
  matched: boolean;
  tip: string;
}

export interface PronunciationAnalysis {
  overallLevel: 'very-close' | 'almost' | 'keep-trying';
  headline: string;
  summary: string;
  wordResults: WordCorrection[];
  soundTips: string[];
}

// Common child-friendly phonetic confusion pairs (used to give gentle targeted sound tips!)
function toSoftPhoneticKey(word: string): string {
  return normalizeArabic(word)
    .replace(/ع/g, 'ا')
    .replace(/ح/g, 'ه')
    .replace(/ص/g, 'س')
    .replace(/ض/g, 'د')
    .replace(/ط/g, 'ت')
    .replace(/ظ/g, 'ذ')
    .replace(/ز/g, 'ذ')
    .replace(/ق/g, 'ك')
    .replace(/ث/g, 'س');
}

function getLetterTipsForWord(arabicWord: string): string[] {
  const tips: string[] = [];
  if (arabicWord.includes('ح')) {
    tips.push('Huruf ح (ḥā’) diucapkan bersih dari tengah tenggorokan, bukan "h" ringan.');
  }
  if (arabicWord.includes('ع')) {
    tips.push('Huruf ع (‘ain) ditekan lembut dari tengah tenggorokan, beda dengan "a" biasa.');
  }
  if (arabicWord.includes('ص')) {
    tips.push('Huruf ص (ṣād) berbunyi tebal, lidah sedikit naik dan bibir agak membulat.');
  }
  if (arabicWord.includes('ض')) {
    tips.push('Huruf ض (ḍād) berbunyi tebal dari tepi lidah.');
  }
  if (arabicWord.includes('ط')) {
    tips.push('Huruf ط (ṭā’) diucapkan tebal, beda dengan ت (tā’) yang tipis.');
  }
  if (arabicWord.includes('ق')) {
    tips.push('Huruf ق (qāf) keluar dari pangkal lidah belakang, terdengar lebih dalam daripada ك.');
  }
  if (arabicWord.includes('ث')) {
    tips.push('Huruf ث (ṡā’) diucapkan dengan ujung lidah menyentuh sedikit gigi seri atas.');
  }
  if (arabicWord.includes('ذ')) {
    tips.push('Huruf ذ (żāl) diucapkan lembut dengan ujung lidah menyentuh gigi seri atas.');
  }
  if (arabicWord.includes('خ')) {
    tips.push('Huruf خ (khā’) terdengar lembut agak berdesir dari pangkal tenggorokan atas.');
  }
  if (arabicWord.includes('غ')) {
    tips.push('Huruf غ (ghain) terdengar lembut dari tenggorokan atas.');
  }
  if (arabicWord.includes('\u0651')) {
    tips.push('Perhatikan tanda tasydid (ـّ): tahan bunyi huruf gandanya sekitar 1 ketukan lebih mantap.');
  }
  if (arabicWord.includes('\u0670') || arabicWord.includes('ا') || arabicWord.includes('وْ') || arabicWord.includes('يْ')) {
    tips.push('Perhatikan bacaan panjang (mad): jangan dibaca terburu-buru.');
  }
  return tips;
}

export function getDefaultSoundTips(targetArabic: string): string[] {
  const tips = getLetterTipsForWord(targetArabic);
  if (tips.length === 0) {
    return [
      'Ucapkan setiap huruf dengan jelas dan tenang sesuai harakatnya.',
      'Dengarkan contoh audio lalu samakan panjang-pendek bacaanmu.',
    ];
  }
  return Array.from(new Set(tips)).slice(0, 3);
}

export function analyzePronunciation(
  targetArabic: string,
  recognizedArabic: string
): PronunciationAnalysis {
  const cleanWords = targetArabic
    .replace(/[\u06D6-\u06ED\u08D3-\u08FF،؟!.,]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const spokenNorm = normalizeArabic(recognizedArabic);
  const spokenWords = spokenNorm.split(/\s+/).filter(Boolean);
  const spokenSoftWords = spokenWords.map((w) => toSoftPhoneticKey(w));

  const wordResults: WordCorrection[] = cleanWords.map((rawWord) => {
    const normWord = normalizeArabic(rawWord);
    const softWord = toSoftPhoneticKey(rawWord);

    const exactHit =
      spokenWords.some((sw) => sw === normWord || sw.includes(normWord) || normWord.includes(sw));
    const softHit =
      !exactHit &&
      spokenSoftWords.some((sw) => sw === softWord || (softWord.length >= 2 && sw.includes(softWord)));

    const wordTips = getLetterTipsForWord(rawWord);
    if (exactHit) {
      return {
        targetWord: rawWord,
        matched: true,
        tip: 'Bunyi kata ini sudah tertangkap sangat mirip!',
      };
    }

    if (softHit) {
      return {
        targetWord: rawWord,
        matched: false,
        tip:
          wordTips[0] ??
          'Hampir tepat! Dengarkan sekali lagi agar bunyi hurufnya makin jelas.',
      };
    }

    return {
      targetWord: rawWord,
      matched: false,
      tip:
        wordTips[0] ??
        'Yuk klik kata ini untuk mendengar bunyi yang benar, lalu tirukan pelan-pelan.',
    };
  });

  const matchedCount = wordResults.filter((w) => w.matched).length;
  const totalCount = Math.max(1, wordResults.length);
  const tips = getDefaultSoundTips(targetArabic);

  if (matchedCount === totalCount) {
    return {
      overallLevel: 'very-close',
      headline: 'Wah, Hampir Semua Bunyi Terdengar Sangat Mirip!',
      summary:
        'Keren sekali! Tetap periksa panjang-pendek dan makhraj bersama contoh audio, guru, atau orang tua ya.',
      wordResults,
      soundTips: tips,
    };
  }

  if (matchedCount > 0) {
    return {
      overallLevel: 'almost',
      headline: 'Hebat! Sebagian Bunyi Sudah Pas, Ayo Rapikan yang Lain!',
      summary:
        'Tekan kata berwarna oranye di bawah untuk mendengar koreksi bunyinya, lalu coba ucapkan lagi.',
      wordResults,
      soundTips: tips,
    };
  }

  return {
    overallLevel: 'keep-trying',
    headline: 'Keren Sudah Berani Mencoba! Yuk Dengarkan Koreksi Bunyinya',
    summary:
      'Kadang mikrofon menangkap suara berbeda. Bandingkan rekamanmu dengan contoh audio di bawah, lalu coba pelan-pelan!',
    wordResults,
    soundTips: tips,
  };
}
