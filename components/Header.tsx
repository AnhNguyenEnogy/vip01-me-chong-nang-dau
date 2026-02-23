
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight">Mẹ Chồng Nàng Dâu</h1>
              <p className="text-[10px] uppercase tracking-widest text-rose-500 font-black">AI Video Creator</p>
              <p className="text-[11px] md:text-xs text-rose-600 font-black italic mt-0.5">
                Tool Tạo video tự động hàng loạt LH - 0879 345 345
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <span className="text-sm font-medium text-slate-600 hover:text-rose-600 cursor-pointer transition-colors">Hướng dẫn</span>
            <span className="text-sm font-medium text-slate-600 hover:text-rose-600 cursor-pointer transition-colors">Thư viện mẫu</span>
            <button className="px-4 py-2 text-sm font-semibold text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors">
              Nâng cấp Pro
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
