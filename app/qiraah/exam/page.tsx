"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
type Participant={name:string;className:string;qism:string};
const KEY="latihansoal-qiraah-draft-v1";
const wordBank=["جَدِيرٌ","يَكْفُلَانِ","تَوَرَّطَ","أَنْفَةٌ","نَتَلَمَّسُ","أَجْنِحَةٌ","الرَّادَارُ","نَظَرِيَّةٌ","تَزْخَرُ","الغَوَّاصَةُ","طَائِرٌ","الأَجْرَاسُ","خُيُوطٌ"];
const blanks=[
"إِنَّ ______َ المُؤْمِنِ تَدْعُوهُ إِلَى التَّرَفُّعِ عَنْ صَغَائِرِ الأُمُورِ.",
"اِنْطَفَأَ النُّورُ فَجْأَةً، فَأَخَذْنَا ______ طَرِيقَنَا لِلْخُرُوجِ مِنَ الغُرْفَةِ.",
"______ أَخِي فِي مَشَارِيعَ مَالِيَّةٍ كَبِيرَةٍ أَدَّتْ بِهِ إِلَى الإِفْلَاسِ.",
"التَّعَرُّفُ عَلَى الأَقَلِّيَّاتِ المُسْلِمَةِ وَمُوَاصَلَتُهَا أَمْرٌ ______ بِاهْتِمَامِ الدُّوَلِ الإِسْلَامِيَّةِ.",
"إِنَّ جِدَّكَ وَاجْتِهَادَكَ ______ لَكَ حَيَاةً طَيِّبَةً.",
"قَالَ تَعَالَى: ﴿ وَمَا مِنْ دَابَّةٍ فِي الأَرْضِ وَلَا ______ يَطِيرُ بِجَنَاحَيْهِ إِلَّا أُمَمٌ أَمْثَالُكُمْ ﴾.",
"يَسْتَعْمِلُ النَّصَارَى ______ فِي الدَّعْوَةِ لِلصَّلَاةِ.",
"أَرْجُو أَنْ تَرْبِطَ الطَّرْدَ البَرِيدِيَّ بِ______ مَتِينَةٍ قَبْلَ إِرْسَالِهِ.",
"______ البِحَارُ بِالمَخْلُوقَاتِ الَّتِي تَدُلُّ عَلَى عَظَمَةِ اللَّهِ وَوَحْدَانِيَّتِهِ.",
"تَسْتَطِيعُ الرَّادَارَاتُ الحَدِيثَةُ اكْتِشَافَ ______ وَهِيَ تَحْتَ سَطْحِ المَاءِ.",
"يُسْتَخْدَمُ ______ فِي رَصْدِ الأَجْسَامِ الغَرِيبَةِ.",
"يَسْتَخْدِمُ الطَّائِرُ ______ القَوِيَّةَ فِي قَطْعِ المَسَافَاتِ الطَّوِيلَةِ.",
"نَظَرِيَّةُ فِيثَاغُورَسَ مِنْ أَقْدَمِ النَّظَرِيَّاتِ الرِّيَاضِيَّةِ."
];
const synonyms=[["ظَمْأَى","عَطْشَى"],["سُبُلٌ","طُرُقٌ"],["أَنَارَ","أَضَاءَ"],["حُرِّيَّةٌ","انْطِلَاقٌ / تَحَرُّرٌ"]];
const opposites=[["هُدَاةً","ضُلَّالًا"],["شَقَاءٌ","سَعَادَةٌ"],["القَبِيحُ","الجَمِيلُ"],["أَحْرَارٌ","عَبِيدٌ"],["مَا أَعْظَمَ!","مَا أَصْغَرَ!"]];
const pairs=[["مُزَوَّدٌ","مُجَهَّزٌ"],["يَرْتَدُّ","تَرْجِعُ"],["صَنَعَ","تَكْوِينٌ"],["خَشْيَةٌ","خَوْفٌ"],["مُغِيرٌ","مُهَاجِمٌ"],["ذَخَرَ","امْتِلَاءً"]];
type Data={answers:string[];fill:string[];match:string[];syn:string[];opp:string[];pair:string[]};
const empty:Data={answers:["","",""],fill:Array(13).fill(""),match:Array(5).fill(""),syn:Array(4).fill(""),opp:Array(5).fill(""),pair:Array(6).fill("")};
const prompts=["مَتَى تَكُونُ المُنَاقَشَةُ لَا عَيْبَ فِيهَا، وَلَا ضَرَرَ مِنْهَا؟","مَاذَا يُطْلَبُ مِنَ المُنَاقِشِ؟","مَا مَعْنَى المِرَاءِ؟ وَمَاذَا يُنْتِجُ عَنْهُ؟"];
const antonymOptions=["ثَبَتَ","ضَعِيفَةٌ","ارْتَفَعَ","أَظْهَرَ","قُرْبٌ"];
const pairOptions=["امْتِلَاءً","مُهَاجِمٌ","تَكْوِينٌ","خَوْفٌ","تَرْجِعُ","مُجَهَّزٌ"];
export default function QiraahExam(){
 const [participant,setParticipant]=useState<Participant|null>(null);const [data,setData]=useState<Data>(empty);const [tab,setTab]=useState(0);const [done,setDone]=useState(false);
 useEffect(()=>{try{const p=localStorage.getItem("latihansoal-participant");if(p)setParticipant(JSON.parse(p));const d=localStorage.getItem(KEY);if(d)setData(JSON.parse(d));}catch{}},[]);
 useEffect(()=>{if(!done){try{localStorage.setItem(KEY,JSON.stringify(data));}catch{}}},[data,done]);
 const update=(k:keyof Data,i:number,v:string)=>setData(o=>({...o,[k]:o[k].map((x,n)=>n===i?v:x)}));
 const count=useMemo(()=>Object.values(data).flat().filter(x=>x.trim()).length,[data]);
 const total=36;
 const submit=()=>{const record={participant,data,submittedAt:new Date().toISOString(),status:"Jawaban tersimpan; uraian perlu diperiksa"};try{const old=JSON.parse(localStorage.getItem("latihansoal-qiraah-attempts")||"[]");localStorage.setItem("latihansoal-qiraah-attempts",JSON.stringify([record,...old]));localStorage.removeItem(KEY);}catch{}setDone(true);};
 const field=(k:keyof Data,i:number,placeholder="اكتب إجابتك هنا...")=><textarea dir="auto" rows={3} value={data[k][i]} onChange={e=>update(k,i,e.target.value)} placeholder={placeholder}/>;
 if(done)return <main className="app-shell"><header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link></header><div className="page-content"><section className="content-panel adab-submitted"><span className="completion-icon">✓</span><p className="eyebrow">JAWABAN TERSIMPAN</p><h1>Ujian Qirā’ah selesai dikerjakan.</h1><p className="muted">Jawaban telah disimpan di browser ini. Jawaban uraian dan beberapa kosakata perlu diperiksa dengan kunci jawaban.</p><Link className="primary-button full adab-link-button" href="/qiraah">Kembali ke halaman Qirā’ah</Link></section></div></main>;
 const titles=["التَّدْرِيبُ الأَوَّلُ","التَّدْرِيبُ الثَّانِي","التَّدْرِيبُ الثَّالِثُ","تَدْرِيبُ المُرَادِفَاتِ وَالأَضْدَادِ"];
 return <main className="app-shell"><header className="topbar"><Link className="brand-lockup brand-button" href="/"><span className="brand-symbol">ل</span><span>Latihan<span>Soal</span></span></Link><div className="profile-chip">{participant?.name||"Peserta"}</div></header><div className="page-content"><section className="exam-panel adab-exam-panel"><Link className="back-button" href="/qiraah">← Kembali ke detail Qirā’ah</Link><div className="exam-heading adab-exam-heading"><p className="eyebrow">UJIAN AKHIR · القراءة</p><h1 dir="rtl">اختبار القراءة</h1><p className="muted">Jawab sesuai kisi-kisi. Jawaban tersimpan otomatis pada perangkat ini.</p></div><div className="adab-section-tabs">{titles.map((t,i)=><button key={t} className={tab===i?"active":""} onClick={()=>setTab(i)}><small>0{i+1}</small><span dir="rtl">{t}</span></button>)}</div><div className="exam-progress"><div className="progress-copy"><span>Kolom terisi <b>{count}</b> dari {total}</span><span>{Math.round(count/total*100)}%</span></div><div className="progress-track"><span style={{width:`${count/total*100}%`}}/></div></div>
 {tab===0&&<section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">التَّدْرِيبُ الأَوَّلُ</h2><p dir="rtl">أَجِبْ عَنِ الأَسْئِلَةِ الآتِيَةِ إِجَابَاتٍ تَامَّةً:</p><p>Jawablah pertanyaan berikut dengan jawaban lengkap dalam bahasa Arab.</p></div>{prompts.map((q,i)=><label className="adab-essay-card" key={q}><span>السؤال {i+1}</span><p dir="rtl">{q}</p>{field("answers",i)}</label>)}</section>}
 {tab===1&&<section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">التَّدْرِيبُ الثَّانِي</h2><p dir="rtl">امْلَأْ كُلًّا مِنَ الفَرَاغَاتِ الآتِيَةِ بِالكَلِمَةِ المُنَاسِبَةِ:</p></div><div className="qiraah-word-bank">{wordBank.map(w=><span dir="rtl" key={w}>{w}</span>)}</div>{blanks.map((q,i)=><label className="adab-essay-card" key={i}><span>الجملة {i+1}</span><p dir="rtl">{q}</p><select dir="rtl" value={data.fill[i]} onChange={e=>update("fill",i,e.target.value)}><option value="">اختر الكلمة المناسبة</option>{wordBank.map(w=><option key={w}>{w}</option>)}</select></label>)}</section>}
 {tab===2&&<section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">التَّدْرِيبُ الثَّالِثُ</h2><p dir="rtl">صِلْ كُلَّ كَلِمَةٍ مِنْ كَلِمَاتِ المَجْمُوعَةِ (أ) بِعَكْسِهَا مِنْ كَلِمَاتِ المَجْمُوعَةِ (ب):</p></div><div className="qiraah-match-grid">{[["اهْتَزَّ","مَتِينَةٌ","تَدَلَّى","حَجَبَ","بُعْدٌ"].map((w,i)=>[w,antonymOptions[i]])].map((row,i)=><label className="adab-essay-card" key={i}><strong dir="rtl">{row[0]}</strong><select dir="rtl" value={data.match[i]} onChange={e=>update("match",i,e.target.value)}><option value="">اختر الضد</option>{antonymOptions.map(w=><option key={w}>{w}</option>)}</select></label>)}</div><p className="adab-source-note">Pilih satu lawan kata yang tepat dari daftar pilihan.</p></section>}
 {tab===3&&<section className="adab-question-section"><div className="adab-instruction"><h2 dir="rtl">المُرَادِفَاتُ وَالأَضْدَادُ</h2><p>Isi sinonim, antonim, dan pasangan kata berikut.</p></div><h3 className="qiraah-subhead" dir="rtl">هاتِ مُرَادِفَ كُلٍّ مِنَ الكَلِمَاتِ الآتِيَةِ:</h3>{synonyms.map((x,i)=><label className="adab-essay-card" key={x[0]}><p dir="rtl">{x[0]}</p>{field("syn",i,"اكتب المرادف...")}</label>)}<h3 className="qiraah-subhead" dir="rtl">هاتِ عَكْسَ الكَلِمَاتِ الآتِيَةِ:</h3>{opposites.map((x,i)=><label className="adab-essay-card" key={x[0]}><p dir="rtl">{x[0]}</p>{field("opp",i,"اكتب العكس...")}</label>)}<h3 className="qiraah-subhead" dir="rtl">صِلْ كُلَّ كَلِمَةٍ بِمُرَادِفِهَا:</h3>{pairs.map((x,i)=><label className="adab-essay-card" key={x[0]}><p dir="rtl">{x[0]}</p><select dir="rtl" value={data.pair[i]} onChange={e=>update("pair",i,e.target.value)}><option value="">اختر المرادف</option>{pairOptions.map(w=><option key={w}>{w}</option>)}</select></label>)}</section>}
 <div className="question-navigation adab-exam-navigation"><button className="secondary-button" onClick={()=>setTab(x=>Math.max(0,x-1))} disabled={tab===0}>← السابق</button><span>{tab+1} / 4</span>{tab<3?<button className="primary-button" onClick={()=>setTab(x=>Math.min(3,x+1))}>التالي →</button>:<button className="primary-button" onClick={submit}>تسليم الإجابات</button>}</div><p className="adab-save-status">الحفظ التلقائي مفعّل · {count}/{total}</p></section></div></main>;
}