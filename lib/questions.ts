export type Question = {
  id: string;
  dars: number;
  type: "single-choice" | "true-false" | "fill";
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
};

/**
 * Bank soal akan diisi dari PDF resmi القرآن الكريم — المستوى الرابع.
 * Jangan menambahkan soal buatan umum: seluruh 50 soal harus bersumber
 * dari materi Dars 1–15 yang diberikan pengguna.
 */
export const questions: Question[] = [];
