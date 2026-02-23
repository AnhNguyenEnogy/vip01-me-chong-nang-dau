
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GroupType, GenerationState, UserImage, OutfitConcept } from './types';
import { generateScript, generateVisual } from './services/geminiService';
import Header from './components/Header';
import GroupSelector from './components/GroupSelector';
import ScriptResult from './components/ScriptResult';

const generate100Outfits = (): OutfitConcept[] => {
  const themes = ["Lụa truyền thống", "Công sở thanh lịch", "Ở nhà thoải mái", "Dự tiệc sang trọng", "Đi chùa thành kính"];
  const colors = ["Xanh biển", "Hồng phấn", "Tím huế", "Vàng chanh", "Đỏ đô", "Xanh cốm", "Trắng kem", "Xám tro"];
  const results: OutfitConcept[] = [];
  
  // Default first outfit
  results.push({
    id: 'outfit-0',
    name: "Cơ bản: Lụa hoa đào & Áo hồng Jean",
    milOutfit: "Mẹ chồng mặc bộ lụa cao cấp màu xanh biển, họa tiết hoa anh đào hồng nhạt, quần dài đồng bộ.",
    dilOutfit: "Nàng dâu mặc áo thun màu hồng nhạt bỏ trong quần jean xanh denim năng động."
  });

  for (let i = 1; i < 100; i++) {
    const theme = themes[i % themes.length];
    const color = colors[i % colors.length];
    results.push({
      id: `outfit-${i}`,
      name: `${theme} - Tone ${color}`,
      milOutfit: `Mẹ chồng mặc ${theme.toLowerCase()} màu ${color.toLowerCase()}, phong thái quý phái.`,
      dilOutfit: `Nàng dâu mặc ${theme.toLowerCase()} tone màu phối hợp, thanh lịch.`
    });
  }
  return results;
};

const generateUnique100Concepts = () => {
  const milHairs = ["xoăn ngắn ngang tai", "búi cao quý phái", "tóc tém cá tính", "muối tiêu uốn cụp", "bạc trắng búi thấp", "xoăn xù mì", "bob ôm mặt", "dài buộc nửa đầu", "ngắn mái thưa", "búi đính trâm vàng"];
  const milColors = ["xám khói", "muối tiêu", "đen tuyền", "nâu hạt dẻ trầm", "bạc kim"];
  const dilHairs = ["bob ngắn", "dài thẳng mượt", "xoăn sóng nước", "buộc đuôi ngựa", "tết bím hai bên", "ngắn ngang cằm", "búi tỏi cao"];
  const results = [];
  results.push("Mẫu 1: Mẹ chồng 65 tuổi, tóc xoăn bạc. Con dâu 25 tuổi, tóc dài đen.");
  for (let i = 1; i < 100; i++) {
    results.push(`Mẫu ${i + 1}: Mẹ chồng ${55 + (i % 20)} tuổi, tóc ${milColors[i % 5]} ${milHairs[i % 10]}. Con dâu ${20 + (i % 15)} tuổi, tóc ${dilHairs[i % 7]}.`);
  }
  return results;
};

const CHARACTER_LIBRARY = generateUnique100Concepts();
const OUTFIT_LIBRARY = generate100Outfits();

const INSTRUCTION_TEXT = `CHÀO MỪNG BẠN ĐẾN VỚI MẸ CHỒNG NÀNG DÂU AI!
Bước 1: Chọn Ý Tưởng ở Mục 1.
Bước 2: Mục 2 - Tải ảnh người thật (Tải Mẹ Chồng trước, Nàng Dâu sau) để khóa mặt 100%.
Bước 3: Chọn Concept Trang Phục đồng bộ ở Thư viện trang phục.
Bước 4: Nhấn TẠO để AI tự động làm Kịch bản & 4 Ảnh cùng lúc.`;

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [customCharacters, setCustomCharacters] = useState('Chưa chọn nhân vật');
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitConcept>(OUTFIT_LIBRARY[0]);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isOutfitLibraryOpen, setIsOutfitLibraryOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupType>(GroupType.HEALING);
  const [isInstructionOpen, setIsInstructionOpen] = useState(false);
  const [milImage, setMilImage] = useState<UserImage | null>(null);
  const [dilImage, setDilImage] = useState<UserImage | null>(null);
  const [state, setState] = useState<GenerationState>({ loading: false, error: null, result: null });
  const step2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (milImage || dilImage) {
      setCustomCharacters(`SỬ DỤNG ẢNH GỐC (ẢNH 1: MẸ CHỒNG, ẢNH 2: NÀNG DÂU). ĐỒNG BỘ MẶT THẬT 100%.`);
    } else {
      setCustomCharacters('Chưa chọn nhân vật');
    }
  }, [milImage, dilImage]);

  const handleMilUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setMilImage({ data: event.target?.result as string, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleDilUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setDilImage({ data: event.target?.result as string, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setState(prev => ({ ...prev, loading: true, error: null, result: null }));
    try {
      const characterContext = `${customCharacters}. TRANG PHỤC ĐỒNG BỘ 4 CẢNH: ${selectedOutfit.milOutfit} ${selectedOutfit.dilOutfit}`;
      const currentImages = [milImage, dilImage].filter(Boolean) as UserImage[];
      const script = await generateScript(selectedGroup, topic, characterContext, currentImages);
      
      // Update state immediately with script to show UI
      setState({ loading: true, error: null, result: script });

      // AUTOMATICALLY GENERATE 4 IMAGES SIMULTANEOUSLY
      const imagePromises = script.scenes.map(async (scene, idx) => {
        try {
          const url = await generateVisual(scene.imagePrompt, currentImages);
          return { idx, url };
        } catch (e) { return { idx, url: null }; }
      });

      const images = await Promise.all(imagePromises);
      
      setState(prev => {
        if (!prev.result) return prev;
        const newScenes = [...prev.result.scenes];
        images.forEach(img => {
          if (img.url) newScenes[img.idx] = { ...newScenes[img.idx], generatedImage: img.url };
        });
        return { ...prev, loading: false, result: { ...prev.result, scenes: newScenes } };
      });

    } catch (err: any) {
      setState({ loading: false, error: err.message || 'Lỗi hệ thống', result: null });
    }
  };

  const handleManualVisual = useCallback(async (idx: number, prompt: string) => {
    try {
      const currentImages = [milImage, dilImage].filter(Boolean) as UserImage[];
      const url = await generateVisual(prompt, currentImages);
      setState(prev => {
        if (!prev.result) return prev;
        const newScenes = [...prev.result.scenes];
        newScenes[idx] = { ...newScenes[idx], generatedImage: url };
        return { ...prev, result: { ...prev.result, scenes: newScenes } };
      });
    } catch(e) {}
  }, [milImage, dilImage]);

  return (
    <div className="min-h-screen bg-[#FF5F1F] flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-12">
        <section className="bg-green-600 rounded-[2.5rem] shadow-2xl border-4 border-green-400 text-white relative overflow-hidden">
          <div onClick={() => setIsInstructionOpen(!isInstructionOpen)} className="p-7 cursor-pointer flex items-center justify-between">
            <h2 className="text-2xl font-black uppercase tracking-tight">Quy trình tạo video AI 1 chạm</h2>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-7 w-7 transition-transform ${isInstructionOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M19 9l-7 7-7-7" /></svg>
          </div>
          {isInstructionOpen && <div className="px-9 pb-12"><div className="bg-green-700/50 p-8 rounded-[2rem] text-lg font-bold italic whitespace-pre-line leading-relaxed">{INSTRUCTION_TEXT}</div></div>}
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black">1</div><h2 className="text-2xl font-black text-white uppercase tracking-tight">Chọn Ý Tưởng Viral</h2></div>
          <GroupSelector selected={selectedGroup} onSelectGroup={setSelectedGroup} onSelectConcept={(t) => {setTopic(t); step2Ref.current?.scrollIntoView({behavior:'smooth'});}} />
        </section>

        <section ref={step2Ref} className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-14 space-y-8 relative">
          <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black">2</div><h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Cấu Hình & Tải Ảnh Phân Vai</h2></div>

          <div className="space-y-8">
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-8 rounded-[2.5rem] border-4 border-rose-100 shadow-inner space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-slate-800 uppercase">Tải Ảnh Người Mẫu Thật</h3>
                  <p className="text-xs font-bold text-rose-600 uppercase tracking-tighter">Lưu ý: Tải Mẹ Chồng lên trước (Ảnh 1), Nàng Dâu lên sau (Ảnh 2) để khóa mặt 100%</p>
                </div>
                <div className="bg-white px-5 py-3 rounded-2xl border border-rose-200 flex items-center gap-3">
                  <span className="text-[10px] font-black text-slate-500">Khóa Đồng Bộ Face 100%</span>
                  <div className="w-10 h-6 bg-emerald-500 rounded-full flex items-center px-1"><div className="w-4 h-4 bg-white rounded-full translate-x-4"></div></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <label className="group cursor-pointer relative">
                  <div className="w-full h-[180px] border-4 border-dashed border-rose-200 rounded-[2.5rem] bg-white flex flex-col items-center justify-center transition-all group-hover:border-rose-500 group-hover:bg-rose-50/30 overflow-hidden">
                    {milImage ? (
                      <img src={milImage.data} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-rose-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        <span className="text-xs font-black text-slate-500 group-hover:text-rose-600 uppercase tracking-widest text-center px-4">Tải ảnh Mẹ Chồng<br/>(Ảnh 1)</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleMilUpload} className="hidden" />
                  </div>
                  {milImage && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem]">
                      <span className="text-white font-black uppercase tracking-widest text-sm">Đổi ảnh Mẹ Chồng</span>
                    </div>
                  )}
                </label>

                <label className="group cursor-pointer relative">
                  <div className="w-full h-[180px] border-4 border-dashed border-rose-200 rounded-[2.5rem] bg-white flex flex-col items-center justify-center transition-all group-hover:border-rose-500 group-hover:bg-rose-50/30 overflow-hidden">
                    {dilImage ? (
                      <img src={dilImage.data} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-rose-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        <span className="text-xs font-black text-slate-500 group-hover:text-rose-600 uppercase tracking-widest text-center px-4">Tải ảnh Nàng Dâu<br/>(Ảnh 2)</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleDilUpload} className="hidden" />
                  </div>
                  {dilImage && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem]">
                      <span className="text-white font-black uppercase tracking-widest text-sm">Đổi ảnh Nàng Dâu</span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Tùy chọn trang phục đồng bộ 4 cảnh</span>
              <button onClick={() => setIsOutfitLibraryOpen(!isOutfitLibraryOpen)} className="w-full p-6 bg-slate-900 text-white rounded-3xl flex items-center justify-between border-4 border-slate-700 hover:border-emerald-500 transition-all">
                <div className="text-left">
                  <p className="text-[10px] text-emerald-400 font-black uppercase">Hiện đang chọn</p>
                  <p className="text-lg font-bold">{selectedOutfit.name}</p>
                </div>
                <span className="text-xs font-bold underline">Kho 100 bộ trang phục</span>
              </button>
              {isOutfitLibraryOpen && (
                <div className="bg-slate-50 border-4 border-slate-200 rounded-[2.5rem] p-6 max-h-[350px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 animate-in zoom-in-95 duration-300">
                  {OUTFIT_LIBRARY.map((o) => (
                    <button key={o.id} onClick={() => {setSelectedOutfit(o); setIsOutfitLibraryOpen(false);}} className={`p-5 text-left rounded-2xl border-2 transition-all ${selectedOutfit.id === o.id ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-100 hover:border-slate-300'}`}>
                      <p className="text-sm font-black text-slate-800">{o.name}</p>
                      <p className="text-[9px] text-slate-400 mt-1 line-clamp-2 italic">{o.milOutfit} | {o.dilOutfit}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <textarea value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Nhập tóm tắt kịch bản hoặc yêu cầu riêng..." className="w-full p-8 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-xl font-bold text-slate-700 min-h-[160px] outline-none focus:border-rose-500 transition-all shadow-inner" />

            <div className="bg-slate-50 p-7 rounded-[2.5rem] border-2 border-slate-100 space-y-4">
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-black text-slate-400 uppercase">Mẫu khuôn mặt AI (Khi không dùng ảnh tải lên)</span>
                <button onClick={() => setIsLibraryOpen(!isLibraryOpen)} className="text-[10px] font-black text-rose-600 underline uppercase">Thư viện 100 concept mặt</button>
              </div>
              <div className="p-6 bg-white rounded-2xl italic font-bold text-slate-600 border-2 border-rose-100 shadow-sm text-sm">{customCharacters}</div>
              {isLibraryOpen && (
                <div className="bg-white border-4 border-rose-100 rounded-[2.5rem] overflow-hidden shadow-2xl max-h-[300px] overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CHARACTER_LIBRARY.map((char, index) => (
                    <button key={index} onClick={() => {setCustomCharacters(char); setMilImage(null); setDilImage(null); setIsLibraryOpen(false);}} className={`p-4 text-left rounded-2xl border-2 text-[10px] font-black uppercase tracking-tighter ${customCharacters === char ? 'bg-rose-50 border-rose-500 text-rose-700' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>
                      {index + 1}. {char}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={handleGenerate} disabled={state.loading || !topic.trim()} className="w-full py-8 bg-gradient-to-br from-rose-600 via-pink-600 to-rose-700 text-white text-2xl font-black rounded-[2.5rem] shadow-[0_20px_50px_rgba(225,29,72,0.3)] active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-widest">
              {state.loading ? (
                <div className="flex items-center justify-center gap-4">
                  <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>ĐANG TẠO KỊCH BẢN & 4 ẢNH CÙNG LÚC...</span>
                </div>
              ) : "TẠO KỊCH BẢN & ẢNH MINH HỌA NGAY"}
            </button>
          </div>
        </section>

        {state.result && <ScriptResult data={state.result} onGenerateVisual={handleManualVisual} />}
      </main>
      <footer className="py-20 text-center bg-white border-t border-slate-100">
        <a href="https://zalo.me/g/ugjxpz129" target="_blank" className="inline-block p-10 bg-emerald-600 text-white font-black text-2xl rounded-[3rem] shadow-2xl border-4 border-emerald-400 uppercase tracking-widest hover:scale-105 transition-transform active:scale-95">Mọi người cần TOOL tạo video tự động bấm vào đây</a>
      </footer>
    </div>
  );
};

export default App;
