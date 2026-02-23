
import React from 'react';
import { GroupType, Concept } from '../types';

interface ConceptLibraryProps {
  group: GroupType;
  onSelect: (topic: string) => void;
}

const concepts: Record<GroupType, Concept[]> = {
  [GroupType.HEALING]: [
    { id: 'h1', title: 'Món quà bí mật', description: 'Con dâu tặng mẹ chồng chiếc áo mới.', viralFactor: 'Cảm động' },
    { id: 'h2', title: 'Rửa chân cho mẹ', description: 'Nàng dâu rửa chân cho mẹ chồng.', viralFactor: 'Hiếu thảo' }
  ],
  [GroupType.DRAMA]: [
    { id: 'd1', title: 'Canh cua mặn chát', description: 'Mẹ chồng chê con dâu nấu ăn.', viralFactor: 'Tranh cãi' },
    { id: 'd2', title: 'Tiền lương ai giữ', description: 'Mâu thuẫn về tài chính gia đình.', viralFactor: 'Tài chính' }
  ],
  [GroupType.TRADITION]: [
    { id: 't1', title: 'Mâm cơm tất niên', description: 'Bày biện mâm cỗ đúng nghi thức.', viralFactor: 'Văn hóa' },
    { id: 't2', title: 'Gói bánh chưng đêm', description: 'Kể chuyện ngày xưa bên nồi bánh.', viralFactor: 'Kỷ niệm' }
  ],
  [GroupType.TEACHING]: [
    { id: 'te1', title: 'Bí quyết kho cá', description: 'Mẹo khử mùi tanh cho cá.', viralFactor: 'Nội trợ' },
    { id: 'te2', title: 'Mẹo tẩy vết ố', description: 'Bí kíp dùng chanh và soda.', viralFactor: 'Mẹo vặt' }
  ],
  [GroupType.HEALTH]: [
    { id: 'he1', title: 'Trà gừng giải cảm', description: 'Mẹo trị cảm lạnh tức thì từ mẹ chồng.', viralFactor: 'Sức khỏe' },
    { id: 'he2', title: 'Nước đậu đen dưỡng da', description: 'Bí quyết da đẹp, nội tiết ổn định.', viralFactor: 'Dưỡng nhan' },
    { id: 'he3', title: 'Ngâm chân lá lốt', description: 'Trị tê bì chân tay cho dâu hiệu quả.', viralFactor: 'Y học cổ truyền' }
  ]
};

const ConceptLibrary: React.FC<ConceptLibraryProps> = ({ group, onSelect }) => {
  const currentConcepts = concepts[group] || [];

  return (
    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2"> Ý tưởng Sức khỏe Gợi ý</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {currentConcepts.map((concept) => (
          <button
            key={concept.id}
            onClick={() => onSelect(concept.title)}
            className="group p-3 bg-white hover:bg-rose-50 border border-slate-100 rounded-lg text-left transition-all"
          >
            <div className="flex justify-between items-start mb-1">
              <span className="font-bold text-sm text-slate-800">{concept.title}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded">{concept.viralFactor}</span>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">{concept.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ConceptLibrary;
