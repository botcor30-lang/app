const { useState, useEffect, useMemo } = React;

/* ---------- Telegram SDK ---------- */
const tg = window.Telegram?.WebApp;
const initData = tg?.initDataUnsafe || {};

/* ---------- Конфиг онбординга ---------- */
const QUESTIONS = [
  {
    id: 'sphere',
    title: 'В какой сфере вы развиваетесь?',
    options: [
      { value: 'design', label: 'Дизайн / Творчество', icon: '🎨' },
      { value: 'dev', label: 'Разработка / IT', icon: '💻' },
      { value: 'consult', label: 'Консалтинг / Услуги', icon: '💼' },
      { value: 'content', label: 'Контент / Медиа', icon: '📸' },
    ],
  },
  {
    id: 'goal',
    title: 'Для чего вам это приложение?',
    options: [
      { value: 'clients', label: 'Привлекать клиентов', icon: '🎯' },
      { value: 'portfolio', label: 'Красивое портфолио', icon: '✨' },
      { value: 'manage', label: 'Управлять проектами', icon: '📊' },
    ],
  },
  {
    id: 'experience',
    title: 'Ваш опыт?',
    options: [
      { value: 'junior', label: 'Начинающий', icon: '🌱' },
      { value: 'middle', label: 'Средний', icon: '🌿' },
      { value: 'senior', label: 'Эксперт', icon: '🌳' },
    ],
  },
  {
    id: 'style',
    title: 'Какой стиль портфолио вам ближе?',
    options: [
      { value: 'minimal', label: 'Минимализм', icon: '⚪' },
      { value: 'bold', label: 'Яркий / Креативный', icon: '🌈' },
      { value: 'dark', label: 'Тёмный / Премиум', icon: '🖤' },
    ],
  },
];

/* ---------- Персонализация под ответы ---------- */
const PERSONALIZATION = {
  design: { accent: 'from-pink-500 to-rose-500', layout: 'grid', tools: ['Figma', 'Photoshop', 'Illustrator'] },
  dev: { accent: 'from-blue-500 to-cyan-500', layout: 'list', tools: ['React', 'Node.js', 'TypeScript'] },
  consult: { accent: 'from-amber-500 to-orange-500', layout: 'list', tools: ['Notion', 'Slack', 'Zoom'] },
  content: { accent: 'from-purple-500 to-indigo-500', layout: 'grid', tools: ['Premiere Pro', 'Lightroom', 'Canva'] },
};

/* ---------- Утилита для стеклянных карточек ---------- */
const GlassCard = ({ children, className = '' }) => (
  <div className={`glass p-5 ${className}`}>{children}</div>
);

/* ---------- Компонент онбординга ---------- */
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const current = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  const handleSelect = (value) => {
    const newAnswers = { ...answers, [current.id]: value };
    setAnswers(newAnswers);
    if (isLast) {
      onComplete(newAnswers);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-10">
      <div className="w-full max-w-md space-y-8">
        {/* Прогресс-бар */}
        <div className="flex space-x-2">
          {QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? 'bg-white' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        <div className="text-center space-y-2">
          <p className="text-white/60 text-sm">Шаг {step + 1} из {QUESTIONS.length}</p>
          <h2 className="text-2xl font-semibold">{current.title}</h2>
        </div>

        <div className="space-y-3">
          {current.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className="glass-btn w-full p-4 flex items-center space-x-4 text-left hover:bg-white/15"
            >
              <span className="text-2xl">{opt.icon}</span>
              <span className="text-lg">{opt.label}</span>
            </button>
          ))}
        </div>

        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="w-full text-white/60 text-sm py-2"
          >
            ← Назад
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Компонент редактора портфолио ---------- */
function PortfolioEditor({ profile }) {
  const personal = PERSONALIZATION[profile.sphere] || PERSONALIZATION.design;
  const [activeTab, setActiveTab] = useState('style');
  const [portfolio, setPortfolio] = useState({
    name: initData.user?.first_name || 'Ваше Имя',
    bio: 'Креативный профессионал, создающий уникальные проекты.',
    projects: [
      { id: 1, title: 'Проект 1', desc: 'Описание проекта' },
      { id: 2, title: 'Проект 2', desc: 'Описание проекта' },
    ],
    theme: profile.style === 'dark' ? 'dark' : 'light',
    accent: profile.sphere,
  });

  const addProject = () => {
    setPortfolio({
      ...portfolio,
      projects: [
        ...portfolio.projects,
        { id: Date.now(), title: 'Новый проект', desc: 'Описание' },
      ],
    });
  };

  const removeProject = (id) => {
    setPortfolio({
      ...portfolio,
      projects: portfolio.projects.filter((p) => p.id !== id),
    });
  };

  /* Генерация ссылки для шеринга */
  const shareLink = useMemo(() => {
    const botUsername = 'YOUR_BOT_USERNAME'; // замените на username вашего бота
    const param = btoa(JSON.stringify({ name: portfolio.name, sphere: profile.sphere }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    return `https://t.me/${botUsername}/app?startapp=${param}`;
  }, [portfolio.name, profile.sphere]);

  return (
    <div className="min-h-screen pb-24">
      {/* Шапка */}
      <div className="px-6 pt-10 pb-4">
        <h1 className="text-3xl font-bold">Ваше портфолио</h1>
        <p className="text-white/60 text-sm mt-1">Настройте и поделитесь</p>
      </div>

      {/* Табы */}
      <div className="px-6 flex space-x-2 mb-4">
        {['style', 'projects', 'preview'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-white text-black'
                : 'glass-btn text-white/80'
            }`}
          >
            {tab === 'style' ? 'Стиль' : tab === 'projects' ? 'Проекты' : 'Превью'}
          </button>
        ))}
      </div>

      <div className="px-6 space-y-4">
        {activeTab === 'style' && (
          <>
            <GlassCard>
              <label className="text-xs text-white/50 uppercase">Имя</label>
              <input
                value={portfolio.name}
                onChange={(e) => setPortfolio({ ...portfolio, name: e.target.value })}
                className="w-full bg-transparent border-b border-white/20 py-2 text-lg outline-none focus:border-white/60 transition-colors"
              />
            </GlassCard>
            <GlassCard>
              <label className="text-xs text-white/50 uppercase">О себе</label>
              <textarea
                value={portfolio.bio}
                onChange={(e) => setPortfolio({ ...portfolio, bio: e.target.value })}
                rows={3}
                className="w-full bg-transparent border-b border-white/20 py-2 text-sm outline-none focus:border-white/60 transition-colors resize-none"
              />
            </GlassCard>
            <GlassCard>
              <label className="text-xs text-white/50 uppercase">Тема</label>
              <div className="flex space-x-3 mt-2">
                {['light', 'dark'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setPortfolio({ ...portfolio, theme: t })}
                    className={`flex-1 py-2 rounded-xl text-sm ${
                      portfolio.theme === t
                        ? 'bg-white text-black'
                        : 'glass-btn text-white/70'
                    }`}
                  >
                    {t === 'light' ? '☀️ Светлая' : '🌙 Тёмная'}
                  </button>
                ))}
              </div>
            </GlassCard>
          </>
        )}

        {activeTab === 'projects' && (
          <>
            {portfolio.projects.map((p) => (
              <GlassCard key={p.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <input
                    value={p.title}
                    onChange={(e) => {
                      const updated = portfolio.projects.map((pr) =>
                        pr.id === p.id ? { ...pr, title: e.target.value } : pr
                      );
                      setPortfolio({ ...portfolio, projects: updated });
                    }}
                    className="bg-transparent font-semibold outline-none w-full"
                  />
                  <input
                    value={p.desc}
                    onChange={(e) => {
                      const updated = portfolio.projects.map((pr) =>
                        pr.id === p.id ? { ...pr, desc: e.target.value } : pr
                      );
                      setPortfolio({ ...portfolio, projects: updated });
                    }}
                    className="bg-transparent text-sm text-white/60 outline-none w-full mt-1"
                  />
                </div>
                <button
                  onClick={() => removeProject(p.id)}
                  className="text-red-400 text-sm ml-3"
                >
                  ✕
                </button>
              </GlassCard>
            ))}
            <button
              onClick={addProject}
              className="glass-btn w-full py-3 text-white/80 text-sm font-medium"
            >
              + Добавить проект
            </button>
          </>
        )}

        {activeTab === 'preview' && (
          <GlassCard className="text-center space-y-4">
            <div
              className={`w-20 h-20 rounded-full mx-auto bg-gradient-to-br ${personal.accent} flex items-center justify-center text-2xl`}
            >
              {portfolio.name?.[0] || '?'}
            </div>
            <div>
              <h2 className="text-xl font-bold">{portfolio.name}</h2>
              <p className="text-white/60 text-sm mt-1">{portfolio.bio}</p>
            </div>
            <div className="flex justify-center space-x-2">
              {personal.tools.map((tool) => (
                <span
                  key={tool}
                  className="glass-btn px-3 py-1 text-xs text-white/70"
                >
                  {tool}
                </span>
              ))}
            </div>
            <div className={`grid ${personal.layout === 'grid' ? 'grid-cols-2' : 'grid-cols-1'} gap-3 pt-2`}>
              {portfolio.projects.map((p) => (
                <div key={p.id} className="glass-btn p-3 text-left">
                  <p className="font-semibold text-sm">{p.title}</p>
                  <p className="text-white/50 text-xs mt-1">{p.desc}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>

      {/* Кнопка «Поделиться» */}
      <div className="fixed bottom-6 left-6 right-6">
        <button
          onClick={() => {
            if (tg) {
              tg.openTelegramLink(shareLink);
            } else {
              navigator.clipboard.writeText(shareLink);
              alert('Ссылка скопирована!');
            }
          }}
          className={`w-full py-4 rounded-2xl font-semibold text-white bg-gradient-to-r ${personal.accent} shadow-lg active:scale-[0.98] transition-transform`}
        >
          Поделиться портфолио
        </button>
      </div>
    </div>
  );
}

/* ---------- Главный компонент ---------- */
function App() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
    }
  }, []);

  if (!profile) {
    return <Onboarding onComplete={setProfile} />;
  }

  return <PortfolioEditor profile={profile} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);