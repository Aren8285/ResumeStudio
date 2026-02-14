import { FileText, Wrench, Star } from 'lucide-react';

interface SidebarProps {
  activeView: 'creator' | 'tailor' | 'rater';
  onViewChange: (view: 'creator' | 'tailor' | 'rater') => void;
}

export default function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'creator' as const, label: 'Resume Creator', icon: FileText },
    { id: 'tailor' as const, label: 'Resume Tailor', icon: Wrench },
    { id: 'rater' as const, label: 'Resume Rater', icon: Star },
  ];

  return (
    <div className="w-60 h-screen bg-white border-r border-[#E5E5E5] fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-[#E5E5E5]">
        <h1 className="text-xl font-semibold tracking-tight">Resume Studio</h1>
      </div>

      <nav className="flex-1 p-4">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm mb-1 transition-colors ${
                isActive
                  ? 'bg-[#F5F5F5] text-black'
                  : 'text-black hover:bg-[#F5F5F5]'
              }`}
            >
              <Icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-[#E5E5E5]">
        <p className="text-xs text-gray-500">
          Build professional resumes with AI-powered tools
        </p>
      </div>
    </div>
  );
}
