
import React, { useState, useMemo } from 'react';
import { ScriptOutput } from '../types';

interface ScriptResultProps {
  data: ScriptOutput;
  onGenerateVisual: (index: number, prompt: string) => Promise<void>;
}

const ScriptResult: React.FC<ScriptResultProps> = ({ data, onGenerateVisual }) => {
  const [visualLoading, setVisualLoading] = useState<Record<number, boolean>>({});
  const [generatingAll, setGeneratingAll] = useState(false);
  const [showFullText, setShowFullText] = useState(false);

  const handleGenerateAll = async () => {
    setGeneratingAll(true);
    for (let i = 0; i < data.scenes.length; i++) {
      if (!data.scenes[i].generatedImage) {
        setVisualLoading(prev => ({ ...prev, [i]: true }));
        try {
          await onGenerateVisual(i, data.scenes[i].imagePrompt);
        } catch (e) {
          console.error(e);
        } finally {
          setVisualLoading(prev => ({ ...prev, [i]: false }));
        }
      }
    }
    setGeneratingAll(false);
  };

  const downloadImage = (base64: string, name: string) => {
    const link = document.createElement('a');
    link.href = base64;
    link.download = `${name}.png`;
    link.click();
  };

  const downloadAll = () => {
    data.scenes.forEach((scene, idx) => {
      if (scene.generatedImage) {
        downloadImage(scene.generatedImage, `Canh_${idx + 1}_${data.videoTitle.replace(/\s+/g, '_')}`);
      }
    });
  };

  /**
   * TỐI ƯU HÓA THEO YÊU CẦU MỚI: 
   * Tải và hiển thị TOÀN BỘ nội dung kịch bản bao gồm:
   * 1. Image Prompt (Mô tả vẽ ảnh)
   * 2. Motion Prompt (Hành động trong ô đen)
   * 3. Lời thoại
   * Mỗi phân cảnh cách nhau một dòng trắng.
   */
  const fullScriptContent = useMemo(() => {
    if (!data.scenes || data.scenes.length === 0) return '';
    let content = '';
    data.scenes.forEach((scene, idx) => {
      content += `--- PHÂN CẢNH ${idx + 1} ---1. Image Prompt (Vẽ ảnh): ${scene.imagePrompt}2. Motion Prompt (Hành động): ${scene.motionPrompt}3. Lời thoại: ${scene.dialogue}\n`;
    });
    return content.trim();
  }, [data.scenes]);

  const downloadAllPrompts = () => {
    if (!fullScriptContent) return;
    const blob = new Blob([fullScriptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Full_Production_Script_${data.videoTitle.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    const toast = document.createElement('div');
    toast.innerText = 'Đã sao chép toàn bộ kịch bản!';
    toast.className = 'fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full font-bold z-[100] animate-bounce shadow-2xl text-sm';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  };

  const scrollToInput = () => {
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const allImagesGenerated = data.scenes.every(s => s.generatedImage);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-24">
      {/* Title & Info Card */}
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full -mr-40 -mt-40 blur-3xl"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 bg-rose-600 rounded-full text-[10px] font-black uppercase tracking-widest">Kịch Bản Sản Xuất</span>
          </div>
          <h2 className="text-5xl font-black tracking-tighter">{data.videoTitle}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-white/10">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Mascot Vật Thể</span>
              <p className="text-sm font-bold text-rose-400">{data.generalInfo.mascot}</p>
            </div>
            <div className="space-y-1 col-span-2 relative group">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Nhân vật (Nhất quán)</span>
                <button 
                  onClick={scrollToInput}
                  className="p-1.5 bg-white/10 hover:bg-rose-600 rounded-lg transition-colors group-hover:scale-110"
                  title="Chỉnh sửa ngoại hình nhân vật"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{data.generalInfo.characters}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tỉ lệ video</span>
              <p className="text-sm font-bold">9:16 (Vertical)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="sticky top-20 z-50 flex flex-col gap-4 bg-white/95 backdrop-blur-xl p-6 rounded-[2.5rem] border border-slate-200 shadow-2xl">
        <button 
          onClick={handleGenerateAll}
          disabled={generatingAll || allImagesGenerated}
          className="w-full py-6 bg-rose-500 text-white font-black rounded-[1.5rem] shadow-lg hover:bg-rose-600 transition-all flex items-center justify-center gap-3 disabled:bg-rose-300 disabled:opacity-80"
        >
          {generatingAll ? (
            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
          <span className="text-2xl tracking-tight">{allImagesGenerated ? 'Đã tạo hết ảnh' : 'Tạo nhanh 4 ảnh minh họa'}</span>
        </button>
        
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={downloadAll}
            className="py-6 bg-slate-800 text-white font-black rounded-[1.5rem] shadow-lg hover:bg-slate-900 transition-all flex flex-col items-center justify-center gap-1 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="text-sm">Tải tất cả ảnh</span>
          </button>

          <button 
            onClick={() => setShowFullText(!showFullText)}
            className="py-6 bg-emerald-600 text-white font-black rounded-[1.5rem] shadow-lg hover:bg-emerald-700 transition-all flex flex-col items-center justify-center gap-1 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm">{showFullText ? 'Đóng kịch bản' : 'Tải & Xem Kịch Bản'}</span>
          </button>
        </div>

        {/* Khung văn bản hiển thị TOÀN BỘ Prompt (Image + Motion + Lời thoại) */}
        {showFullText && (
          <div className="mt-4 p-6 bg-emerald-50/50 border-2 border-emerald-100 rounded-[2rem] animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-black text-emerald-700 uppercase tracking-widest">Kịch bản sản xuất trọn gói (Đầy đủ Image & Motion)</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => copyToClipboard(fullScriptContent)}
                  className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-bold rounded-full hover:bg-emerald-700 shadow-md"
                >
                  SAO CHÉP TẤT CẢ
                </button>
                <button 
                  onClick={downloadAllPrompts}
                  className="px-4 py-2 bg-slate-800 text-white text-[10px] font-bold rounded-full hover:bg-slate-900 shadow-md"
                >
                  XUẤT FILE .TXT
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={fullScriptContent}
              className="w-full h-[400px] p-6 bg-white border border-emerald-100 rounded-2xl font-mono text-sm leading-relaxed text-slate-700 shadow-inner focus:outline-none custom-scrollbar"
            />
            <p className="mt-3 text-[10px] text-emerald-600/60 italic text-center font-bold">Lưu ý: Nội dung bao gồm cả mô tả vẽ ảnh (Image Prompt) và hành động (Motion Prompt) cho toàn bộ 4 cảnh.</p>
          </div>
        )}
      </div>

      {/* Scene Detail */}
      <div className="space-y-16">
        {data.scenes.map((scene, idx) => (
          <div key={idx} className="group/scene bg-white rounded-[3rem] border-2 border-slate-100 hover:border-rose-100 shadow-2xl shadow-slate-200/40 transition-all flex flex-col xl:flex-row overflow-hidden">
            {/* Left Content */}
            <div className="flex-1 p-10 md:p-14 space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center font-black text-2xl shadow-xl">0{idx + 1}</div>
                <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tight">{scene.title}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span> 1. Image Prompt (Mô tả vẽ ảnh Pixar)
                  </span>
                  <button onClick={() => copyToClipboard(scene.imagePrompt)} className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-slate-600 text-sm font-medium italic">
                  {scene.imagePrompt}
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 space-y-8 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">PRODUCTION DATA (Ô ĐEN)</span>
                  <button onClick={() => copyToClipboard(`${scene.motionPrompt}\n\nLời thoại: ${scene.dialogue}`)} className="px-4 py-2 bg-rose-600 text-white text-[10px] font-bold rounded-full">SAO CHÉP DATA</button>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">2. Motion Prompt</span>
                    <p className="text-white font-bold leading-relaxed">{scene.motionPrompt}</p>
                  </div>
                  <div className="space-y-2 pt-6 border-t border-white/10">
                    <span className="text-[10px] text-rose-500 font-bold uppercase tracking-widest">3. Lời thoại</span>
                    <p className="text-2xl font-black text-white italic leading-tight">"{scene.dialogue}"</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Preview */}
            <div className="w-full xl:w-[500px] bg-slate-50 flex flex-col p-10 border-l border-slate-100">
              <div className="flex-1 flex flex-col justify-center gap-8">
                <div 
                  className="relative aspect-[9/16] w-full max-w-[340px] mx-auto bg-slate-200 rounded-[3rem] shadow-2xl overflow-hidden ring-[12px] ring-white cursor-pointer group/img"
                  onClick={() => scene.generatedImage && downloadImage(scene.generatedImage, `Canh_${idx + 1}`)}
                >
                  {scene.generatedImage ? (
                    <img src={scene.generatedImage} alt="Visual" className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center text-slate-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-xs font-black uppercase tracking-widest text-center">Chưa có ảnh Pixar</p>
                    </div>
                  )}

                  {visualLoading[idx] && (
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center text-white p-10 text-center">
                      <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                      <p className="font-black text-xl tracking-tighter italic uppercase">Vẽ nhân vật chuẩn mẫu 3D...</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); onGenerateVisual(idx, scene.imagePrompt); }}
                  disabled={visualLoading[idx]}
                  className="w-full py-5 bg-white text-slate-900 font-black rounded-[1.5rem] shadow-xl hover:bg-slate-50 transition-all border-2 border-slate-200 flex items-center justify-center gap-3"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  {scene.generatedImage ? 'Vẽ Lại Cảnh Này' : 'Vẽ Minh Họa 3D Cảnh ' + (idx + 1)}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScriptResult;
